package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.collegecart.entity.User;
import com.collegecart.enums.Role;
import com.collegecart.exception.ConflictException;
import com.collegecart.repository.UserRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;

@ExtendWith(MockitoExtension.class)
class UserServiceAdminSafeguardTests {
    @Mock private UserRepository userRepository;
    @Mock private ActivityLogService activityLogService;
    @Mock private Authentication authentication;
    @InjectMocks private UserService service;

    @Test
    void adminDeactivationLookupLocksAllAdminRows() throws Exception {
        Lock lock = UserRepository.class.getMethod("findAllByRoleForUpdate", Role.class)
                .getAnnotation(Lock.class);
        assertNotNull(lock);
        org.junit.jupiter.api.Assertions.assertEquals(LockModeType.PESSIMISTIC_WRITE, lock.value());
    }

    @Test
    void rejectsSelfDeactivationInService() {
        User admin = user(1L, Role.ADMIN, true, "admin@example.edu");
        when(authentication.getName()).thenReturn(admin.getEmail());
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(userRepository.findByEmail(admin.getEmail())).thenReturn(Optional.of(admin));

        assertThrows(IllegalArgumentException.class,
                () -> service.updateUserStatus(1L, false, authentication));
        verify(userRepository, never()).save(any());
    }

    @Test
    void refusesToDeactivateTheLastActiveAdminAndDoesNotLogActivity() {
        User actor = user(1L, Role.ADMIN, false, "actor@example.edu");
        User target = user(2L, Role.ADMIN, true, "target@example.edu");
        when(authentication.getName()).thenReturn(actor.getEmail());
        when(userRepository.findAllByRoleForUpdate(Role.ADMIN)).thenReturn(List.of(actor, target));

        assertThrows(ConflictException.class,
                () -> service.updateUserStatus(2L, false, authentication));
        verify(userRepository, never()).save(any());
        verify(activityLogService, never()).recordForEmail(any(), any(), any(), any());
    }

    @Test
    void deactivatesAnotherAdminWhenSeveralAreActiveAndRecordsActivity() {
        User actor = user(1L, Role.ADMIN, true, "actor@example.edu");
        User target = user(2L, Role.ADMIN, true, "target@example.edu");
        User third = user(3L, Role.ADMIN, true, "third@example.edu");
        when(authentication.getName()).thenReturn(actor.getEmail());
        when(userRepository.findAllByRoleForUpdate(Role.ADMIN)).thenReturn(List.of(actor, target, third));

        service.updateUserStatus(2L, false, authentication);

        verify(userRepository).save(target);
        verify(activityLogService).recordForEmail(any(), any(), any(), any());
    }

    @Test
    void deactivatesOrdinaryUsersWithoutAdminCountGuard() {
        User actor = user(1L, Role.ADMIN, true, "actor@example.edu");
        User student = user(2L, Role.STUDENT, true, "student@example.edu");
        when(authentication.getName()).thenReturn(actor.getEmail());
        when(userRepository.findById(2L)).thenReturn(Optional.of(student));
        when(userRepository.findAllByRoleForUpdate(Role.ADMIN)).thenReturn(List.of(actor));

        service.updateUserStatus(2L, false, authentication);

        verify(userRepository).findAllByRoleForUpdate(Role.ADMIN);
        verify(userRepository).save(student);
    }

    @Test
    void activatesAnInactiveAdminAndRecordsActivity() {
        User actor = user(1L, Role.ADMIN, true, "actor@example.edu");
        User target = user(2L, Role.ADMIN, false, "target@example.edu");
        when(authentication.getName()).thenReturn(actor.getEmail());
        when(userRepository.findById(2L)).thenReturn(Optional.of(target));
        when(userRepository.findByEmail(actor.getEmail())).thenReturn(Optional.of(actor));

        service.updateUserStatus(2L, true, authentication);

        verify(userRepository).save(target);
        verify(activityLogService).recordForEmail(any(), any(), any(), any());
    }

    @Test
    void serializedOppositeDeactivationCannotLeaveZeroActiveAdmins() {
        User firstAdmin = user(1L, Role.ADMIN, true, "first@example.edu");
        User secondAdmin = user(2L, Role.ADMIN, true, "second@example.edu");
        when(authentication.getName()).thenReturn(firstAdmin.getEmail());
        when(userRepository.findAllByRoleForUpdate(Role.ADMIN)).thenReturn(List.of(firstAdmin, secondAdmin));

        service.updateUserStatus(2L, false, authentication);
        verify(userRepository).save(secondAdmin);

        when(authentication.getName()).thenReturn(secondAdmin.getEmail());

        assertThrows(ConflictException.class,
                () -> service.updateUserStatus(1L, false, authentication));
        verify(userRepository, never()).save(firstAdmin);
        verify(userRepository, org.mockito.Mockito.times(2)).findAllByRoleForUpdate(Role.ADMIN);
    }

    private User user(Long id, Role role, boolean active, String email) {
        User user = new User();
        user.setId(id);
        user.setRole(role);
        user.setFullName("Admin User");
        user.setEmail(email);
        user.setActive(active);
        return user;
    }
}

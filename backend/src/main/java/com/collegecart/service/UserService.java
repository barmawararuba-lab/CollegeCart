
package com.collegecart.service;

import com.collegecart.entity.User;
import com.collegecart.repository.UserRepository;

import org.springframework.stereotype.Service;

import com.collegecart.dto.UserManagementResponse;
import java.util.List;
import com.collegecart.exception.ResourceNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import com.collegecart.enums.Role;
import com.collegecart.exception.ConflictException;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public User findById(Long userId) {

    return userRepository.findById(userId)
            .orElseThrow(() ->
                    new ResourceNotFoundException("User not found"));
}

    public UserService(UserRepository userRepository, ActivityLogService activityLogService) {
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    public List<UserManagementResponse> findAllUsers() {

    return userRepository.findAll()
                .stream()
                .map(UserManagementResponse::new)
                .toList();
    }

    @Transactional
    public void updateUserStatus(Long userId, boolean active, Authentication authentication) {

    User user;
    User actor;
    if (!active) {
        // Lock admins before loading the target or actor so a waiter sees committed status.
        List<User> lockedAdmins = userRepository.findAllByRoleForUpdate(Role.ADMIN);
        user = lockedAdmins.stream()
                .filter(admin -> admin.getId().equals(userId))
                .findFirst()
                .orElseGet(() -> findById(userId));
        actor = lockedAdmins.stream()
                .filter(admin -> admin.getEmail().equalsIgnoreCase(authentication.getName()))
                .findFirst()
                .orElseGet(() -> userRepository.findByEmail(authentication.getName())
                        .orElseThrow(() -> new ResourceNotFoundException("Admin account not found")));

        if (actor.getId().equals(userId) && actor.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("You cannot deactivate your own admin account");
        }

        if (user.getRole() == Role.ADMIN) {
        long activeAdminCount = lockedAdmins.stream().filter(User::isActive).count();
        if (user.isActive() && activeAdminCount <= 1) {
            throw new ConflictException("Cannot deactivate the last active admin account");
        }
        }
    } else {
        user = findById(userId);
        actor = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Admin account not found"));
    }

    if (user.isActive() == active) {
        return;
    }

    user.setActive(active);

    userRepository.save(user);
    String action = active ? "activated" : "deactivated";
    activityLogService.recordForEmail(
            active ? "USER_ACTIVATED" : "USER_DEACTIVATED",
            user.getFullName() + "'s account was " + action + ".",
            authentication.getName(),
            user);
}
}

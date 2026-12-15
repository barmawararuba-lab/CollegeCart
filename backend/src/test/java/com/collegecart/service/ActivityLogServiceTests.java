package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.collegecart.entity.ActivityLog;
import com.collegecart.entity.User;
import com.collegecart.repository.ActivityLogRepository;
import com.collegecart.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ActivityLogServiceTests {

    @Mock private ActivityLogRepository activityLogRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private ActivityLogService activityLogService;

    @Test
    void recordsActorAndRelatedUserSnapshots() {
        User actor = user(10L, "Admin User", "admin@example.edu");
        User related = user(20L, "Vendor User", "vendor@example.edu");
        when(activityLogRepository.save(any(ActivityLog.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        activityLogService.record(
                "VENDOR_APPROVED", "Vendor User's application was approved.", actor, related);

        ArgumentCaptor<ActivityLog> captor = ArgumentCaptor.forClass(ActivityLog.class);
        verify(activityLogRepository).save(captor.capture());
        ActivityLog saved = captor.getValue();
        assertEquals("VENDOR_APPROVED", saved.getType());
        assertEquals("Admin User", saved.getActorName());
        assertEquals("admin@example.edu", saved.getActorEmail());
        assertEquals(20L, saved.getRelatedUserId());
        assertEquals("vendor@example.edu", saved.getRelatedUserEmail());
    }

    @Test
    void returnsRecentRecordsAsResponses() {
        ActivityLog activity = new ActivityLog();
        activity.setId(12L);
        activity.setType("ORDER_CREATED");
        activity.setDescription("Order CC-123 was placed.");
        activity.setCreatedAt(LocalDateTime.of(2026, 11, 21, 12, 30));
        when(activityLogRepository.findTop100ByOrderByCreatedAtDescIdDesc())
                .thenReturn(List.of(activity));

        var result = activityLogService.getRecentActivities();

        assertEquals(1, result.size());
        assertEquals(12L, result.getFirst().id());
        assertEquals("ORDER_CREATED", result.getFirst().type());
        assertEquals(activity.getCreatedAt(), result.getFirst().createdAt());
    }

    @Test
    void resolvesAuthenticatedActorForAdminActions() {
        User admin = user(10L, "Admin User", "admin@example.edu");
        when(userRepository.findByEmail("admin@example.edu")).thenReturn(Optional.of(admin));

        activityLogService.recordForEmail("USER_ACTIVATED", "Account activated.",
                " Admin@Example.edu ", null);

        verify(activityLogRepository).save(any(ActivityLog.class));
    }

    private User user(Long id, String name, String email) {
        User user = new User();
        user.setId(id);
        user.setFullName(name);
        user.setEmail(email);
        return user;
    }
}

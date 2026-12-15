package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.collegecart.entity.MarketplaceNotification;
import com.collegecart.entity.User;
import com.collegecart.enums.Role;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.MarketplaceNotificationRepository;
import com.collegecart.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;

class MarketplaceNotificationServiceTests {
    private MarketplaceNotificationRepository notifications;
    private UserRepository users;
    private MarketplaceNotificationService service;
    private User recipient;
    private User other;
    private Authentication auth;

    @BeforeEach
    void setUp() {
        notifications = mock(MarketplaceNotificationRepository.class);
        users = mock(UserRepository.class);
        service = new MarketplaceNotificationService(notifications, users);
        recipient = student(1L, "one@example.edu");
        other = student(2L, "two@example.edu");
        auth = mock(Authentication.class);
        when(auth.isAuthenticated()).thenReturn(true);
        when(auth.getName()).thenReturn("one@example.edu");
        when(users.findByEmail("one@example.edu")).thenReturn(Optional.of(recipient));
    }

    @Test
    void notificationsAreRecipientScopedAndUnreadCountUsesCurrentUser() {
        when(notifications.findTop50ByRecipientIdOrderByCreatedAtDescIdDesc(1L)).thenReturn(List.of());
        when(notifications.countByRecipientIdAndReadAtIsNull(1L)).thenReturn(3L);
        assertTrue(service.myNotifications(auth).isEmpty());
        assertEquals(3L, service.unreadCount(auth));
        verify(notifications).findTop50ByRecipientIdOrderByCreatedAtDescIdDesc(1L);
        verify(notifications).countByRecipientIdAndReadAtIsNull(1L);
    }

    @Test
    void usersCannotMarkAnotherStudentsNotificationRead() {
        when(notifications.findByIdAndRecipientId(90L, 1L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.markRead(90L, auth));
        verify(notifications, never()).save(any());
    }

    @Test
    void duplicateEventKeyDoesNotCreateAnotherNotification() {
        when(notifications.existsByEventKey("event-1")).thenReturn(true);
        service.notify(recipient, other, "OFFER_RECEIVED", "New offer", "A student made an offer.",
                "OFFER", 7L, "event-1");
        verify(notifications, never()).save(any());
    }

    @Test
    void eventKeyAndRecipientArePersistedForNewNotification() {
        when(notifications.existsByEventKey("event-2")).thenReturn(false);
        service.notify(recipient, other, "OFFER_RECEIVED", "New offer", "A student made an offer.",
                "OFFER", 7L, "event-2");
        verify(notifications).save(argThat(notification -> notification.getRecipient().equals(recipient)
                && notification.getActor().equals(other) && notification.getEventKey().equals("event-2")
                && notification.getTargetId().equals(7L)));
    }

    private User student(Long id, String email) {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setFullName(email);
        user.setActive(true);
        user.setRole(Role.STUDENT);
        return user;
    }
}

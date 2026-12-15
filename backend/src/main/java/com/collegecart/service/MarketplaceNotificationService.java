package com.collegecart.service;

import com.collegecart.dto.MarketplaceNotificationResponse;
import com.collegecart.entity.MarketplaceNotification;
import com.collegecart.entity.User;
import com.collegecart.enums.Role;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.MarketplaceNotificationRepository;
import com.collegecart.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

@Service
public class MarketplaceNotificationService {
    private final MarketplaceNotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public MarketplaceNotificationService(MarketplaceNotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void notify(User recipient, User actor, String type, String title,
            String message, String targetType, Long targetId, String eventKey) {
        if (recipient.getId().equals(actor.getId()) || notificationRepository.existsByEventKey(eventKey)) return;
        notificationRepository.save(new MarketplaceNotification(recipient, actor, type, title,
                message, targetType, targetId, eventKey));
    }

    @Transactional(readOnly = true)
    public List<MarketplaceNotificationResponse> myNotifications(Authentication authentication) {
        User student = currentStudent(authentication);
        return notificationRepository.findTop50ByRecipientIdOrderByCreatedAtDescIdDesc(student.getId()).stream()
                .map(MarketplaceNotificationResponse::new).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Authentication authentication) {
        return notificationRepository.countByRecipientIdAndReadAtIsNull(currentStudent(authentication).getId());
    }

    @Transactional
    public MarketplaceNotificationResponse markRead(Long id, Authentication authentication) {
        User student = currentStudent(authentication);
        MarketplaceNotification notification = notificationRepository.findByIdAndRecipientId(id, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (notification.getReadAt() == null) notification.setReadAt(LocalDateTime.now());
        return new MarketplaceNotificationResponse(notification);
    }

    @Transactional
    public void markAllRead(Authentication authentication) {
        notificationRepository.markAllRead(currentStudent(authentication).getId());
    }

    private User currentStudent(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new AccessDeniedException("Authentication is required");
        }
        User user = userRepository.findByEmail(authentication.getName().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.isActive() || user.getRole() != Role.STUDENT) {
            throw new AccessDeniedException("Only active students can view Marketplace notifications");
        }
        return user;
    }
}

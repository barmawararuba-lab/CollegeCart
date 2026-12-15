package com.collegecart.dto;

import com.collegecart.entity.MarketplaceNotification;
import java.time.LocalDateTime;

public record MarketplaceNotificationResponse(Long id, String type, String title, String message,
        String targetType, Long targetId, LocalDateTime createdAt, LocalDateTime readAt) {
    public MarketplaceNotificationResponse(MarketplaceNotification notification) {
        this(notification.getId(), notification.getType(), notification.getTitle(),
                notification.getMessage(), notification.getTargetType(), notification.getTargetId(),
                notification.getCreatedAt(), notification.getReadAt());
    }
}

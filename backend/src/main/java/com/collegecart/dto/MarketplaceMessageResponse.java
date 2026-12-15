package com.collegecart.dto;

import com.collegecart.entity.MarketplaceMessage;
import java.time.LocalDateTime;

public record MarketplaceMessageResponse(Long id, Long senderId, String senderName,
        String text, LocalDateTime createdAt, LocalDateTime readAt, boolean ownMessage) {
    public MarketplaceMessageResponse(MarketplaceMessage message, Long viewerId) {
        this(message.getId(), message.getSender().getId(), message.getSender().getFullName(),
                message.getText(), message.getCreatedAt(), message.getReadAt(),
                message.getSender().getId().equals(viewerId));
    }
}

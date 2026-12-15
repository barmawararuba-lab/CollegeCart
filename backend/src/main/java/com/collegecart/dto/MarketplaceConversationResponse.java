package com.collegecart.dto;

import com.collegecart.entity.MarketplaceConversation;
import com.collegecart.entity.MarketplaceMessage;
import java.time.LocalDateTime;

public record MarketplaceConversationResponse(Long id, Long listingId, String listingTitle,
        Long buyerId, String buyerName, Long sellerId, String sellerName, Long transactionId,
        String otherParticipantName, String lastMessage, LocalDateTime lastMessageAt, long unreadCount) {
    public MarketplaceConversationResponse(MarketplaceConversation conversation,
            MarketplaceMessage latestMessage, long unreadCount, Long viewerId) {
        this(conversation.getId(), conversation.getListing().getId(), conversation.getListing().getTitle(),
                conversation.getBuyer().getId(), conversation.getBuyer().getFullName(),
                conversation.getSeller().getId(), conversation.getSeller().getFullName(),
                conversation.getTransaction() == null ? null : conversation.getTransaction().getId(),
                conversation.getBuyer().getId().equals(viewerId)
                        ? conversation.getSeller().getFullName() : conversation.getBuyer().getFullName(),
                latestMessage == null ? null : latestMessage.getText(),
                latestMessage == null ? conversation.getUpdatedAt() : latestMessage.getCreatedAt(), unreadCount);
    }
}

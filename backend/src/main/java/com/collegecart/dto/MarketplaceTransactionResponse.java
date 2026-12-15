package com.collegecart.dto;

import com.collegecart.entity.MarketplaceTransaction;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MarketplaceTransactionResponse(
        Long id, Long offerId, Long listingId, String listingTitle,
        Long buyerId, String buyerName, Long sellerId, String sellerName,
        BigDecimal amount, String status, boolean buyerConfirmed,
        boolean sellerConfirmed, LocalDateTime createdAt, LocalDateTime completedAt,
        boolean reviewSubmitted, String meetingLocation, LocalDateTime meetingAt) {
    public MarketplaceTransactionResponse(MarketplaceTransaction transaction) {
        this(transaction.getId(), transaction.getOffer().getId(), transaction.getListing().getId(),
                transaction.getListing().getTitle(), transaction.getBuyer().getId(),
                transaction.getBuyer().getFullName(), transaction.getSeller().getId(),
                transaction.getSeller().getFullName(), transaction.getAmount(),
                transaction.getStatus().name(), transaction.getBuyerConfirmedAt() != null,
                transaction.getSellerConfirmedAt() != null, transaction.getCreatedAt(),
                transaction.getCompletedAt(), transaction.getSellerReview() != null,
                transaction.getMeetingLocation(), transaction.getMeetingAt());
    }
}

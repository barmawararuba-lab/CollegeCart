package com.collegecart.dto;

import com.collegecart.entity.MarketplaceOffer;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record MarketplaceOfferResponse(
        Long id, Long listingId, String listingTitle, BigDecimal askingPrice,
        Long buyerId, String buyerName, Long sellerId, String sellerName,
        BigDecimal amount, String status, LocalDateTime createdAt, LocalDateTime updatedAt,
        List<MarketplaceOfferHistoryResponse> history) {
    public MarketplaceOfferResponse(MarketplaceOffer offer) {
        this(offer.getId(), offer.getListing().getId(), offer.getListing().getTitle(),
                offer.getListing().getAskingPrice(), offer.getBuyer().getId(),
                offer.getBuyer().getFullName(), offer.getListing().getSeller().getId(),
                offer.getListing().getSeller().getFullName(), offer.getCurrentAmount(),
                offer.getStatus().name(), offer.getCreatedAt(), offer.getUpdatedAt(),
                offer.getHistory().stream().map(MarketplaceOfferHistoryResponse::new).toList());
    }
}

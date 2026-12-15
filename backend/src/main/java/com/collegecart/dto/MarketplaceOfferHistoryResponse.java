package com.collegecart.dto;

import com.collegecart.entity.MarketplaceOfferHistory;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MarketplaceOfferHistoryResponse(
        Long id, String actorName, String action, BigDecimal amount, LocalDateTime createdAt) {
    public MarketplaceOfferHistoryResponse(MarketplaceOfferHistory history) {
        this(history.getId(), history.getActor().getFullName(), history.getAction().name(),
                history.getAmount(), history.getCreatedAt());
    }
}

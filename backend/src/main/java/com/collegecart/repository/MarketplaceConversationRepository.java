package com.collegecart.repository;

import com.collegecart.entity.MarketplaceConversation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MarketplaceConversationRepository extends JpaRepository<MarketplaceConversation, Long> {
    Optional<MarketplaceConversation> findByBuyerIdAndSellerIdAndListingId(
            Long buyerId, Long sellerId, Long listingId);
    List<MarketplaceConversation> findByBuyerIdOrSellerIdOrderByUpdatedAtDesc(
            Long buyerId, Long sellerId);
}

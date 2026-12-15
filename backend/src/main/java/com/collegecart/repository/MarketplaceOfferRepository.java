package com.collegecart.repository;

import com.collegecart.entity.MarketplaceOffer;
import com.collegecart.enums.MarketplaceOfferStatus;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MarketplaceOfferRepository extends JpaRepository<MarketplaceOffer, Long> {
    Optional<MarketplaceOffer> findByIdAndBuyerId(Long id, Long buyerId);
    List<MarketplaceOffer> findByBuyerIdOrderByUpdatedAtDesc(Long buyerId);
    List<MarketplaceOffer> findByListingSellerIdOrderByUpdatedAtDesc(Long sellerId);
    List<MarketplaceOffer> findByListingIdAndStatusIn(Long listingId, Collection<MarketplaceOfferStatus> statuses);
    boolean existsByListingIdAndBuyerIdAndStatusIn(
            Long listingId, Long buyerId, Collection<MarketplaceOfferStatus> statuses);
}

package com.collegecart.repository;

import com.collegecart.entity.MarketplaceTransaction;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MarketplaceTransactionRepository extends JpaRepository<MarketplaceTransaction, Long> {
    boolean existsByListingId(Long listingId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select transaction from MarketplaceTransaction transaction where transaction.id = :id")
    Optional<MarketplaceTransaction> findByIdForUpdate(@Param("id") Long id);

    List<MarketplaceTransaction> findByBuyerIdOrSellerIdOrderByCreatedAtDesc(Long buyerId, Long sellerId);
}

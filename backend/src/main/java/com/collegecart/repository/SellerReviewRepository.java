package com.collegecart.repository;

import com.collegecart.entity.SellerReview;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SellerReviewRepository extends JpaRepository<SellerReview, Long> {
    boolean existsByTransactionId(Long transactionId);

    long countBySellerId(Long sellerId);

    @Query("select avg(review.rating) from SellerReview review where review.seller.id = :sellerId")
    Double findAverageRatingBySellerId(@Param("sellerId") Long sellerId);

    List<SellerReview> findTop10BySellerIdOrderByCreatedAtDesc(Long sellerId);
}

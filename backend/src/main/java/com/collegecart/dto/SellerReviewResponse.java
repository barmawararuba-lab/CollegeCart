package com.collegecart.dto;

import com.collegecart.entity.SellerReview;
import java.time.LocalDateTime;

public record SellerReviewResponse(
        Long id, Long transactionId, Long reviewerId, String reviewerName,
        Long sellerId, Integer rating, String reviewText,
        LocalDateTime createdAt, boolean verifiedTransaction) {
    public SellerReviewResponse(SellerReview review) {
        this(review.getId(), review.getTransaction().getId(), review.getReviewer().getId(),
                review.getReviewer().getFullName(), review.getSeller().getId(), review.getRating(),
                review.getReviewText(), review.getCreatedAt(),
                review.getTransaction().getStatus().name().equals("COMPLETED")
                        && review.getTransaction().getBuyerConfirmedAt() != null
                        && review.getTransaction().getSellerConfirmedAt() != null);
    }
}

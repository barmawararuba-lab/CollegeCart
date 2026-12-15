package com.collegecart.controller;

import com.collegecart.dto.SellerRatingResponse;
import com.collegecart.dto.SellerReviewRequest;
import com.collegecart.dto.SellerReviewResponse;
import com.collegecart.service.SellerReviewService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@PreAuthorize("hasRole('STUDENT')")
public class SellerReviewController {
    private final SellerReviewService service;

    public SellerReviewController(SellerReviewService service) { this.service = service; }

    @GetMapping("/api/secondhand/sellers/{sellerId}/reviews")
    public List<SellerReviewResponse> getRecentReviews(@PathVariable Long sellerId) {
        return service.recentReviews(sellerId);
    }

    @GetMapping("/api/secondhand/sellers/{sellerId}/rating")
    public SellerRatingResponse getRatingSummary(@PathVariable Long sellerId) {
        return service.ratingSummary(sellerId);
    }

    @PostMapping("/api/secondhand/transactions/{transactionId}/review")
    public ResponseEntity<SellerReviewResponse> submitReview(@PathVariable Long transactionId,
            @Valid @RequestBody SellerReviewRequest request, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.submitReview(transactionId, request, authentication));
    }
}

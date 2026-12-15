package com.collegecart.service;

import com.collegecart.dto.SellerRatingResponse;
import com.collegecart.dto.SellerReviewRequest;
import com.collegecart.dto.SellerReviewResponse;
import com.collegecart.entity.MarketplaceTransaction;
import com.collegecart.entity.SellerReview;
import com.collegecart.entity.User;
import com.collegecart.enums.MarketplaceTransactionStatus;
import com.collegecart.enums.Role;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.MarketplaceTransactionRepository;
import com.collegecart.repository.SellerReviewRepository;
import com.collegecart.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SellerReviewService {
    private static final int MIN_REVIEW_LENGTH = 10;
    private static final int MAX_REVIEW_LENGTH = 1000;

    private final SellerReviewRepository reviewRepository;
    private final MarketplaceTransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public SellerReviewService(SellerReviewRepository reviewRepository,
            MarketplaceTransactionRepository transactionRepository, UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SellerReviewResponse submitReview(Long transactionId, SellerReviewRequest request,
            Authentication authentication) {
        User reviewer = currentStudent(authentication);
        validateRequest(request);

        MarketplaceTransaction transaction = transactionRepository.findByIdForUpdate(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Marketplace transaction not found"));
        if (transaction.getSeller().getId().equals(reviewer.getId())) {
            throw new AccessDeniedException("You cannot review yourself as the seller");
        }
        if (!transaction.getBuyer().getId().equals(reviewer.getId())) {
            throw new AccessDeniedException("Only the buyer in this transaction can review the seller");
        }
        if (transaction.getStatus() != MarketplaceTransactionStatus.COMPLETED
                || transaction.getBuyerConfirmedAt() == null
                || transaction.getSellerConfirmedAt() == null) {
            throw conflict("Reviews are available only after both parties confirm transaction completion");
        }
        if (reviewRepository.existsByTransactionId(transactionId)) {
            throw conflict("A review has already been submitted for this transaction");
        }

        String normalizedText = request.getReviewText().strip();
        if (normalizedText.length() < MIN_REVIEW_LENGTH || normalizedText.length() > MAX_REVIEW_LENGTH) {
            throw new IllegalArgumentException("Review must be between 10 and 1000 characters after trimming");
        }
        SellerReview review = reviewRepository.save(new SellerReview(
                transaction, reviewer, transaction.getSeller(), request.getRating(), normalizedText));
        transaction.setSellerReview(review);
        return new SellerReviewResponse(review);
    }

    @Transactional(readOnly = true)
    public List<SellerReviewResponse> recentReviews(Long sellerId) {
        requireStudentSeller(sellerId);
        return reviewRepository.findTop10BySellerIdOrderByCreatedAtDesc(sellerId).stream()
                .map(SellerReviewResponse::new).toList();
    }

    @Transactional(readOnly = true)
    public SellerRatingResponse ratingSummary(Long sellerId) {
        requireStudentSeller(sellerId);
        Double average = reviewRepository.findAverageRatingBySellerId(sellerId);
        BigDecimal roundedAverage = average == null ? null
                : BigDecimal.valueOf(average).setScale(1, RoundingMode.HALF_UP);
        return new SellerRatingResponse(sellerId, roundedAverage, reviewRepository.countBySellerId(sellerId));
    }

    private User currentStudent(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new AccessDeniedException("Authentication is required");
        }
        User user = userRepository.findByEmail(authentication.getName().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.isActive() || user.getRole() != Role.STUDENT) {
            throw new AccessDeniedException("Only active students can submit seller reviews");
        }
        return user;
    }

    private User requireStudentSeller(Long sellerId) {
        if (sellerId == null || sellerId <= 0) {
            throw new ResourceNotFoundException("Seller not found");
        }
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("Seller not found"));
        if (seller.getRole() != Role.STUDENT) {
            throw new ResourceNotFoundException("Seller not found");
        }
        return seller;
    }

    private void validateRequest(SellerReviewRequest request) {
        if (request == null || request.getRating() == null
                || request.getRating() < 1 || request.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be an integer from 1 to 5");
        }
        if (request.getReviewText() == null || request.getReviewText().isBlank()) {
            throw new IllegalArgumentException("A written review is required");
        }
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}

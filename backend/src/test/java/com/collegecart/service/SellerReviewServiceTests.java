package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.collegecart.dto.SellerReviewRequest;
import com.collegecart.entity.MarketplaceOffer;
import com.collegecart.entity.MarketplaceTransaction;
import com.collegecart.entity.StudentListing;
import com.collegecart.entity.User;
import com.collegecart.entity.SellerReview;
import com.collegecart.enums.ListingCondition;
import com.collegecart.enums.ListingStatus;
import com.collegecart.enums.MarketplaceOfferStatus;
import com.collegecart.enums.MarketplaceTransactionStatus;
import com.collegecart.enums.Role;
import com.collegecart.repository.MarketplaceTransactionRepository;
import com.collegecart.repository.SellerReviewRepository;
import com.collegecart.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

class SellerReviewServiceTests {
    private SellerReviewRepository reviews;
    private MarketplaceTransactionRepository transactions;
    private UserRepository users;
    private SellerReviewService service;
    private User buyer;
    private User seller;
    private MarketplaceTransaction completed;
    private Authentication buyerAuth;

    @BeforeEach
    void setUp() {
        reviews = mock(SellerReviewRepository.class);
        transactions = mock(MarketplaceTransactionRepository.class);
        users = mock(UserRepository.class);
        service = new SellerReviewService(reviews, transactions, users);
        buyer = student(2L, "buyer@example.edu");
        seller = student(1L, "seller@example.edu");
        StudentListing listing = new StudentListing();
        listing.setId(40L);
        listing.setTitle("Textbook");
        listing.setSeller(seller);
        listing.setAskingPrice(new BigDecimal("50.00"));
        listing.setCondition(ListingCondition.GOOD);
        listing.setStatus(ListingStatus.SOLD);
        MarketplaceOffer offer = new MarketplaceOffer();
        offer.setId(90L);
        offer.setListing(listing);
        offer.setBuyer(buyer);
        offer.setCurrentAmount(new BigDecimal("35.00"));
        offer.setStatus(MarketplaceOfferStatus.ACCEPTED);
        completed = new MarketplaceTransaction(offer, listing, buyer, seller, new BigDecimal("35.00"));
        ReflectionTestUtils.setField(completed, "id", 77L);
        ReflectionTestUtils.setField(completed, "status", MarketplaceTransactionStatus.COMPLETED);
        ReflectionTestUtils.setField(completed, "buyerConfirmedAt", LocalDateTime.now());
        ReflectionTestUtils.setField(completed, "sellerConfirmedAt", LocalDateTime.now());
        buyerAuth = auth("buyer@example.edu");
        when(users.findByEmail("buyer@example.edu")).thenReturn(Optional.of(buyer));
        when(users.findById(1L)).thenReturn(Optional.of(seller));
        when(transactions.findByIdForUpdate(77L)).thenReturn(Optional.of(completed));
        when(reviews.save(any(SellerReview.class))).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void eligibleBuyerCanSubmitOneTrimmedVerifiedReview() {
        SellerReviewRequest request = request(5, "  Great seller, easy pickup.  ");
        var result = service.submitReview(77L, request, buyerAuth);
        assertEquals(5, result.rating());
        assertEquals("Great seller, easy pickup.", result.reviewText());
        assertTrue(result.verifiedTransaction());
        assertEquals(2L, result.reviewerId());
        assertEquals(1L, result.sellerId());
        verify(reviews).save(any(SellerReview.class));
    }

    @Test
    void sellerAndNonBuyerCannotReview() {
        when(users.findByEmail("seller@example.edu")).thenReturn(Optional.of(seller));
        assertThrows(AccessDeniedException.class,
                () -> service.submitReview(77L, request(4, "A completed transaction."), auth("seller@example.edu")));
        User other = student(3L, "other@example.edu");
        when(users.findByEmail("other@example.edu")).thenReturn(Optional.of(other));
        assertThrows(AccessDeniedException.class,
                () -> service.submitReview(77L, request(4, "A completed transaction."), auth("other@example.edu")));
        verify(reviews, never()).save(any());
    }

    @Test
    void incompleteOrNotFullyConfirmedTransactionCannotBeReviewed() {
        ReflectionTestUtils.setField(completed, "status", MarketplaceTransactionStatus.IN_PROGRESS);
        assertThrows(ResponseStatusException.class,
                () -> service.submitReview(77L, request(4, "A completed transaction."), buyerAuth));
        ReflectionTestUtils.setField(completed, "status", MarketplaceTransactionStatus.COMPLETED);
        ReflectionTestUtils.setField(completed, "sellerConfirmedAt", null);
        assertThrows(ResponseStatusException.class,
                () -> service.submitReview(77L, request(4, "A completed transaction."), buyerAuth));
        verify(reviews, never()).save(any());
    }

    @Test
    void duplicateReviewIsRejected() {
        when(reviews.existsByTransactionId(77L)).thenReturn(true);
        assertThrows(ResponseStatusException.class,
                () -> service.submitReview(77L, request(4, "A completed transaction."), buyerAuth));
        verify(reviews, never()).save(any());
    }

    @Test
    void invalidRatingsAndReviewTextAreRejected() {
        for (int rating : new int[]{0, 6}) {
            assertThrows(IllegalArgumentException.class,
                    () -> service.submitReview(77L, request(rating, "A valid review text."), buyerAuth));
        }
        for (String text : new String[]{"", "          ", "short", "x".repeat(1001)}) {
            assertThrows(IllegalArgumentException.class,
                    () -> service.submitReview(77L, request(4, text), buyerAuth));
        }
        verify(reviews, never()).save(any());
    }

    @Test
    void ratingSummaryReturnsRoundedAverageAndReviewCount() {
        when(reviews.findAverageRatingBySellerId(1L)).thenReturn(4.25);
        when(reviews.countBySellerId(1L)).thenReturn(4L);
        var summary = service.ratingSummary(1L);
        assertEquals(new BigDecimal("4.3"), summary.averageRating());
        assertEquals(4L, summary.totalReviews());
    }

    private SellerReviewRequest request(int rating, String text) {
        SellerReviewRequest request = new SellerReviewRequest();
        request.setRating(rating);
        request.setReviewText(text);
        return request;
    }

    private User student(Long id, String email) {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setFullName(email.substring(0, email.indexOf('@')));
        user.setActive(true);
        user.setRole(Role.STUDENT);
        return user;
    }

    private Authentication auth(String email) {
        Authentication authentication = mock(Authentication.class);
        when(authentication.isAuthenticated()).thenReturn(true);
        when(authentication.getName()).thenReturn(email);
        return authentication;
    }
}

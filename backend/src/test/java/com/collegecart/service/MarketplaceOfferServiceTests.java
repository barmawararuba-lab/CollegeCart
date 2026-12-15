package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.collegecart.dto.MarketplaceOfferRequest;
import com.collegecart.dto.MarketplaceMeetingDetailsRequest;
import com.collegecart.dto.MarketplaceOfferResponse;
import com.collegecart.dto.MarketplaceTransactionResponse;
import com.collegecart.dto.MarketplacePickupCodeResponse;
import com.collegecart.entity.MarketplaceOffer;
import com.collegecart.entity.MarketplaceOfferHistory;
import com.collegecart.entity.MarketplaceTransaction;
import com.collegecart.entity.StudentListing;
import com.collegecart.entity.User;
import com.collegecart.enums.ListingCondition;
import com.collegecart.enums.ListingStatus;
import com.collegecart.enums.MarketplaceOfferStatus;
import com.collegecart.enums.MarketplaceTransactionStatus;
import com.collegecart.enums.Role;
import com.collegecart.repository.MarketplaceOfferHistoryRepository;
import com.collegecart.repository.MarketplaceOfferRepository;
import com.collegecart.repository.MarketplaceTransactionRepository;
import com.collegecart.repository.StudentListingRepository;
import com.collegecart.repository.UserRepository;
import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.web.server.ResponseStatusException;

class MarketplaceOfferServiceTests {
    private MarketplaceOfferRepository offers;
    private MarketplaceOfferHistoryRepository histories;
    private MarketplaceTransactionRepository transactions;
    private StudentListingRepository listings;
    private UserRepository users;
    private MarketplaceNotificationService notifications;
    private MarketplaceOfferService service;
    private User buyer;
    private User seller;
    private StudentListing listing;
    private Authentication buyerAuth;
    private Authentication sellerAuth;

    @BeforeEach
    void setUp() {
        offers = mock(MarketplaceOfferRepository.class);
        histories = mock(MarketplaceOfferHistoryRepository.class);
        transactions = mock(MarketplaceTransactionRepository.class);
        listings = mock(StudentListingRepository.class);
        users = mock(UserRepository.class);
        notifications = mock(MarketplaceNotificationService.class);
        service = new MarketplaceOfferService(offers, histories, transactions, listings, users, notifications,
                new MarketplacePickupCodeService(java.util.Base64.getEncoder().encodeToString(new byte[32])));

        buyer = student(2L, "buyer@example.edu");
        seller = student(1L, "seller@example.edu");
        listing = new StudentListing();
        listing.setId(40L);
        listing.setSeller(seller);
        listing.setTitle("Textbook");
        listing.setAskingPrice(new BigDecimal("50.00"));
        listing.setCondition(ListingCondition.GOOD);
        listing.setStatus(ListingStatus.AVAILABLE);
        ReflectionTestUtils.setField(listing, "createdAt", java.time.LocalDateTime.now());
        buyerAuth = authentication("buyer@example.edu");
        sellerAuth = authentication("seller@example.edu");
        when(users.findByEmail("buyer@example.edu")).thenReturn(Optional.of(buyer));
        when(users.findByEmail("seller@example.edu")).thenReturn(Optional.of(seller));
        when(listings.findByIdForUpdate(40L)).thenReturn(Optional.of(listing));
        when(offers.save(any(MarketplaceOffer.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(histories.save(any(MarketplaceOfferHistory.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(transactions.save(any(MarketplaceTransaction.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void studentCanSubmitOfferAndOwnListingCannotReceiveSelfOffer() {
        MarketplaceOfferResponse submitted = service.submitOffer(40L, amount("35.00"), buyerAuth);
        assertEquals("PENDING_SELLER", submitted.status());
        assertEquals(new BigDecimal("35.00"), submitted.amount());
        verify(histories).save(argThat(history -> history.getAction().name().equals("SUBMITTED")));
        verify(notifications).notify(eq(seller), eq(buyer), eq("OFFER_RECEIVED"), any(), any(),
                eq("OFFER"), eq(submitted.id()), contains("submitted"));

        when(users.findByEmail("seller@example.edu")).thenReturn(Optional.of(seller));
        assertThrows(AccessDeniedException.class,
                () -> service.submitOffer(40L, amount("35.00"), sellerAuth));
    }

    @Test
    void offerAmountMustBePositiveAndNoGreaterThanAskingPrice() {
        assertThrows(IllegalArgumentException.class,
                () -> service.submitOffer(40L, amount("0.00"), buyerAuth));
        assertThrows(IllegalArgumentException.class,
                () -> service.submitOffer(40L, amount("50.01"), buyerAuth));
        assertThrows(IllegalArgumentException.class,
                () -> service.submitOffer(40L, amount("1.999"), buyerAuth));
        verify(offers, never()).save(any(MarketplaceOffer.class));
    }

    @Test
    void sellerAcceptanceCreatesTransactionButDoesNotMarkListingSold() {
        MarketplaceOffer offer = offer(90L, buyer, MarketplaceOfferStatus.PENDING_SELLER, "35.00");
        MarketplaceOffer competing = offer(91L, student(4L, "second@example.edu"),
                MarketplaceOfferStatus.PENDING_BUYER, "38.00");
        when(offers.findById(90L)).thenReturn(Optional.of(offer));
        when(offers.findByListingIdAndStatusIn(eq(40L), any())).thenReturn(List.of(offer, competing));

        MarketplaceOfferResponse response = service.acceptOffer(90L, sellerAuth);

        assertEquals("ACCEPTED", response.status());
        assertEquals(ListingStatus.AVAILABLE, listing.getStatus());
        assertEquals(MarketplaceOfferStatus.REJECTED, competing.getStatus());
        verify(histories).save(argThat(history -> history.getAction().name().equals("OTHER_OFFERS_CLOSED")));
        verify(notifications).notify(eq(buyer), eq(seller), eq("OFFER_ACCEPTED"), any(), any(),
                eq("OFFER"), eq(90L), contains("accepted"));
        verify(transactions).save(argThat(transaction ->
                transaction.getStatus() == MarketplaceTransactionStatus.IN_PROGRESS
                        && transaction.getAmount().compareTo(new BigDecimal("35.00")) == 0));
    }

    @Test
    void sellerCannotModifyAnOfferForAnotherSellersListing() {
        User otherSeller = student(3L, "other@example.edu");
        when(users.findByEmail("other@example.edu")).thenReturn(Optional.of(otherSeller));
        MarketplaceOffer offer = offer(90L, buyer, MarketplaceOfferStatus.PENDING_SELLER, "35.00");
        when(offers.findById(90L)).thenReturn(Optional.of(offer));

        assertThrows(AccessDeniedException.class,
                () -> service.acceptOffer(90L, authentication("other@example.edu")));
        assertThrows(AccessDeniedException.class,
                () -> service.counterOffer(90L, amount("40.00"), authentication("other@example.edu")));
        assertThrows(AccessDeniedException.class,
                () -> service.rejectOffer(90L, authentication("other@example.edu")));
        verify(transactions, never()).save(any(MarketplaceTransaction.class));
    }

    @Test
    void sellerCanRejectOfferAndBuyerCannotAcceptOrRejectOriginalOffer() {
        MarketplaceOffer offer = offer(90L, buyer, MarketplaceOfferStatus.PENDING_SELLER, "35.00");
        when(offers.findById(90L)).thenReturn(Optional.of(offer));
        assertThrows(AccessDeniedException.class, () -> service.acceptOffer(90L, buyerAuth));
        assertThrows(AccessDeniedException.class, () -> service.rejectOffer(90L, buyerAuth));

        MarketplaceOfferResponse rejected = service.rejectOffer(90L, sellerAuth);
        assertEquals("REJECTED", rejected.status());
        verify(histories).save(argThat(history -> history.getAction().name().equals("REJECTED")));
        verify(notifications).notify(eq(buyer), eq(seller), eq("OFFER_REJECTED"), any(), any(),
                eq("OFFER"), eq(90L), contains("rejected"));
    }

    @Test
    void rejectingCounterofferNotifiesSeller() {
        MarketplaceOffer offer = offer(93L, buyer, MarketplaceOfferStatus.PENDING_BUYER, "40.00");
        when(offers.findById(93L)).thenReturn(Optional.of(offer));
        assertEquals("REJECTED", service.rejectCounter(93L, buyerAuth).status());
        verify(notifications).notify(eq(seller), eq(buyer), eq("COUNTER_REJECTED"), any(), any(),
                eq("OFFER"), eq(93L), contains("counter-rejected"));
    }

    @Test
    void duplicateActiveOfferAndUnavailableListingAreRejected() {
        when(offers.existsByListingIdAndBuyerIdAndStatusIn(eq(40L), eq(2L), any())).thenReturn(true);
        assertThrows(ResponseStatusException.class,
                () -> service.submitOffer(40L, amount("30.00"), buyerAuth));

        when(offers.existsByListingIdAndBuyerIdAndStatusIn(eq(40L), eq(2L), any())).thenReturn(false);
        listing.setStatus(ListingStatus.SOLD);
        assertThrows(ResponseStatusException.class,
                () -> service.submitOffer(40L, amount("30.00"), buyerAuth));
        verify(offers, never()).save(any(MarketplaceOffer.class));
    }

    @Test
    void acceptanceRejectsOfferAboveUpdatedAskingPrice() {
        MarketplaceOffer offer = offer(90L, buyer, MarketplaceOfferStatus.PENDING_SELLER, "35.00");
        when(offers.findById(90L)).thenReturn(Optional.of(offer));
        listing.setAskingPrice(new BigDecimal("30.00"));

        assertThrows(ResponseStatusException.class, () -> service.acceptOffer(90L, sellerAuth));
        verify(transactions, never()).save(any(MarketplaceTransaction.class));
    }

    @Test
    void counterofferMustBeAcceptedByBuyerAndBothPartiesConfirmBeforeListingSold() {
        MarketplaceOffer offer = offer(90L, buyer, MarketplaceOfferStatus.PENDING_SELLER, "35.00");
        when(offers.findById(90L)).thenReturn(Optional.of(offer));
        MarketplaceOfferResponse countered = service.counterOffer(90L, amount("42.00"), sellerAuth);
        assertEquals("PENDING_BUYER", countered.status());
        verify(notifications).notify(eq(buyer), eq(seller), eq("OFFER_COUNTERED"), any(), any(),
                eq("OFFER"), eq(90L), contains("countered"));

        service.acceptCounter(90L, buyerAuth);
        verify(notifications).notify(eq(seller), eq(buyer), eq("COUNTER_ACCEPTED"), any(), any(),
                eq("TRANSACTION"), any(), contains("counter-accepted"));
        MarketplaceTransaction transaction = new MarketplaceTransaction(
                offer, listing, buyer, seller, new BigDecimal("42.00"));
        ReflectionTestUtils.setField(transaction, "id", 77L);
        when(transactions.findByIdForUpdate(77L)).thenReturn(Optional.of(transaction));

        MarketplacePickupCodeResponse code = service.buyerPickupCode(77L, buyerAuth);
        assertTrue(code.code().matches("\\d{6}"));
        assertNotNull(transaction.getPickupCodeHash());
        assertFalse(transaction.getPickupCodeEncrypted().contains(code.code()));
        assertThrows(AccessDeniedException.class, () -> service.buyerPickupCode(77L, sellerAuth));
        service.verifyPickupCode(77L, code.code(), sellerAuth);
        assertEquals(MarketplaceTransactionStatus.IN_PROGRESS, transaction.getStatus());
        assertNull(transaction.getBuyerConfirmedAt());
        assertEquals(ListingStatus.AVAILABLE, listing.getStatus());
        MarketplaceTransactionResponse completed = service.confirmCompletion(77L, buyerAuth);
        assertEquals("COMPLETED", completed.status());
        assertTrue(completed.buyerConfirmed());
        assertTrue(completed.sellerConfirmed());
        assertEquals(ListingStatus.SOLD, listing.getStatus());
        assertNotNull(listing.getSoldAt());
    }

    @Test
    void sellerVerificationLeavesBuyerConfirmationPendingUntilBuyerConfirms() {
        MarketplaceTransaction transaction = transaction(81L);
        when(transactions.findByIdForUpdate(81L)).thenReturn(Optional.of(transaction));
        MarketplacePickupCodeResponse code = service.buyerPickupCode(81L, buyerAuth);

        MarketplaceTransactionResponse verified = service.verifyPickupCode(81L, code.code(), sellerAuth);

        assertTrue(verified.sellerConfirmed());
        assertFalse(verified.buyerConfirmed());
        assertEquals(MarketplaceTransactionStatus.IN_PROGRESS, transaction.getStatus());
        assertNull(transaction.getBuyerConfirmedAt());
        assertNull(transaction.getCompletedAt());
        assertEquals(ListingStatus.AVAILABLE, listing.getStatus());

        MarketplaceTransactionResponse completed = service.confirmCompletion(81L, buyerAuth);
        assertTrue(completed.buyerConfirmed());
        assertTrue(completed.sellerConfirmed());
        assertEquals(MarketplaceTransactionStatus.COMPLETED, transaction.getStatus());
        assertEquals(ListingStatus.SOLD, listing.getStatus());
    }

    @Test
    void buyerCannotConfirmBeforeSellerVerifiesPickup() {
        MarketplaceTransaction transaction = transaction(78L);
        when(transactions.findByIdForUpdate(78L)).thenReturn(Optional.of(transaction));

        assertThrows(ResponseStatusException.class, () -> service.confirmCompletion(78L, buyerAuth));
        assertEquals(ListingStatus.AVAILABLE, listing.getStatus());
    }

    @Test
    void incorrectPickupCodesAreLimitedAndCorrectCodeCannotBeReused() {
        MarketplaceTransaction transaction = transaction(82L);
        when(transactions.findByIdForUpdate(82L)).thenReturn(Optional.of(transaction));
        MarketplacePickupCodeResponse issued = service.buyerPickupCode(82L, buyerAuth);
        assertThrows(ResponseStatusException.class, () -> service.verifyPickupCode(82L, "000000", sellerAuth));
        assertEquals(1, transaction.getPickupCodeAttempts());
        service.verifyPickupCode(82L, issued.code(), sellerAuth);
        assertThrows(ResponseStatusException.class, () -> service.verifyPickupCode(82L, issued.code(), sellerAuth));
        assertEquals(1, transaction.getPickupCodeAttempts());
    }

    @Test
    void fiveIncorrectAttemptsLockVerificationUntilBuyerRegenerates() {
        MarketplaceTransaction transaction = transaction(84L);
        when(transactions.findByIdForUpdate(84L)).thenReturn(Optional.of(transaction));
        MarketplacePickupCodeResponse issued = service.buyerPickupCode(84L, buyerAuth);
        String incorrect = issued.code().equals("000000") ? "000001" : "000000";
        for (int attempt = 0; attempt < 5; attempt++) {
            assertThrows(ResponseStatusException.class, () -> service.verifyPickupCode(84L, incorrect, sellerAuth));
        }
        assertEquals(5, transaction.getPickupCodeAttempts());
        assertThrows(ResponseStatusException.class, () -> service.verifyPickupCode(84L, issued.code(), sellerAuth));
        MarketplacePickupCodeResponse replacement = service.regeneratePickupCode(84L, buyerAuth);
        assertEquals(0, transaction.getPickupCodeAttempts());
        service.verifyPickupCode(84L, replacement.code(), sellerAuth);
    }

    @Test
    void expiredCodeCanBeRegeneratedAndPreviousCodeIsInvalidated() {
        MarketplaceTransaction transaction = transaction(83L);
        when(transactions.findByIdForUpdate(83L)).thenReturn(Optional.of(transaction));
        MarketplacePickupCodeResponse previous = service.buyerPickupCode(83L, buyerAuth);
        transaction.setPickupCodeExpiresAt(java.time.LocalDateTime.now().minusSeconds(1));
        assertThrows(ResponseStatusException.class, () -> service.verifyPickupCode(83L, previous.code(), sellerAuth));
        MarketplacePickupCodeResponse replacement = service.regeneratePickupCode(83L, buyerAuth);
        assertNotEquals(previous.code(), replacement.code());
        assertThrows(ResponseStatusException.class, () -> service.verifyPickupCode(83L, previous.code(), sellerAuth));
        assertEquals(1, transaction.getPickupCodeAttempts());
    }

    @Test
    void alreadyConfirmedPartyCannotConfirmAgain() {
        MarketplaceTransaction transaction = transaction(79L);
        when(transactions.findByIdForUpdate(79L)).thenReturn(Optional.of(transaction));

        MarketplacePickupCodeResponse code = service.buyerPickupCode(79L, buyerAuth);
        service.verifyPickupCode(79L, code.code(), sellerAuth);
        service.confirmCompletion(79L, buyerAuth);
        assertThrows(ResponseStatusException.class,
                () -> service.confirmCompletion(79L, buyerAuth));
        assertNotNull(transaction.getSellerConfirmedAt());

        assertThrows(AccessDeniedException.class, () -> service.confirmCompletion(79L, sellerAuth));
        assertEquals(MarketplaceTransactionStatus.COMPLETED, transaction.getStatus());
        assertEquals(ListingStatus.SOLD, listing.getStatus());
    }

    @Test
    void eitherTransactionParticipantCanUpdateMeetingDetailsWithoutCompletingTransaction() {
        MarketplaceTransaction transaction = transaction(80L);
        when(transactions.findByIdForUpdate(80L)).thenReturn(Optional.of(transaction));
        MarketplaceMeetingDetailsRequest details = new MarketplaceMeetingDetailsRequest();
        details.setMeetingLocation("  Central Library entrance  ");
        details.setMeetingAt(java.time.LocalDateTime.now().plusDays(1));

        MarketplaceTransactionResponse updatedByBuyer = service.updateMeetingDetails(80L, details, buyerAuth);
        assertEquals("Central Library entrance", updatedByBuyer.meetingLocation());
        assertEquals(details.getMeetingAt(), updatedByBuyer.meetingAt());
        assertEquals(MarketplaceTransactionStatus.IN_PROGRESS, transaction.getStatus());
        assertEquals(ListingStatus.AVAILABLE, listing.getStatus());

        details.setMeetingLocation("Student Union entrance");
        MarketplaceTransactionResponse updatedBySeller = service.updateMeetingDetails(80L, details, sellerAuth);
        assertEquals("Student Union entrance", updatedBySeller.meetingLocation());
        assertEquals("Student Union entrance", new MarketplaceTransactionResponse(transaction).meetingLocation());
        User outsider = student(5L, "outsider@example.edu");
        when(users.findByEmail("outsider@example.edu")).thenReturn(Optional.of(outsider));
        assertThrows(AccessDeniedException.class, () -> service.updateMeetingDetails(
                80L, details, authentication("outsider@example.edu")));
    }

    @Test
    void meetingLocationMustBeNonblankAndAtMost250CharactersAfterTrimming() {
        MarketplaceTransaction transaction = transaction(82L);
        when(transactions.findByIdForUpdate(82L)).thenReturn(Optional.of(transaction));

        MarketplaceMeetingDetailsRequest blank = new MarketplaceMeetingDetailsRequest();
        blank.setMeetingLocation("  \t ");
        assertThrows(IllegalArgumentException.class,
                () -> service.updateMeetingDetails(82L, blank, buyerAuth));

        MarketplaceMeetingDetailsRequest tooLong = new MarketplaceMeetingDetailsRequest();
        tooLong.setMeetingLocation("x".repeat(251));
        assertThrows(IllegalArgumentException.class,
                () -> service.updateMeetingDetails(82L, tooLong, buyerAuth));

        MarketplaceMeetingDetailsRequest exactMaximum = new MarketplaceMeetingDetailsRequest();
        exactMaximum.setMeetingLocation("  " + "x".repeat(250) + "  ");
        MarketplaceTransactionResponse saved = service.updateMeetingDetails(82L, exactMaximum, buyerAuth);
        assertEquals("x".repeat(250), saved.meetingLocation());
        verify(transactions).save(transaction);
    }

    @Test
    void completedTransactionMeetingDetailsCannotBeChanged() {
        MarketplaceTransaction transaction = transaction(81L);
        transaction.setStatus(MarketplaceTransactionStatus.COMPLETED);
        when(transactions.findByIdForUpdate(81L)).thenReturn(Optional.of(transaction));
        assertThrows(ResponseStatusException.class, () -> service.updateMeetingDetails(
                81L, new MarketplaceMeetingDetailsRequest(), buyerAuth));
    }

    @Test
    void buyerCannotAcceptOwnOfferAndExistingTransactionBlocksAcceptance() {
        MarketplaceOffer offer = offer(90L, buyer, MarketplaceOfferStatus.PENDING_SELLER, "35.00");
        when(offers.findById(90L)).thenReturn(Optional.of(offer));
        assertThrows(AccessDeniedException.class, () -> service.acceptOffer(90L, buyerAuth));

        when(transactions.existsByListingId(40L)).thenReturn(true);
        assertThrows(ResponseStatusException.class, () -> service.acceptOffer(90L, sellerAuth));
        assertThrows(ResponseStatusException.class,
                () -> service.submitOffer(40L, amount("30.00"), buyerAuth));
        verify(transactions, never()).save(any(MarketplaceTransaction.class));
    }

    @Test
    void concurrentAcceptancesSerializeOnListingAndCreateOneTransaction() throws Exception {
        MarketplaceOffer offer = offer(90L, buyer, MarketplaceOfferStatus.PENDING_SELLER, "35.00");
        when(offers.findById(90L)).thenReturn(Optional.of(offer));
        when(offers.findByListingIdAndStatusIn(eq(40L), any())).thenReturn(List.of(offer));
        ReentrantLock simulatedDatabaseRowLock = new ReentrantLock(true);
        when(listings.findByIdForUpdate(40L)).thenAnswer(invocation -> {
            simulatedDatabaseRowLock.lockInterruptibly();
            return Optional.of(listing);
        });
        when(transactions.save(any(MarketplaceTransaction.class))).thenAnswer(invocation -> {
            simulatedDatabaseRowLock.unlock();
            return invocation.getArgument(0);
        });

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch start = new CountDownLatch(1);
        try {
            Future<Boolean> first = pool.submit(() -> attemptAcceptance(start, simulatedDatabaseRowLock));
            Future<Boolean> second = pool.submit(() -> attemptAcceptance(start, simulatedDatabaseRowLock));
            start.countDown();
            assertEquals(1, (first.get(5, TimeUnit.SECONDS) ? 1 : 0)
                    + (second.get(5, TimeUnit.SECONDS) ? 1 : 0));
            verify(transactions, times(1)).save(any(MarketplaceTransaction.class));
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void listingLockUsesPessimisticWriteMode() throws Exception {
        Lock lock = StudentListingRepository.class
                .getMethod("findByIdForUpdate", Long.class)
                .getAnnotation(Lock.class);
        assertNotNull(lock);
        assertEquals(LockModeType.PESSIMISTIC_WRITE, lock.value());
    }

    private boolean attemptAcceptance(CountDownLatch start, ReentrantLock rowLock) throws Exception {
        start.await();
        try {
            service.acceptOffer(90L, sellerAuth);
            return true;
        } catch (ResponseStatusException expected) {
            return false;
        } finally {
            if (rowLock.isHeldByCurrentThread()) rowLock.unlock();
        }
    }

    private MarketplaceOffer offer(Long id, User offerBuyer, MarketplaceOfferStatus status, String amount) {
        MarketplaceOffer offer = new MarketplaceOffer();
        offer.setId(id);
        offer.setListing(listing);
        offer.setBuyer(offerBuyer);
        offer.setCurrentAmount(new BigDecimal(amount));
        offer.setStatus(status);
        return offer;
    }

    private MarketplaceTransaction transaction(Long id) {
        MarketplaceOffer accepted = offer(id + 100, buyer, MarketplaceOfferStatus.ACCEPTED, "35.00");
        MarketplaceTransaction transaction = new MarketplaceTransaction(
                accepted, listing, buyer, seller, new BigDecimal("35.00"));
        ReflectionTestUtils.setField(transaction, "id", id);
        return transaction;
    }

    private MarketplaceOfferRequest amount(String amount) {
        MarketplaceOfferRequest request = new MarketplaceOfferRequest();
        request.setAmount(new BigDecimal(amount));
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

    private Authentication authentication(String email) {
        Authentication authentication = mock(Authentication.class);
        when(authentication.isAuthenticated()).thenReturn(true);
        when(authentication.getName()).thenReturn(email);
        return authentication;
    }
}

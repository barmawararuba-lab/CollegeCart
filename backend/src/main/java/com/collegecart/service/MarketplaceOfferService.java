package com.collegecart.service;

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
import com.collegecart.enums.ListingStatus;
import com.collegecart.enums.MarketplaceOfferAction;
import com.collegecart.enums.MarketplaceOfferStatus;
import com.collegecart.enums.MarketplaceTransactionStatus;
import com.collegecart.enums.Role;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.MarketplaceOfferHistoryRepository;
import com.collegecart.repository.MarketplaceOfferRepository;
import com.collegecart.repository.MarketplaceTransactionRepository;
import com.collegecart.repository.StudentListingRepository;
import com.collegecart.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MarketplaceOfferService {
    private static final List<MarketplaceOfferStatus> ACTIVE_OFFER_STATUSES = List.of(
            MarketplaceOfferStatus.PENDING_SELLER, MarketplaceOfferStatus.PENDING_BUYER);

    private final MarketplaceOfferRepository offerRepository;
    private final MarketplaceOfferHistoryRepository historyRepository;
    private final MarketplaceTransactionRepository transactionRepository;
    private final StudentListingRepository listingRepository;
    private final UserRepository userRepository;
    private final MarketplaceNotificationService notificationService;
    private final MarketplacePickupCodeService pickupCodes;

    public MarketplaceOfferService(MarketplaceOfferRepository offerRepository,
            MarketplaceOfferHistoryRepository historyRepository,
            MarketplaceTransactionRepository transactionRepository,
            StudentListingRepository listingRepository, UserRepository userRepository,
            MarketplaceNotificationService notificationService, MarketplacePickupCodeService pickupCodes) {
        this.offerRepository = offerRepository;
        this.historyRepository = historyRepository;
        this.transactionRepository = transactionRepository;
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.pickupCodes = pickupCodes;
    }

    @Transactional
    public MarketplaceOfferResponse submitOffer(Long listingId, MarketplaceOfferRequest request,
            Authentication authentication) {
        User buyer = currentStudent(authentication);
        StudentListing listing = lockedListing(listingId);
        requireAvailable(listing);
        if (listing.getSeller().getId().equals(buyer.getId())) {
            throw new AccessDeniedException("You cannot make an offer on your own listing");
        }
        if (transactionRepository.existsByListingId(listingId)) {
            throw conflict("This listing already has an accepted offer in progress");
        }
        BigDecimal amount = validateAmount(request, listing);
        if (offerRepository.existsByListingIdAndBuyerIdAndStatusIn(
                listingId, buyer.getId(), ACTIVE_OFFER_STATUSES)) {
            throw conflict("You already have an active offer on this listing");
        }

        MarketplaceOffer offer = new MarketplaceOffer();
        offer.setListing(listing);
        offer.setBuyer(buyer);
        offer.setCurrentAmount(amount);
        offer.setStatus(MarketplaceOfferStatus.PENDING_SELLER);
        offer = offerRepository.save(offer);
        record(offer, buyer, MarketplaceOfferAction.SUBMITTED, amount);
        notificationService.notify(listing.getSeller(), buyer, "OFFER_RECEIVED", "New offer received",
                buyer.getFullName() + " made an offer on " + listing.getTitle() + ".",
                "OFFER", offer.getId(), "marketplace-offer:" + offer.getId() + ":submitted");
        return new MarketplaceOfferResponse(offer);
    }

    @Transactional(readOnly = true)
    public List<MarketplaceOfferResponse> myOffers(Authentication authentication) {
        User buyer = currentStudent(authentication);
        return offerRepository.findByBuyerIdOrderByUpdatedAtDesc(buyer.getId()).stream()
                .map(MarketplaceOfferResponse::new).toList();
    }

    @Transactional(readOnly = true)
    public List<MarketplaceOfferResponse> receivedOffers(Authentication authentication) {
        User seller = currentStudent(authentication);
        return offerRepository.findByListingSellerIdOrderByUpdatedAtDesc(seller.getId()).stream()
                .map(MarketplaceOfferResponse::new).toList();
    }

    @Transactional
    public MarketplaceOfferResponse acceptOffer(Long offerId, Authentication authentication) {
        User seller = currentStudent(authentication);
        MarketplaceOffer offer = lockOfferListing(offerId);
        requireSeller(offer, seller);
        requireOfferStatus(offer, MarketplaceOfferStatus.PENDING_SELLER);
        requireCurrentPriceLimit(offer);
        requireNoExistingTransaction(offer);

        offer.setStatus(MarketplaceOfferStatus.ACCEPTED);
        record(offer, seller, MarketplaceOfferAction.ACCEPTED, offer.getCurrentAmount());
        notificationService.notify(offer.getBuyer(), seller, "OFFER_ACCEPTED", "Offer accepted",
                seller.getFullName() + " accepted your offer on " + offer.getListing().getTitle() + ".",
                "OFFER", offer.getId(), "marketplace-offer:" + offer.getId() + ":accepted");
        closeOtherOffers(offer);
        offerRepository.save(offer);

        MarketplaceTransaction transaction = new MarketplaceTransaction(
                offer, offer.getListing(), offer.getBuyer(), seller, offer.getCurrentAmount());
        issuePickupCode(transaction);
        transactionRepository.save(transaction);
        return new MarketplaceOfferResponse(offer);
    }

    @Transactional
    public MarketplaceOfferResponse rejectOffer(Long offerId, Authentication authentication) {
        User seller = currentStudent(authentication);
        MarketplaceOffer offer = lockOfferListing(offerId);
        requireSeller(offer, seller);
        requireOfferStatus(offer, MarketplaceOfferStatus.PENDING_SELLER);
        offer.setStatus(MarketplaceOfferStatus.REJECTED);
        record(offer, seller, MarketplaceOfferAction.REJECTED, offer.getCurrentAmount());
        notificationService.notify(offer.getBuyer(), seller, "OFFER_REJECTED", "Offer declined",
                seller.getFullName() + " declined your offer on " + offer.getListing().getTitle() + ".",
                "OFFER", offer.getId(), "marketplace-offer:" + offer.getId() + ":rejected");
        return new MarketplaceOfferResponse(offerRepository.save(offer));
    }

    @Transactional
    public MarketplaceOfferResponse counterOffer(Long offerId, MarketplaceOfferRequest request,
            Authentication authentication) {
        User seller = currentStudent(authentication);
        MarketplaceOffer offer = lockOfferListing(offerId);
        requireSeller(offer, seller);
        requireOfferStatus(offer, MarketplaceOfferStatus.PENDING_SELLER);
        requireNoExistingTransaction(offer);
        BigDecimal amount = validateAmount(request, offer.getListing());
        offer.setCurrentAmount(amount);
        offer.setStatus(MarketplaceOfferStatus.PENDING_BUYER);
        record(offer, seller, MarketplaceOfferAction.COUNTERED, amount);
        notificationService.notify(offer.getBuyer(), seller, "OFFER_COUNTERED", "Seller sent a counteroffer",
                seller.getFullName() + " sent a counteroffer on " + offer.getListing().getTitle() + ".",
                "OFFER", offer.getId(), "marketplace-offer:" + offer.getId() + ":countered");
        return new MarketplaceOfferResponse(offerRepository.save(offer));
    }

    @Transactional
    public MarketplaceOfferResponse acceptCounter(Long offerId, Authentication authentication) {
        User buyer = currentStudent(authentication);
        MarketplaceOffer offer = lockOfferListing(offerId);
        requireBuyer(offer, buyer);
        requireOfferStatus(offer, MarketplaceOfferStatus.PENDING_BUYER);
        requireAvailable(offer.getListing());
        requireCurrentPriceLimit(offer);
        requireNoExistingTransaction(offer);

        offer.setStatus(MarketplaceOfferStatus.ACCEPTED);
        record(offer, buyer, MarketplaceOfferAction.COUNTER_ACCEPTED, offer.getCurrentAmount());
        closeOtherOffers(offer);
        offerRepository.save(offer);
        MarketplaceTransaction transaction = transactionRepository.save(new MarketplaceTransaction(
                offer, offer.getListing(), buyer, offer.getListing().getSeller(), offer.getCurrentAmount()));
        issuePickupCode(transaction);
        transactionRepository.save(transaction);
        notificationService.notify(offer.getListing().getSeller(), buyer, "COUNTER_ACCEPTED",
                "Buyer accepted your counteroffer", buyer.getFullName() + " accepted your counteroffer on "
                        + offer.getListing().getTitle() + ".",
                "TRANSACTION", transaction.getId(), "marketplace-offer:" + offer.getId() + ":counter-accepted");
        return new MarketplaceOfferResponse(offer);
    }

    @Transactional
    public MarketplaceOfferResponse rejectCounter(Long offerId, Authentication authentication) {
        User buyer = currentStudent(authentication);
        MarketplaceOffer offer = lockOfferListing(offerId);
        requireBuyer(offer, buyer);
        requireOfferStatus(offer, MarketplaceOfferStatus.PENDING_BUYER);
        offer.setStatus(MarketplaceOfferStatus.REJECTED);
        record(offer, buyer, MarketplaceOfferAction.COUNTER_REJECTED, offer.getCurrentAmount());
        notificationService.notify(offer.getListing().getSeller(), buyer, "COUNTER_REJECTED",
                "Buyer declined your counteroffer", buyer.getFullName() + " declined your counteroffer on "
                        + offer.getListing().getTitle() + ".",
                "OFFER", offer.getId(), "marketplace-offer:" + offer.getId() + ":counter-rejected");
        return new MarketplaceOfferResponse(offerRepository.save(offer));
    }

    @Transactional(readOnly = true)
    public List<MarketplaceTransactionResponse> myTransactions(Authentication authentication) {
        User student = currentStudent(authentication);
        return transactionRepository.findByBuyerIdOrSellerIdOrderByCreatedAtDesc(
                        student.getId(), student.getId()).stream()
                .map(MarketplaceTransactionResponse::new).toList();
    }

    @Transactional
    public MarketplaceTransactionResponse confirmCompletion(Long transactionId,
            Authentication authentication) {
        User student = currentStudent(authentication);
        MarketplaceTransaction transaction = transactionRepository.findByIdForUpdate(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Marketplace transaction not found"));
        if (!transaction.getBuyer().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only the buyer can confirm receipt");
        }
        LocalDateTime now = LocalDateTime.now();
        if (transaction.getBuyerConfirmedAt() != null) {
            throw conflict("You have already confirmed receipt");
        }
        if (transaction.getSellerConfirmedAt() == null) throw conflict("Seller handover must be verified first");
        transaction.setBuyerConfirmedAt(now);

        if (transaction.getBuyerConfirmedAt() != null && transaction.getSellerConfirmedAt() != null) {
            completeTransaction(transaction, now);
        }
        transaction = transactionRepository.save(transaction);
        return new MarketplaceTransactionResponse(transaction);
    }

    @Transactional
    public MarketplacePickupCodeResponse buyerPickupCode(Long transactionId, Authentication authentication) {
        User buyer = currentStudent(authentication);
        MarketplaceTransaction transaction = transactionRepository.findByIdForUpdate(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Marketplace transaction not found"));
        if (!transaction.getBuyer().getId().equals(buyer.getId())) throw new AccessDeniedException("Only the buyer can retrieve this pickup code");
        if (transaction.getStatus() != MarketplaceTransactionStatus.IN_PROGRESS) throw conflict("Transaction is not active");
        if (transaction.getPickupCodeHash() == null) issuePickupCode(transaction);
        if (transaction.getPickupCodeExpiresAt().isBefore(LocalDateTime.now())) throw conflict("Pickup code expired. Regenerate it to continue.");
        transactionRepository.save(transaction);
        return new MarketplacePickupCodeResponse(pickupCodes.decrypt(transaction.getPickupCodeEncrypted()), transaction.getPickupCodeExpiresAt());
    }

    @Transactional
    public MarketplacePickupCodeResponse regeneratePickupCode(Long transactionId, Authentication authentication) {
        User buyer = currentStudent(authentication);
        MarketplaceTransaction transaction = transactionRepository.findByIdForUpdate(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Marketplace transaction not found"));
        if (!transaction.getBuyer().getId().equals(buyer.getId())) throw new AccessDeniedException("Only the buyer can regenerate this pickup code");
        if (transaction.getStatus() != MarketplaceTransactionStatus.IN_PROGRESS || transaction.getSellerConfirmedAt() != null)
            throw conflict("Pickup code cannot be regenerated for this transaction");
        issuePickupCode(transaction);
        transactionRepository.save(transaction);
        return new MarketplacePickupCodeResponse(pickupCodes.decrypt(transaction.getPickupCodeEncrypted()), transaction.getPickupCodeExpiresAt());
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public MarketplaceTransactionResponse verifyPickupCode(Long transactionId, String code, Authentication authentication) {
        User seller = currentStudent(authentication);
        MarketplaceTransaction transaction = transactionRepository.findByIdForUpdate(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Marketplace transaction not found"));
        if (!transaction.getSeller().getId().equals(seller.getId())) throw new AccessDeniedException("Only the seller can verify pickup");
        if (transaction.getStatus() != MarketplaceTransactionStatus.IN_PROGRESS) throw conflict("Transaction is not active");
        if (transaction.getSellerConfirmedAt() != null) throw conflict("Pickup has already been verified");
        if (transaction.getPickupCodeHash() == null) throw conflict("Pickup code is not available");
        if (transaction.getPickupCodeAttempts() >= 5) throw conflict("Pickup verification is locked. Ask the buyer to regenerate the code.");
        if (transaction.getPickupCodeExpiresAt() == null || transaction.getPickupCodeExpiresAt().isBefore(LocalDateTime.now()))
            throw conflict("Pickup code has expired");
        if (!pickupCodes.matches(code, transaction.getPickupCodeHash())) {
            transaction.setPickupCodeAttempts(transaction.getPickupCodeAttempts() + 1);
            transactionRepository.save(transaction);
            throw conflict("Pickup code is invalid");
        }
        transaction.setSellerConfirmedAt(LocalDateTime.now());
        // Preserve legacy transactions where the buyer had already explicitly confirmed receipt.
        if (transaction.getBuyerConfirmedAt() != null) {
            completeTransaction(transaction, transaction.getSellerConfirmedAt());
        }
        transactionRepository.save(transaction);
        return new MarketplaceTransactionResponse(transaction);
    }

    private void completeTransaction(MarketplaceTransaction transaction, LocalDateTime completedAt) {
        StudentListing listing = listingRepository.findByIdForUpdate(transaction.getListing().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw conflict("Listing is no longer available to complete this transaction");
        }
        transaction.setStatus(MarketplaceTransactionStatus.COMPLETED);
        transaction.setCompletedAt(completedAt);
        listing.setStatus(ListingStatus.SOLD);
        listing.setSoldAt(completedAt);
        listingRepository.save(listing);
    }

    private void issuePickupCode(MarketplaceTransaction transaction) {
        String previousHash = transaction.getPickupCodeHash();
        String code;
        String hash;
        do {
            code = pickupCodes.generate();
            hash = pickupCodes.hash(code);
        } while (hash.equals(previousHash));
        transaction.setPickupCodeHash(hash);
        transaction.setPickupCodeEncrypted(pickupCodes.encrypt(code));
        transaction.setPickupCodeExpiresAt(LocalDateTime.now().plusHours(24));
        transaction.setPickupCodeAttempts(0);
    }

    @Transactional
    public MarketplaceTransactionResponse updateMeetingDetails(Long transactionId,
            MarketplaceMeetingDetailsRequest request, Authentication authentication) {
        User student = currentStudent(authentication);
        MarketplaceTransaction transaction = transactionRepository.findByIdForUpdate(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Marketplace transaction not found"));
        if (!transaction.getBuyer().getId().equals(student.getId())
                && !transaction.getSeller().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only this transaction's buyer or seller can update meeting details");
        }
        if (transaction.getStatus() != MarketplaceTransactionStatus.IN_PROGRESS) {
            throw conflict("Meeting details can only be changed while the transaction is active");
        }
        if (request == null || request.getMeetingLocation() == null
                || request.getMeetingLocation().isBlank()) {
            throw new IllegalArgumentException("Meeting location is required");
        }
        String location = request.getMeetingLocation().strip();
        if (location.length() > 250) {
            throw new IllegalArgumentException("Meeting location cannot exceed 250 characters");
        }
        transaction.setMeetingLocation(location);
        transaction.setMeetingAt(request == null ? null : request.getMeetingAt());
        return new MarketplaceTransactionResponse(transactionRepository.save(transaction));
    }

    private User currentStudent(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new AccessDeniedException("Authentication is required");
        }
        User user = userRepository.findByEmail(authentication.getName().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.isActive() || user.getRole() != Role.STUDENT) {
            throw new AccessDeniedException("Only active students can use Marketplace offers");
        }
        return user;
    }

    private StudentListing lockedListing(Long listingId) {
        StudentListing listing = listingRepository.findByIdForUpdate(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        return listing;
    }

    private MarketplaceOffer lockOfferListing(Long offerId) {
        MarketplaceOffer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found"));
        StudentListing listing = lockedListing(offer.getListing().getId());
        offer.setListing(listing);
        return offer;
    }

    private BigDecimal validateAmount(MarketplaceOfferRequest request, StudentListing listing) {
        if (request == null || request.getAmount() == null
                || request.getAmount().signum() <= 0
                || request.getAmount().scale() > 2
                || request.getAmount().precision() - request.getAmount().scale() > 6) {
            throw new IllegalArgumentException("Offer must be positive and support two decimal places");
        }
        if (request.getAmount().compareTo(listing.getAskingPrice()) > 0) {
            throw new IllegalArgumentException("Offer cannot exceed the listing price");
        }
        return request.getAmount().setScale(2);
    }

    private void requireAvailable(StudentListing listing) {
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw conflict("Offers are only allowed on available listings");
        }
    }

    private void requireSeller(MarketplaceOffer offer, User seller) {
        if (!offer.getListing().getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException("Only the listing seller can modify this offer");
        }
    }

    private void requireBuyer(MarketplaceOffer offer, User buyer) {
        if (!offer.getBuyer().getId().equals(buyer.getId())) {
            throw new AccessDeniedException("Only the offer's buyer can respond to the counteroffer");
        }
    }

    private void requireOfferStatus(MarketplaceOffer offer, MarketplaceOfferStatus expected) {
        if (offer.getStatus() != expected) {
            throw conflict("Offer is not in the required state: " + expected);
        }
    }

    private void requireNoExistingTransaction(MarketplaceOffer offer) {
        if (transactionRepository.existsByListingId(offer.getListing().getId())) {
            throw conflict("This listing already has a transaction");
        }
    }

    private void requireCurrentPriceLimit(MarketplaceOffer offer) {
        if (offer.getCurrentAmount().compareTo(offer.getListing().getAskingPrice()) > 0) {
            throw conflict("Offer exceeds the listing's current asking price");
        }
    }

    private void closeOtherOffers(MarketplaceOffer accepted) {
        List<MarketplaceOffer> active = offerRepository.findByListingIdAndStatusIn(
                accepted.getListing().getId(), ACTIVE_OFFER_STATUSES);
        for (MarketplaceOffer other : active) {
            if (!other.getId().equals(accepted.getId())) {
                other.setStatus(MarketplaceOfferStatus.REJECTED);
                record(other, accepted.getListing().getSeller(),
                        MarketplaceOfferAction.OTHER_OFFERS_CLOSED, other.getCurrentAmount());
                offerRepository.save(other);
            }
        }
    }

    private void record(MarketplaceOffer offer, User actor, MarketplaceOfferAction action, BigDecimal amount) {
        MarketplaceOfferHistory entry = new MarketplaceOfferHistory(offer, actor, action, amount);
        offer.getHistory().add(entry);
        historyRepository.save(entry);
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}

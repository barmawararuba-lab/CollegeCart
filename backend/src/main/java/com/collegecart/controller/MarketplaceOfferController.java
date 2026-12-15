package com.collegecart.controller;

import com.collegecart.dto.MarketplaceOfferRequest;
import com.collegecart.dto.MarketplaceMeetingDetailsRequest;
import com.collegecart.dto.MarketplaceOfferResponse;
import com.collegecart.dto.MarketplaceTransactionResponse;
import com.collegecart.dto.MarketplacePickupCodeResponse;
import com.collegecart.dto.MarketplacePickupCodeRequest;
import com.collegecart.service.MarketplaceOfferService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@PreAuthorize("hasRole('STUDENT')")
@RequestMapping("/api/student/marketplace")
public class MarketplaceOfferController {
    private final MarketplaceOfferService service;

    public MarketplaceOfferController(MarketplaceOfferService service) { this.service = service; }

    @PostMapping("/listings/{listingId}/offers")
    public ResponseEntity<MarketplaceOfferResponse> submitOffer(@PathVariable Long listingId,
            @Valid @RequestBody MarketplaceOfferRequest request, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.submitOffer(listingId, request, authentication));
    }

    @GetMapping("/offers")
    public List<MarketplaceOfferResponse> myOffers(Authentication authentication) {
        return service.myOffers(authentication);
    }

    @GetMapping("/received-offers")
    public List<MarketplaceOfferResponse> receivedOffers(Authentication authentication) {
        return service.receivedOffers(authentication);
    }

    @PatchMapping("/offers/{offerId}/accept")
    public MarketplaceOfferResponse acceptOffer(@PathVariable Long offerId, Authentication authentication) {
        return service.acceptOffer(offerId, authentication);
    }

    @PatchMapping("/offers/{offerId}/reject")
    public MarketplaceOfferResponse rejectOffer(@PathVariable Long offerId, Authentication authentication) {
        return service.rejectOffer(offerId, authentication);
    }

    @PatchMapping("/offers/{offerId}/counter")
    public MarketplaceOfferResponse counterOffer(@PathVariable Long offerId,
            @Valid @RequestBody MarketplaceOfferRequest request, Authentication authentication) {
        return service.counterOffer(offerId, request, authentication);
    }

    @PatchMapping("/offers/{offerId}/counter/accept")
    public MarketplaceOfferResponse acceptCounter(@PathVariable Long offerId, Authentication authentication) {
        return service.acceptCounter(offerId, authentication);
    }

    @PatchMapping("/offers/{offerId}/counter/reject")
    public MarketplaceOfferResponse rejectCounter(@PathVariable Long offerId, Authentication authentication) {
        return service.rejectCounter(offerId, authentication);
    }

    @GetMapping("/transactions")
    public List<MarketplaceTransactionResponse> myTransactions(Authentication authentication) {
        return service.myTransactions(authentication);
    }

    @PatchMapping("/transactions/{transactionId}/confirm-completion")
    public MarketplaceTransactionResponse confirmCompletion(@PathVariable Long transactionId,
            Authentication authentication) {
        return service.confirmCompletion(transactionId, authentication);
    }

    @GetMapping("/transactions/{transactionId}/pickup-code")
    public MarketplacePickupCodeResponse pickupCode(@PathVariable Long transactionId, Authentication authentication) {
        return service.buyerPickupCode(transactionId, authentication);
    }

    @PostMapping("/transactions/{transactionId}/pickup-code/regenerate")
    public MarketplacePickupCodeResponse regeneratePickupCode(@PathVariable Long transactionId, Authentication authentication) {
        return service.regeneratePickupCode(transactionId, authentication);
    }

    @PostMapping("/transactions/{transactionId}/verify-pickup")
    public MarketplaceTransactionResponse verifyPickup(@PathVariable Long transactionId,
            @Valid @RequestBody MarketplacePickupCodeRequest request, Authentication authentication) {
        return service.verifyPickupCode(transactionId, request.code(), authentication);
    }

    @PatchMapping("/transactions/{transactionId}/meeting")
    public MarketplaceTransactionResponse updateMeetingDetails(@PathVariable Long transactionId,
            @Valid @RequestBody MarketplaceMeetingDetailsRequest request, Authentication authentication) {
        return service.updateMeetingDetails(transactionId, request, authentication);
    }
}

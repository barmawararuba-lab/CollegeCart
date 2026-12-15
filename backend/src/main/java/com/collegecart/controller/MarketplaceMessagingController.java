package com.collegecart.controller;

import com.collegecart.dto.MarketplaceConversationResponse;
import com.collegecart.dto.MarketplaceMessageRequest;
import com.collegecart.dto.MarketplaceMessageResponse;
import com.collegecart.service.MarketplaceMessagingService;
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
@RequestMapping("/api/student/marketplace/conversations")
public class MarketplaceMessagingController {
    private final MarketplaceMessagingService service;

    public MarketplaceMessagingController(MarketplaceMessagingService service) { this.service = service; }

    @GetMapping
    public List<MarketplaceConversationResponse> myConversations(Authentication authentication) {
        return service.myConversations(authentication);
    }

    @PostMapping("/listings/{listingId}")
    public MarketplaceConversationResponse openForListing(@PathVariable Long listingId,
            Authentication authentication) {
        return service.openForListing(listingId, authentication);
    }

    @PostMapping("/transactions/{transactionId}")
    public MarketplaceConversationResponse openForTransaction(@PathVariable Long transactionId,
            Authentication authentication) {
        return service.openForTransaction(transactionId, authentication);
    }

    @GetMapping("/{conversationId}/messages")
    public List<MarketplaceMessageResponse> messages(@PathVariable Long conversationId,
            Authentication authentication) {
        return service.messages(conversationId, authentication);
    }

    @PatchMapping("/{conversationId}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long conversationId, Authentication authentication) {
        service.markRead(conversationId, authentication);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{conversationId}/messages")
    public ResponseEntity<MarketplaceMessageResponse> send(@PathVariable Long conversationId,
            @Valid @RequestBody MarketplaceMessageRequest request, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.send(conversationId, request, authentication));
    }
}

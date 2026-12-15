package com.collegecart.service;

import com.collegecart.dto.MarketplaceConversationResponse;
import com.collegecart.dto.MarketplaceMessageRequest;
import com.collegecart.dto.MarketplaceMessageResponse;
import com.collegecart.entity.MarketplaceConversation;
import com.collegecart.entity.MarketplaceMessage;
import com.collegecart.entity.MarketplaceTransaction;
import com.collegecart.entity.StudentListing;
import com.collegecart.entity.User;
import com.collegecart.enums.ListingStatus;
import com.collegecart.enums.MarketplaceTransactionStatus;
import com.collegecart.enums.Role;
import com.collegecart.exception.ResourceNotFoundException;
import com.collegecart.repository.MarketplaceConversationRepository;
import com.collegecart.repository.MarketplaceMessageRepository;
import com.collegecart.repository.MarketplaceTransactionRepository;
import com.collegecart.repository.StudentListingRepository;
import com.collegecart.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MarketplaceMessagingService {
    private static final int MAX_MESSAGE_LENGTH = 2000;

    private final MarketplaceConversationRepository conversationRepository;
    private final MarketplaceMessageRepository messageRepository;
    private final MarketplaceTransactionRepository transactionRepository;
    private final StudentListingRepository listingRepository;
    private final UserRepository userRepository;
    private final MarketplaceNotificationService notificationService;

    public MarketplaceMessagingService(MarketplaceConversationRepository conversationRepository,
            MarketplaceMessageRepository messageRepository,
            MarketplaceTransactionRepository transactionRepository,
            StudentListingRepository listingRepository, UserRepository userRepository,
            MarketplaceNotificationService notificationService) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.transactionRepository = transactionRepository;
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public MarketplaceConversationResponse openForListing(Long listingId, Authentication authentication) {
        User buyer = currentStudent(authentication);
        StudentListing listing = listingRepository.findByIdForUpdate(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw conflict("A new conversation can only be started for an available listing");
        }
        if (listing.getSeller().getId().equals(buyer.getId())) {
            throw new AccessDeniedException("You cannot contact yourself as the listing seller");
        }
        MarketplaceConversation conversation = getOrCreate(buyer, listing.getSeller(), listing, null);
        return response(conversation, buyer.getId());
    }

    @Transactional
    public MarketplaceConversationResponse openForTransaction(Long transactionId, Authentication authentication) {
        User student = currentStudent(authentication);
        MarketplaceTransaction transaction = transactionRepository.findByIdForUpdate(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Marketplace transaction not found"));
        requireParticipant(transaction, student);
        if (transaction.getStatus() != MarketplaceTransactionStatus.IN_PROGRESS) {
            throw conflict("Transaction conversations are available while the transaction is active");
        }
        StudentListing listing = listingRepository.findByIdForUpdate(transaction.getListing().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));
        MarketplaceConversation conversation = getOrCreate(
                transaction.getBuyer(), transaction.getSeller(), listing, transaction);
        return response(conversation, student.getId());
    }

    @Transactional(readOnly = true)
    public List<MarketplaceConversationResponse> myConversations(Authentication authentication) {
        User student = currentStudent(authentication);
        return conversationRepository.findByBuyerIdOrSellerIdOrderByUpdatedAtDesc(
                        student.getId(), student.getId()).stream()
                .map(conversation -> response(conversation, student.getId())).toList();
    }

    @Transactional(readOnly = true)
    public List<MarketplaceMessageResponse> messages(Long conversationId, Authentication authentication) {
        User student = currentStudent(authentication);
        MarketplaceConversation conversation = participantConversation(conversationId, student);
        return messageRepository.findByConversationIdOrderByCreatedAtAscIdAsc(conversation.getId()).stream()
                .map(message -> new MarketplaceMessageResponse(message, student.getId())).toList();
    }

    @Transactional
    public void markRead(Long conversationId, Authentication authentication) {
        User student = currentStudent(authentication);
        MarketplaceConversation conversation = participantConversation(conversationId, student);
        messageRepository.markConversationMessagesRead(conversation.getId(), student.getId(), LocalDateTime.now());
    }

    @Transactional
    public MarketplaceMessageResponse send(Long conversationId, MarketplaceMessageRequest request,
            Authentication authentication) {
        User sender = currentStudent(authentication);
        MarketplaceConversation conversation = participantConversation(conversationId, sender);
        if (request == null || request.getText() == null || request.getText().isBlank()) {
            throw new IllegalArgumentException("Message cannot be empty");
        }
        String text = request.getText().strip();
        if (text.length() > MAX_MESSAGE_LENGTH) {
            throw new IllegalArgumentException("Message cannot exceed 2000 characters");
        }
        MarketplaceMessage saved = messageRepository.save(new MarketplaceMessage(conversation, sender, text));
        conversation.touch();
        conversationRepository.save(conversation);
        User recipient = conversation.getBuyer().getId().equals(sender.getId())
                ? conversation.getSeller() : conversation.getBuyer();
        notificationService.notify(recipient, sender, "MESSAGE_RECEIVED", "New Marketplace message",
                sender.getFullName() + " sent you a message about " + conversation.getListing().getTitle() + ".",
                "CONVERSATION", conversation.getId(), "marketplace-message:" + saved.getId());
        return new MarketplaceMessageResponse(saved, sender.getId());
    }

    private MarketplaceConversation getOrCreate(User buyer, User seller, StudentListing listing,
            MarketplaceTransaction transaction) {
        Optional<MarketplaceConversation> existing = conversationRepository
                .findByBuyerIdAndSellerIdAndListingId(buyer.getId(), seller.getId(), listing.getId());
        if (existing.isPresent()) {
            MarketplaceConversation conversation = existing.get();
            if (transaction != null) {
                if (conversation.getTransaction() != null
                        && !conversation.getTransaction().getId().equals(transaction.getId())) {
                    throw conflict("This conversation is already linked to another transaction");
                }
                if (conversation.getTransaction() == null) {
                    conversation.setTransaction(transaction);
                    conversationRepository.save(conversation);
                }
            }
            return conversation;
        }
        return conversationRepository.save(new MarketplaceConversation(buyer, seller, listing, transaction));
    }

    private MarketplaceConversationResponse response(MarketplaceConversation conversation, Long studentId) {
        MarketplaceMessage latest = messageRepository
                .findTopByConversationIdOrderByCreatedAtDescIdDesc(conversation.getId()).orElse(null);
        long unread = messageRepository.countByConversationIdAndSenderIdNotAndReadAtIsNull(
                conversation.getId(), studentId);
        return new MarketplaceConversationResponse(conversation, latest, unread, studentId);
    }

    private MarketplaceConversation participantConversation(Long id, User student) {
        MarketplaceConversation conversation = conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        if (!conversation.getBuyer().getId().equals(student.getId())
                && !conversation.getSeller().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only conversation participants can access messages");
        }
        return conversation;
    }

    private void requireParticipant(MarketplaceTransaction transaction, User student) {
        if (!transaction.getBuyer().getId().equals(student.getId())
                && !transaction.getSeller().getId().equals(student.getId())) {
            throw new AccessDeniedException("Only transaction participants can contact each other");
        }
    }

    private User currentStudent(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new AccessDeniedException("Authentication is required");
        }
        User user = userRepository.findByEmail(authentication.getName().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.isActive() || user.getRole() != Role.STUDENT) {
            throw new AccessDeniedException("Only active students can use Marketplace messaging");
        }
        return user;
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}

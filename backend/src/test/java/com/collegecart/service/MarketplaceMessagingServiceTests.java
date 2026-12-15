package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.collegecart.dto.MarketplaceMessageRequest;
import com.collegecart.entity.MarketplaceConversation;
import com.collegecart.entity.MarketplaceMessage;
import com.collegecart.entity.MarketplaceOffer;
import com.collegecart.entity.MarketplaceTransaction;
import com.collegecart.entity.StudentListing;
import com.collegecart.entity.User;
import com.collegecart.enums.ListingCondition;
import com.collegecart.enums.ListingStatus;
import com.collegecart.enums.MarketplaceOfferStatus;
import com.collegecart.enums.Role;
import com.collegecart.repository.MarketplaceConversationRepository;
import com.collegecart.repository.MarketplaceMessageRepository;
import com.collegecart.repository.MarketplaceTransactionRepository;
import com.collegecart.repository.StudentListingRepository;
import com.collegecart.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

class MarketplaceMessagingServiceTests {
    private MarketplaceConversationRepository conversations;
    private MarketplaceMessageRepository messages;
    private MarketplaceTransactionRepository transactions;
    private StudentListingRepository listings;
    private UserRepository users;
    private MarketplaceNotificationService notifications;
    private MarketplaceMessagingService service;
    private User buyer;
    private User seller;
    private StudentListing listing;
    private MarketplaceTransaction transaction;
    private MarketplaceConversation conversation;
    private Authentication buyerAuth;
    private Authentication sellerAuth;

    @BeforeEach
    void setUp() {
        conversations = mock(MarketplaceConversationRepository.class);
        messages = mock(MarketplaceMessageRepository.class);
        transactions = mock(MarketplaceTransactionRepository.class);
        listings = mock(StudentListingRepository.class);
        users = mock(UserRepository.class);
        notifications = mock(MarketplaceNotificationService.class);
        service = new MarketplaceMessagingService(conversations, messages, transactions, listings, users, notifications);
        buyer = student(2L, "buyer@example.edu");
        seller = student(1L, "seller@example.edu");
        listing = new StudentListing();
        listing.setId(40L);
        listing.setTitle("Textbook");
        listing.setSeller(seller);
        listing.setAskingPrice(new BigDecimal("50.00"));
        listing.setCondition(ListingCondition.GOOD);
        listing.setStatus(ListingStatus.AVAILABLE);
        MarketplaceOffer offer = new MarketplaceOffer();
        offer.setId(90L);
        offer.setListing(listing);
        offer.setBuyer(buyer);
        offer.setCurrentAmount(new BigDecimal("35.00"));
        offer.setStatus(MarketplaceOfferStatus.ACCEPTED);
        transaction = new MarketplaceTransaction(offer, listing, buyer, seller, new BigDecimal("35.00"));
        ReflectionTestUtils.setField(transaction, "id", 77L);
        conversation = new MarketplaceConversation(buyer, seller, listing, null);
        ReflectionTestUtils.setField(conversation, "id", 88L);
        buyerAuth = auth("buyer@example.edu");
        sellerAuth = auth("seller@example.edu");
        when(users.findByEmail("buyer@example.edu")).thenReturn(Optional.of(buyer));
        when(users.findByEmail("seller@example.edu")).thenReturn(Optional.of(seller));
        when(listings.findByIdForUpdate(40L)).thenReturn(Optional.of(listing));
        when(conversations.save(any(MarketplaceConversation.class))).thenAnswer(call -> {
            MarketplaceConversation saved = call.getArgument(0);
            if (saved.getId() == null) ReflectionTestUtils.setField(saved, "id", 88L);
            return saved;
        });
        when(messages.save(any(MarketplaceMessage.class))).thenAnswer(call -> call.getArgument(0));
        when(messages.findTopByConversationIdOrderByCreatedAtDescIdDesc(88L)).thenReturn(Optional.empty());
        when(messages.countByConversationIdAndSenderIdNotAndReadAtIsNull(88L, 2L)).thenReturn(0L);
        when(messages.countByConversationIdAndSenderIdNotAndReadAtIsNull(88L, 1L)).thenReturn(1L);
        when(conversations.findByBuyerIdAndSellerIdAndListingId(2L, 1L, 40L)).thenReturn(Optional.empty());
        when(conversations.findByBuyerIdOrSellerIdOrderByUpdatedAtDesc(2L, 2L)).thenReturn(List.of(conversation));
        when(conversations.findByBuyerIdOrSellerIdOrderByUpdatedAtDesc(1L, 1L)).thenReturn(List.of(conversation));
        when(conversations.findById(88L)).thenReturn(Optional.of(conversation));
    }

    @Test
    void buyerCreatesConversationForListingAndRepeatedOpenReusesIt() {
        when(conversations.findByBuyerIdAndSellerIdAndListingId(2L, 1L, 40L))
                .thenReturn(Optional.empty(), Optional.of(conversation));
        var created = service.openForListing(40L, buyerAuth);
        var reused = service.openForListing(40L, buyerAuth);
        assertEquals(88L, created.id());
        assertEquals(created.id(), reused.id());
        assertEquals("Textbook", reused.listingTitle());
        verify(conversations, times(1)).save(any(MarketplaceConversation.class));
    }

    @Test
    void sellerCannotStartConversationOnOwnListingOrMessageSelf() {
        when(listings.findByIdForUpdate(40L)).thenReturn(Optional.of(listing));
        assertThrows(AccessDeniedException.class, () -> service.openForListing(40L, sellerAuth));
        verify(conversations, never()).save(any());
    }

    @Test
    void transactionConversationIsAvailableToItsParticipantsOnlyWhileActive() {
        when(transactions.findByIdForUpdate(77L)).thenReturn(Optional.of(transaction));
        when(conversations.findByBuyerIdAndSellerIdAndListingId(2L, 1L, 40L)).thenReturn(Optional.of(conversation));
        assertEquals(88L, service.openForTransaction(77L, buyerAuth).id());
        assertEquals(88L, service.openForTransaction(77L, sellerAuth).id());
        assertEquals(com.collegecart.enums.MarketplaceTransactionStatus.IN_PROGRESS, transaction.getStatus());
        User outsider = student(3L, "outsider@example.edu");
        when(users.findByEmail("outsider@example.edu")).thenReturn(Optional.of(outsider));
        assertThrows(AccessDeniedException.class,
                () -> service.openForTransaction(77L, auth("outsider@example.edu")));
        ReflectionTestUtils.setField(transaction, "status", com.collegecart.enums.MarketplaceTransactionStatus.COMPLETED);
        assertThrows(ResponseStatusException.class, () -> service.openForTransaction(77L, buyerAuth));
    }

    @Test
    void participantCanReadAndReplyAndSenderIsTakenFromAuthentication() {
        MarketplaceMessageRequest request = new MarketplaceMessageRequest();
        request.setText("  I have arrived at the library.  ");
        var sent = service.send(88L, request, buyerAuth);
        assertEquals(2L, sent.senderId());
        assertTrue(sent.ownMessage());
        assertEquals("I have arrived at the library.", sent.text());
        verify(conversations).save(conversation);
        verify(notifications).notify(eq(seller), eq(buyer), eq("MESSAGE_RECEIVED"), any(), any(),
                eq("CONVERSATION"), eq(88L), contains("marketplace-message:"));
        when(messages.findByConversationIdOrderByCreatedAtAscIdAsc(88L)).thenReturn(List.of());
        assertTrue(service.messages(88L, sellerAuth).isEmpty());
        service.markRead(88L, sellerAuth);
        verify(messages).markConversationMessagesRead(eq(88L), eq(1L), any());

        MarketplaceMessageRequest reply = new MarketplaceMessageRequest();
        reply.setText("I am waiting by the library entrance.");
        var sellerReply = service.send(88L, reply, sellerAuth);
        assertEquals(1L, sellerReply.senderId());
        verify(notifications).notify(eq(buyer), eq(seller), eq("MESSAGE_RECEIVED"), any(), any(),
                eq("CONVERSATION"), eq(88L), contains("marketplace-message:"));
    }

    @Test
    void unrelatedStudentCannotReadOrSendAndEmptyOrTooLongMessagesAreRejected() {
        User outsider = student(3L, "outsider@example.edu");
        when(users.findByEmail("outsider@example.edu")).thenReturn(Optional.of(outsider));
        Authentication outsiderAuth = auth("outsider@example.edu");
        assertThrows(AccessDeniedException.class, () -> service.messages(88L, outsiderAuth));
        MarketplaceMessageRequest request = new MarketplaceMessageRequest();
        request.setText("No");
        assertThrows(AccessDeniedException.class, () -> service.send(88L, request, outsiderAuth));
        request.setText("  ");
        assertThrows(IllegalArgumentException.class, () -> service.send(88L, request, buyerAuth));
        request.setText("x".repeat(2001));
        assertThrows(IllegalArgumentException.class, () -> service.send(88L, request, buyerAuth));
        verify(messages, never()).save(any());
    }

    @Test
    void conversationSummaryShowsUnreadMessageCountForCurrentParticipant() {
        when(messages.countByConversationIdAndSenderIdNotAndReadAtIsNull(88L, 1L)).thenReturn(2L);
        assertEquals(2L, service.myConversations(sellerAuth).get(0).unreadCount());
        assertEquals(0L, service.myConversations(buyerAuth).get(0).unreadCount());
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

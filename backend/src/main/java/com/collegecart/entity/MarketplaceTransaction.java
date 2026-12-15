package com.collegecart.entity;

import com.collegecart.enums.MarketplaceTransactionStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "marketplace_transactions",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_marketplace_transaction_listing", columnNames = "listing_id"),
        @UniqueConstraint(name = "uk_marketplace_transaction_offer", columnNames = "offer_id")
    },
    indexes = @Index(name = "idx_marketplace_transactions_parties", columnList = "buyer_id, seller_id, status"))
public class MarketplaceTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "offer_id", nullable = false, unique = true)
    private MarketplaceOffer offer;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "listing_id", nullable = false, unique = true)
    private StudentListing listing;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "buyer_id", nullable = false)
    private User buyer;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "seller_id", nullable = false)
    private User seller;

    @NotNull
    @Column(nullable = false, precision = 8, scale = 2)
    private java.math.BigDecimal amount;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MarketplaceTransactionStatus status = MarketplaceTransactionStatus.IN_PROGRESS;

    @Column(name = "buyer_confirmed_at")
    private LocalDateTime buyerConfirmedAt;

    @Column(name = "seller_confirmed_at")
    private LocalDateTime sellerConfirmedAt;

    @Column(name = "pickup_code_hash", length = 64)
    private String pickupCodeHash;

    @Column(name = "pickup_code_encrypted", length = 256)
    private String pickupCodeEncrypted;

    @Column(name = "pickup_code_expires_at")
    private LocalDateTime pickupCodeExpiresAt;

    @Column(name = "pickup_code_attempts")
    private Integer pickupCodeAttempts;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Size(max = 250)
    @Column(name = "meeting_location", length = 250)
    private String meetingLocation;

    @Column(name = "meeting_at")
    private LocalDateTime meetingAt;

    @OneToOne(mappedBy = "transaction", fetch = FetchType.LAZY)
    private SellerReview sellerReview;

    protected MarketplaceTransaction() {}

    public MarketplaceTransaction(MarketplaceOffer offer, StudentListing listing, User buyer, User seller,
            java.math.BigDecimal amount) {
        this.offer = offer;
        this.listing = listing;
        this.buyer = buyer;
        this.seller = seller;
        this.amount = amount;
        this.status = MarketplaceTransactionStatus.IN_PROGRESS;
    }

    @PrePersist
    protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
    public Long getId() { return id; }
    public MarketplaceOffer getOffer() { return offer; }
    public StudentListing getListing() { return listing; }
    public User getBuyer() { return buyer; }
    public User getSeller() { return seller; }
    public java.math.BigDecimal getAmount() { return amount; }
    public MarketplaceTransactionStatus getStatus() { return status; }
    public void setStatus(MarketplaceTransactionStatus status) { this.status = status; }
    public LocalDateTime getBuyerConfirmedAt() { return buyerConfirmedAt; }
    public void setBuyerConfirmedAt(LocalDateTime buyerConfirmedAt) { this.buyerConfirmedAt = buyerConfirmedAt; }
    public LocalDateTime getSellerConfirmedAt() { return sellerConfirmedAt; }
    public void setSellerConfirmedAt(LocalDateTime sellerConfirmedAt) { this.sellerConfirmedAt = sellerConfirmedAt; }
    public String getPickupCodeHash() { return pickupCodeHash; }
    public void setPickupCodeHash(String pickupCodeHash) { this.pickupCodeHash = pickupCodeHash; }
    public String getPickupCodeEncrypted() { return pickupCodeEncrypted; }
    public void setPickupCodeEncrypted(String pickupCodeEncrypted) { this.pickupCodeEncrypted = pickupCodeEncrypted; }
    public LocalDateTime getPickupCodeExpiresAt() { return pickupCodeExpiresAt; }
    public void setPickupCodeExpiresAt(LocalDateTime pickupCodeExpiresAt) { this.pickupCodeExpiresAt = pickupCodeExpiresAt; }
    public int getPickupCodeAttempts() { return pickupCodeAttempts == null ? 0 : pickupCodeAttempts; }
    public void setPickupCodeAttempts(int pickupCodeAttempts) { this.pickupCodeAttempts = pickupCodeAttempts; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public String getMeetingLocation() { return meetingLocation; }
    public void setMeetingLocation(String meetingLocation) { this.meetingLocation = meetingLocation; }
    public LocalDateTime getMeetingAt() { return meetingAt; }
    public void setMeetingAt(LocalDateTime meetingAt) { this.meetingAt = meetingAt; }
    public SellerReview getSellerReview() { return sellerReview; }
    public void setSellerReview(SellerReview sellerReview) { this.sellerReview = sellerReview; }
}

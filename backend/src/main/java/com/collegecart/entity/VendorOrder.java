package com.collegecart.entity;

import com.collegecart.enums.OrderStatus;
import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "vendor_orders",
        indexes = {
            @Index(name = "idx_vendor_orders_checkout", columnList = "checkout_order_id"),
            @Index(name = "idx_vendor_orders_vendor_created", columnList = "vendor_profile_id, created_at"),
            @Index(name = "idx_vendor_orders_status", columnList = "status")
        }
)
public class VendorOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "A checkout order is required")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "checkout_order_id", nullable = false)
    private CheckoutOrder checkoutOrder;

    @NotNull(message = "A vendor is required")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vendor_profile_id", nullable = false)
    private VendorProfile vendorProfile;

    @Column(name = "vendor_order_number", unique = true, length = 50)
    private String orderNumber;

    @Column(name = "pickup_otp_ciphertext", length = 128)
    private String pickupOtpCiphertext;

    @Column(name = "pickup_otp_hmac", length = 64)
    private String pickupOtpHmac;

    @Column(name = "pickup_otp_expires_at")
    private LocalDateTime pickupOtpExpiresAt;

    @Column(name = "pickup_otp_attempts", nullable = false, columnDefinition = "integer not null default 0")
    private int pickupOtpAttempts;

    @Column(name = "pickup_otp_used_at")
    private LocalDateTime pickupOtpUsedAt;

    @NotNull(message = "Vendor order total is required")
    @DecimalMin(value = "0.00", message = "Vendor order total cannot be negative")
    @Digits(integer = 12, fraction = 2, message = "Vendor order total supports up to two decimal places")
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal total;

    @NotNull(message = "An order status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OrderStatus status = OrderStatus.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "vendorOrder", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @OneToMany(mappedBy = "vendorOrder", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderStatusHistory> statusHistory = new ArrayList<>();

    public VendorOrder() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CheckoutOrder getCheckoutOrder() {
        return checkoutOrder;
    }

    public void setCheckoutOrder(CheckoutOrder checkoutOrder) {
        this.checkoutOrder = checkoutOrder;
    }

    public VendorProfile getVendorProfile() {
        return vendorProfile;
    }

    public void setVendorProfile(VendorProfile vendorProfile) {
        this.vendorProfile = vendorProfile;
    }

    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }
    public String getPickupOtpCiphertext() { return pickupOtpCiphertext; }
    public void setPickupOtpCiphertext(String pickupOtpCiphertext) { this.pickupOtpCiphertext = pickupOtpCiphertext; }
    public String getPickupOtpHmac() { return pickupOtpHmac; }
    public void setPickupOtpHmac(String pickupOtpHmac) { this.pickupOtpHmac = pickupOtpHmac; }
    public LocalDateTime getPickupOtpExpiresAt() { return pickupOtpExpiresAt; }
    public void setPickupOtpExpiresAt(LocalDateTime pickupOtpExpiresAt) { this.pickupOtpExpiresAt = pickupOtpExpiresAt; }
    public int getPickupOtpAttempts() { return pickupOtpAttempts; }
    public void setPickupOtpAttempts(int pickupOtpAttempts) { this.pickupOtpAttempts = pickupOtpAttempts; }
    public LocalDateTime getPickupOtpUsedAt() { return pickupOtpUsedAt; }
    public void setPickupOtpUsedAt(LocalDateTime pickupOtpUsedAt) { this.pickupOtpUsedAt = pickupOtpUsedAt; }

    public BigDecimal getTotal() {
        return total;
    }

    public void setTotal(BigDecimal total) {
        this.total = total;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public List<OrderItem> getItems() {
        return items;
    }

    public void setItems(List<OrderItem> items) {
        this.items = items;
    }

    public List<OrderStatusHistory> getStatusHistory() {
        return statusHistory;
    }

    public void setStatusHistory(List<OrderStatusHistory> statusHistory) {
        this.statusHistory = statusHistory;
    }
}

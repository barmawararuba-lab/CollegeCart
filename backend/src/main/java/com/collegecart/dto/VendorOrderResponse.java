package com.collegecart.dto;

import com.collegecart.entity.VendorOrder;
import com.collegecart.enums.OrderStatus;
import com.collegecart.util.OfficialPickupLocation;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonInclude;

public class VendorOrderResponse {

    private Long id;
    private Long checkoutOrderId;
    private String orderNumber;
    private String pickupNote;
    private String studentName;
    private String studentEmail;
    private String studentPhone;
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String pickupOtp;
    private String vendorShopName;
    private String vendorShopAddress;
    private BigDecimal total;
    private OrderStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<OrderItemResponse> items;
    private List<OrderStatusHistoryResponse> statusHistory;

    public VendorOrderResponse(VendorOrder vendorOrder) {
        this(vendorOrder, null);
    }

    public VendorOrderResponse(VendorOrder vendorOrder, String pickupOtp) {
        this.id = vendorOrder.getId();
        this.checkoutOrderId = vendorOrder.getCheckoutOrder().getId();
        this.orderNumber = vendorOrder.getOrderNumber() == null
                ? vendorOrder.getCheckoutOrder().getOrderNumber() : vendorOrder.getOrderNumber();
        this.pickupNote = OfficialPickupLocation.ADDRESS;
        this.studentName = vendorOrder.getCheckoutOrder().getStudent().getFullName();
        this.studentEmail = vendorOrder.getCheckoutOrder().getStudent().getEmail();
        this.studentPhone = vendorOrder.getCheckoutOrder().getStudent().getPhoneNumber();
        this.pickupOtp = pickupOtp;
        this.vendorShopName = vendorOrder.getVendorProfile().getShopName();
        this.vendorShopAddress = vendorOrder.getVendorProfile().getShopAddress();
        this.total = vendorOrder.getTotal();
        this.status = vendorOrder.getStatus();
        this.createdAt = vendorOrder.getCreatedAt();
        this.updatedAt = vendorOrder.getUpdatedAt();
        this.items = vendorOrder.getItems().stream()
                .map(OrderItemResponse::new)
                .toList();
        this.statusHistory = vendorOrder.getStatusHistory().stream()
                .map(OrderStatusHistoryResponse::new)
                .toList();
    }

    public Long getId() {
        return id;
    }

    public Long getCheckoutOrderId() { return checkoutOrderId; }

    public String getOrderNumber() { return orderNumber; }
    public String getPickupNote() { return pickupNote; }
    public String getStudentName() { return studentName; }
    public String getStudentEmail() { return studentEmail; }
    public String getStudentPhone() { return studentPhone; }
    public String getPickupOtp() { return pickupOtp; }

    public String getVendorShopName() {
        return vendorShopName;
    }

    public String getVendorShopAddress() {
        return vendorShopAddress;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public List<OrderItemResponse> getItems() {
        return items;
    }

    public List<OrderStatusHistoryResponse> getStatusHistory() {
        return statusHistory;
    }
}

package com.collegecart.dto;

import java.math.BigDecimal;

public record CheckoutQuoteLine(
        Long cartItemId,
        Long productId,
        String productName,
        BigDecimal unitPrice,
        int quantity,
        BigDecimal subtotal,
        Integer availableStock,
        boolean available,
        String availabilityMessage) {}

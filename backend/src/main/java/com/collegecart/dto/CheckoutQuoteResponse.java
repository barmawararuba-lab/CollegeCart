package com.collegecart.dto;

import java.math.BigDecimal;
import java.util.List;

public record CheckoutQuoteResponse(
        String quoteToken,
        List<CheckoutQuoteLine> items,
        BigDecimal subtotal,
        BigDecimal total,
        boolean available) {}

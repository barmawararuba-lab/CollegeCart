package com.collegecart.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class MarketplaceOfferRequest {
    @NotNull(message = "An offer amount is required")
    @DecimalMin(value = "0.01", message = "Offer amount must be positive")
    @Digits(integer = 6, fraction = 2, message = "Offer amount supports up to two decimal places")
    private BigDecimal amount;

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
}

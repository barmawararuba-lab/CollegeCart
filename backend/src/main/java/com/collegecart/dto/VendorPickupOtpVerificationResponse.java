package com.collegecart.dto;

public record VendorPickupOtpVerificationResponse(
        boolean verified,
        String message,
        int attemptsRemaining) {}

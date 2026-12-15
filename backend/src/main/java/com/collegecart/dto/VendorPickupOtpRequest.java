package com.collegecart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VendorPickupOtpRequest(
        @NotBlank(message = "Pickup OTP is required")
        @Pattern(regexp = "\\d{6}", message = "Pickup OTP must contain 6 digits")
        String otp) {}

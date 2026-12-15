package com.collegecart.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.NotNull;

public record MarketplacePickupCodeRequest(@NotNull @Pattern(regexp = "\\d{6}") String code) {}

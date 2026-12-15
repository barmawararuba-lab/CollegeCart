package com.collegecart.dto;

import java.time.LocalDateTime;

public record MarketplacePickupCodeResponse(String code, LocalDateTime expiresAt) {}

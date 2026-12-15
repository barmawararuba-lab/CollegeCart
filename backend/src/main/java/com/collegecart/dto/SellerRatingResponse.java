package com.collegecart.dto;

import java.math.BigDecimal;

public record SellerRatingResponse(Long sellerId, BigDecimal averageRating, long totalReviews) {}

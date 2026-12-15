package com.collegecart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class MarketplaceMessageRequest {
    @NotBlank(message = "Message cannot be empty")
    @Size(max = 2000, message = "Message cannot exceed 2000 characters")
    private String text;

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}

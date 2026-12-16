package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

class VendorApplicationDocumentServiceTests {
    private static MockMultipartFile png(String name) {
        return new MockMultipartFile(name, name + ".png", "image/png", new byte[] {(byte) 137, 80, 78, 71, 13, 10, 26, 10});
    }

    @Test void requiresAllThreeDocumentsWithShopPhotoAsAnImage() {
        assertDoesNotThrow(() -> VendorApplicationDocumentService.validateRequiredFiles(png("id"),
                new MockMultipartFile("proof", "proof.pdf", "application/pdf", "%PDF-1.7".getBytes()), png("shop")));
        assertThrows(IllegalArgumentException.class, () -> VendorApplicationDocumentService.validateRequiredFiles(null, png("proof"), png("shop")));
        assertThrows(IllegalArgumentException.class, () -> VendorApplicationDocumentService.validateRequiredFiles(png("id"), png("proof"),
                new MockMultipartFile("shop", "shop.pdf", "application/pdf", "%PDF-1.7".getBytes())));
    }
}

package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

class StudentListingImageStorageServiceTests {
    private static final int PRODUCT_LIMIT = 2 * 1024 * 1024;

    @TempDir Path tempDir;
    private StudentListingImageStorageService storage;

    @BeforeEach
    void setUp() {
        storage = new StudentListingImageStorageService(tempDir.resolve("uploads").toString());
    }

    @Test
    void acceptsValidProductImagesBelowAndExactlyAtTwoMegabytes() throws IOException {
        String smaller = storage.storeVendorProductImage(png("small.png", PRODUCT_LIMIT - 1));
        String exact = storage.storeVendorProductImage(png("exact.png", PRODUCT_LIMIT));

        assertTrue(smaller.endsWith(".png"));
        assertTrue(exact.endsWith(".png"));
        assertEquals(PRODUCT_LIMIT - 1, Files.size(tempDir.resolve("uploads").resolve(smaller)));
        assertEquals(PRODUCT_LIMIT, Files.size(tempDir.resolve("uploads").resolve(exact)));
    }

    @Test
    void rejectsProductImagesAboveLimitWithoutWritingAFile() throws IOException {
        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
                () -> storage.storeVendorProductImage(png("large.png", PRODUCT_LIMIT + 1)));
        assertTrue(error.getMessage().contains("2 MB"));
        assertFalse(Files.exists(tempDir.resolve("uploads")));
    }

    @Test
    void rejectsUnsupportedAndEmptyProductUploadsWithoutWritingAFile() throws IOException {
        MockMultipartFile unsupported = new MockMultipartFile(
                "file", "animation.gif", "image/gif", new byte[] { 'G', 'I', 'F', '8', '9', 'a' });
        assertThrows(IllegalArgumentException.class, () -> storage.storeVendorProductImage(unsupported));
        IllegalArgumentException missing = assertThrows(IllegalArgumentException.class,
                () -> storage.storeVendorProductImage(null));
        assertTrue(missing.getMessage().contains("Choose a product image"));
        IllegalArgumentException empty = assertThrows(IllegalArgumentException.class,
                () -> storage.storeVendorProductImage(
                        new MockMultipartFile("file", "empty.png", "image/png", new byte[0])));
        assertTrue(empty.getMessage().contains("Choose a product image"));
        assertFalse(Files.exists(tempDir.resolve("uploads")));
    }

    @Test
    void marketplaceListingUploadsKeepTheirExistingFiveMegabyteLimit() {
        MockMultipartFile listingImage = png("marketplace.png", PRODUCT_LIMIT + 1);
        assertTrue(storage.store(listingImage).endsWith(".png"));
    }

    private MockMultipartFile png(String name, int length) {
        byte[] data = new byte[length];
        data[0] = (byte) 0x89;
        data[1] = 'P';
        data[2] = 'N';
        data[3] = 'G';
        data[4] = 13;
        data[5] = 10;
        data[6] = 26;
        data[7] = 10;
        return new MockMultipartFile("file", name, "image/png", data);
    }
}

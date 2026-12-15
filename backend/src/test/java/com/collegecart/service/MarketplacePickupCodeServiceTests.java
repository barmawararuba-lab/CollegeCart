package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Base64;
import org.junit.jupiter.api.Test;

class MarketplacePickupCodeServiceTests {
    private final MarketplacePickupCodeService codes = new MarketplacePickupCodeService(
            Base64.getEncoder().encodeToString(new byte[32]));

    @Test
    void generatesSixDigitCodesAndAuthenticatesEncryptedPayload() {
        String code = codes.generate();
        String encrypted = codes.encrypt(code);
        assertTrue(code.matches("\\d{6}"));
        assertEquals(code, codes.decrypt(encrypted));
        assertNotEquals(encrypted, codes.encrypt(code));
        assertTrue(codes.matches(code, codes.hash(code)));
        assertFalse(codes.matches("000000", codes.hash(code)));
    }

    @Test
    void rejectsKeysThatAreNotThirtyTwoBytes() {
        assertThrows(IllegalStateException.class, () -> new MarketplacePickupCodeService("bad-key"));
    }
}

package com.collegecart.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class MarketplacePickupCodeService {
    private final byte[] key;
    private final SecureRandom random = new SecureRandom();

    public MarketplacePickupCodeService(@Value("${MARKETPLACE_PICKUP_CODE_ENCRYPTION_KEY:}") String encodedKey) {
        try {
            key = Base64.getDecoder().decode(encodedKey);
        } catch (IllegalArgumentException exception) {
            throw new IllegalStateException("MARKETPLACE_PICKUP_CODE_ENCRYPTION_KEY must be base64-encoded 32-byte key");
        }
        if (key.length != 32) {
            throw new IllegalStateException("MARKETPLACE_PICKUP_CODE_ENCRYPTION_KEY must be base64-encoded 32-byte key");
        }
    }

    public String generate() { return "%06d".formatted(random.nextInt(1_000_000)); }

    public String hash(String code) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return java.util.HexFormat.of().formatHex(mac.doFinal(code.getBytes(StandardCharsets.US_ASCII)));
        } catch (Exception exception) { throw new IllegalStateException("Unable to hash pickup code", exception); }
    }

    public boolean matches(String code, String expectedHash) {
        return expectedHash != null && MessageDigest.isEqual(hash(code).getBytes(StandardCharsets.US_ASCII),
                expectedHash.getBytes(StandardCharsets.US_ASCII));
    }

    public String encrypt(String code) {
        try {
            byte[] nonce = new byte[12];
            random.nextBytes(nonce);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
            byte[] encrypted = cipher.doFinal(code.getBytes(StandardCharsets.US_ASCII));
            byte[] packed = new byte[nonce.length + encrypted.length];
            System.arraycopy(nonce, 0, packed, 0, nonce.length);
            System.arraycopy(encrypted, 0, packed, nonce.length, encrypted.length);
            return Base64.getEncoder().encodeToString(packed);
        } catch (Exception exception) { throw new IllegalStateException("Unable to encrypt pickup code", exception); }
    }

    public String decrypt(String packedValue) {
        try {
            byte[] packed = Base64.getDecoder().decode(packedValue);
            byte[] nonce = java.util.Arrays.copyOfRange(packed, 0, 12);
            byte[] encrypted = java.util.Arrays.copyOfRange(packed, 12, packed.length);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
            return new String(cipher.doFinal(encrypted), StandardCharsets.US_ASCII);
        } catch (Exception exception) { throw new IllegalStateException("Unable to decrypt pickup code", exception); }
    }
}

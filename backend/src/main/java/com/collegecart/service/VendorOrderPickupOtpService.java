package com.collegecart.service;

import com.collegecart.entity.VendorOrder;
import com.collegecart.enums.OrderStatus;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class VendorOrderPickupOtpService {

    public static final int MAX_ATTEMPTS = 5;
    private static final int OTP_DIGITS = 6;
    private static final int NONCE_BYTES = 12;
    private static final int GCM_TAG_BITS = 128;
    private static final long EXPIRY_HOURS = 24;

    private final SecureRandom secureRandom = new SecureRandom();
    private final SecretKeySpec encryptionKey;
    private final SecretKeySpec hmacKey;

    public VendorOrderPickupOtpService(@Value("${jwt.secret}") String base64Secret) {
        byte[] masterKey = Base64.getDecoder().decode(base64Secret);
        this.encryptionKey = new SecretKeySpec(deriveKey(masterKey, "vendor-pickup-otp-encryption-v1"), "AES");
        this.hmacKey = new SecretKeySpec(deriveKey(masterKey, "vendor-pickup-otp-hmac-v1"), "HmacSHA256");
    }

    public void issue(VendorOrder order) {
        String otp = String.format(java.util.Locale.ROOT, "%0" + OTP_DIGITS + "d", secureRandom.nextInt(1_000_000));
        order.setPickupOtpCiphertext(encrypt(order, otp));
        order.setPickupOtpHmac(hmac(order, otp));
        order.setPickupOtpExpiresAt(LocalDateTime.now().plusHours(EXPIRY_HOURS));
        order.setPickupOtpAttempts(0);
        order.setPickupOtpUsedAt(null);
    }

    public String readForStudent(VendorOrder order) {
        if (!isActive(order)) return null;
        String otp = decrypt(order, order.getPickupOtpCiphertext());
        if (!otp.matches("\\d{" + OTP_DIGITS + "}")) {
            LocalDateTime originalExpiry = order.getPickupOtpExpiresAt();
            int failedAttempts = order.getPickupOtpAttempts();
            issue(order);
            order.setPickupOtpExpiresAt(originalExpiry);
            order.setPickupOtpAttempts(failedAttempts);
            otp = decrypt(order, order.getPickupOtpCiphertext());
        }
        return otp;
    }

    public boolean matches(VendorOrder order, String candidate) {
        if (candidate == null || order.getPickupOtpHmac() == null) return false;
        byte[] expected = hexToBytes(order.getPickupOtpHmac());
        byte[] actual = hexToBytes(hmac(order, candidate));
        return MessageDigest.isEqual(expected, actual);
    }

    public boolean isExpired(VendorOrder order) {
        return order.getPickupOtpExpiresAt() == null
                || !order.getPickupOtpExpiresAt().isAfter(LocalDateTime.now());
    }

    public boolean isActive(VendorOrder order) {
        return order.getStatus() == OrderStatus.READY_FOR_PICKUP
                && order.getPickupOtpUsedAt() == null
                && order.getPickupOtpAttempts() < MAX_ATTEMPTS
                && order.getPickupOtpCiphertext() != null
                && order.getPickupOtpHmac() != null
                && !isExpired(order);
    }

    public void clear(VendorOrder order) {
        order.setPickupOtpCiphertext(null);
        order.setPickupOtpHmac(null);
    }

    private String encrypt(VendorOrder order, String otp) {
        try {
            byte[] nonce = new byte[NONCE_BYTES];
            secureRandom.nextBytes(nonce);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, encryptionKey, new GCMParameterSpec(GCM_TAG_BITS, nonce));
            cipher.updateAAD(order.getId().toString().getBytes(StandardCharsets.UTF_8));
            byte[] ciphertext = cipher.doFinal(otp.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(ByteBuffer.allocate(nonce.length + ciphertext.length)
                    .put(nonce).put(ciphertext).array());
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("Could not protect vendor pickup OTP", exception);
        }
    }

    private String decrypt(VendorOrder order, String value) {
        try {
            byte[] packed = Base64.getDecoder().decode(value);
            ByteBuffer buffer = ByteBuffer.wrap(packed);
            byte[] nonce = new byte[NONCE_BYTES];
            buffer.get(nonce);
            byte[] ciphertext = new byte[buffer.remaining()];
            buffer.get(ciphertext);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, encryptionKey, new GCMParameterSpec(GCM_TAG_BITS, nonce));
            cipher.updateAAD(order.getId().toString().getBytes(StandardCharsets.UTF_8));
            return new String(cipher.doFinal(ciphertext), StandardCharsets.UTF_8);
        } catch (GeneralSecurityException | IllegalArgumentException exception) {
            throw new IllegalStateException("Could not read vendor pickup OTP", exception);
        }
    }

    private String hmac(VendorOrder order, String otp) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(hmacKey);
            byte[] value = (order.getId() + ":" + otp).getBytes(StandardCharsets.UTF_8);
            return java.util.HexFormat.of().formatHex(mac.doFinal(value));
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("Could not verify vendor pickup OTP", exception);
        }
    }

    private static byte[] deriveKey(byte[] master, String context) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(master, "HmacSHA256"));
            return mac.doFinal(context.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("Could not derive vendor pickup OTP key", exception);
        }
    }

    private static byte[] hexToBytes(String value) {
        return java.util.HexFormat.of().parseHex(value);
    }
}

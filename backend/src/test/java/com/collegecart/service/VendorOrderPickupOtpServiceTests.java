package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.collegecart.entity.VendorOrder;
import com.collegecart.enums.OrderStatus;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Base64;
import java.lang.reflect.Method;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class VendorOrderPickupOtpServiceTests {

    private VendorOrderPickupOtpService otpService;

    @BeforeEach
    void setUp() {
        String secret = Base64.getEncoder().encodeToString(
                "test-only-pickup-otp-secret-key-material".getBytes(StandardCharsets.UTF_8));
        otpService = new VendorOrderPickupOtpService(secret);
    }

    @Test
    void issuesCryptographicallyRandomEncryptedOtpAndVerifiesOnlyItsOrder() {
        VendorOrder first = readyOrder(101L);
        VendorOrder second = readyOrder(102L);
        otpService.issue(first);
        otpService.issue(second);

        String firstOtp = otpService.readForStudent(first);
        String secondOtp = otpService.readForStudent(second);
        assertNotNull(firstOtp);
        assertEquals(6, firstOtp.length());
        assertTrue(firstOtp.matches("\\d{6}"));
        assertNotEquals(firstOtp, secondOtp);
        assertNotEquals(firstOtp, first.getPickupOtpCiphertext());
        assertNotEquals(firstOtp, first.getPickupOtpHmac());
        assertTrue(otpService.matches(first, firstOtp));
        assertTrue(!otpService.matches(first, secondOtp));
    }

    @Test
    void retrievingLegacyEightDigitOtpReplacesItWithExactStoredSixDigitCodeAndPreservesLimits()
            throws ReflectiveOperationException {
        VendorOrder order = readyOrder(151L);
        LocalDateTime expiry = LocalDateTime.now().plusHours(3);
        order.setPickupOtpExpiresAt(expiry);
        order.setPickupOtpAttempts(2);
        setEncryptedOtp(order, "12345678");

        String studentOtp = otpService.readForStudent(order);

        assertTrue(studentOtp.matches("\\d{6}"));
        assertTrue(otpService.matches(order, studentOtp));
        assertTrue(!otpService.matches(order, "12345678"));
        assertEquals(2, order.getPickupOtpAttempts());
        assertEquals(expiry, order.getPickupOtpExpiresAt());
    }

    @Test
    void onlyUnexpiredReadyUnusedOrdersRevealOtp() {
        VendorOrder order = readyOrder(201L);
        otpService.issue(order);
        assertNotNull(otpService.readForStudent(order));

        order.setPickupOtpExpiresAt(LocalDateTime.now().minusSeconds(1));
        assertNull(otpService.readForStudent(order));
        assertTrue(otpService.isExpired(order));

        otpService.issue(order);
        order.setStatus(OrderStatus.COMPLETED);
        assertNull(otpService.readForStudent(order));
        order.setStatus(OrderStatus.READY_FOR_PICKUP);
        order.setPickupOtpUsedAt(LocalDateTime.now());
        assertNull(otpService.readForStudent(order));
    }

    private VendorOrder readyOrder(Long id) {
        VendorOrder order = new VendorOrder();
        order.setId(id);
        order.setStatus(OrderStatus.READY_FOR_PICKUP);
        return order;
    }

    private void setEncryptedOtp(VendorOrder order, String otp) throws ReflectiveOperationException {
        Method encrypt = VendorOrderPickupOtpService.class
                .getDeclaredMethod("encrypt", VendorOrder.class, String.class);
        Method hmac = VendorOrderPickupOtpService.class
                .getDeclaredMethod("hmac", VendorOrder.class, String.class);
        encrypt.setAccessible(true);
        hmac.setAccessible(true);
        order.setPickupOtpCiphertext((String) encrypt.invoke(otpService, order, otp));
        order.setPickupOtpHmac((String) hmac.invoke(otpService, order, otp));
    }
}

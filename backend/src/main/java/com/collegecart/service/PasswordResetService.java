package com.collegecart.service;

import com.collegecart.entity.PasswordResetToken;
import com.collegecart.entity.User;
import com.collegecart.repository.PasswordResetTokenRepository;
import com.collegecart.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class PasswordResetService {
    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final SecureRandom RANDOM = new SecureRandom();
    private final UserRepository users;
    private final PasswordResetTokenRepository tokens;
    private final PasswordEncoder encoder;
    private final JavaMailSender mail;
    private final String frontendUrl;
    private final String sender;

    public PasswordResetService(UserRepository users, PasswordResetTokenRepository tokens,
            PasswordEncoder encoder, JavaMailSender mail,
            @Value("${COLLEGECART_FRONTEND_URL:}") String frontendUrl,
            @Value("${COLLEGECART_SUPPORT_EMAIL:collegecart.support@gmail.com}") String sender) {
        this.users = users; this.tokens = tokens; this.encoder = encoder; this.mail = mail;
        this.frontendUrl = frontendUrl; this.sender = sender;
    }

    @Transactional
    public void requestReset(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        User user = users.findByEmail(normalized).filter(User::isActive).orElse(null);
        if (user == null) return;
        try {
            if (frontendUrl.isBlank()) throw new IllegalStateException("COLLEGECART_FRONTEND_URL is not configured");
            String raw = newToken();
            tokens.deleteAllByUserId(user.getId());
            PasswordResetToken record = new PasswordResetToken();
            record.setUserId(user.getId()); record.setTokenHash(hash(raw));
            record.setExpiresAt(LocalDateTime.now(ZoneOffset.UTC).plusMinutes(30));
            tokens.save(record);
            Runnable deliver = () -> sendResetMessage(user.getEmail(), raw);
            if (TransactionSynchronizationManager.isSynchronizationActive()) {
                TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                    @Override public void afterCommit() { deliver.run(); }
                });
            } else deliver.run();
        } catch (RuntimeException exception) {
            log.warn("Password reset email could not be delivered");
            // Keep the response indistinguishable for known and unknown email addresses.
        }
    }

    private void sendResetMessage(String email, String token) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(sender); message.setTo(email);
            message.setSubject("CollegeCart password reset");
            message.setText("Use this one-time link within 30 minutes to reset your CollegeCart password:\n\n"
                    + frontendUrl.replaceAll("/+$", "") + "/reset-password#token="
                    + java.net.URLEncoder.encode(token, StandardCharsets.UTF_8));
            mail.send(message);
        } catch (RuntimeException exception) {
            log.warn("Password reset email could not be delivered", exception);
        }
    }

    @Transactional
    public void reset(String rawToken, String newPassword) {
        if (rawToken == null || rawToken.isBlank() || newPassword == null || newPassword.length() < 8 || newPassword.length() > 64)
            throw new IllegalArgumentException("The reset link or new password is invalid or expired");
        PasswordResetToken record = tokens.findLockedByTokenHash(hash(rawToken))
                .orElseThrow(() -> invalidToken());
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        if (record.getConsumedAt() != null || !record.getExpiresAt().isAfter(now)) throw invalidToken();
        User user = users.findById(record.getUserId()).filter(User::isActive).orElseThrow(() -> invalidToken());
        user.setPasswordHash(encoder.encode(newPassword));
        users.save(user);
        record.setConsumedAt(now);
        tokens.save(record);
    }

    private static IllegalArgumentException invalidToken() {
        return new IllegalArgumentException("The reset link or new password is invalid or expired");
    }
    private static String newToken() { byte[] bytes = new byte[32]; RANDOM.nextBytes(bytes); return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); }
    private static String hash(String token) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
        catch (java.security.NoSuchAlgorithmException ex) { throw new IllegalStateException(ex); }
    }
}

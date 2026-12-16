package com.collegecart.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

import com.collegecart.entity.PasswordResetToken;
import com.collegecart.entity.User;
import com.collegecart.enums.Role;
import com.collegecart.repository.PasswordResetTokenRepository;
import com.collegecart.repository.UserRepository;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTests {
    @Mock UserRepository users;
    @Mock PasswordResetTokenRepository tokens;
    @Mock PasswordEncoder encoder;
    @Mock JavaMailSender mail;

    @Test void sendsOnlyRawTokenByEmailAndPersistsOnlyItsHash() {
        User user = user();
        when(users.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        PasswordResetService service = new PasswordResetService(users, tokens, encoder, mail,
                "https://collegecart.example", "collegecart.support@gmail.com");

        service.requestReset(user.getEmail());

        ArgumentCaptor<PasswordResetToken> tokenCaptor = ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(tokens).save(tokenCaptor.capture());
        ArgumentCaptor<SimpleMailMessage> mailCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mail).send(mailCaptor.capture());
        String text = mailCaptor.getValue().getText();
        String rawToken = text.substring(text.lastIndexOf("token=") + 6).trim();
        assertFalse(rawToken.isBlank());
        assertNotEquals(rawToken, tokenCaptor.getValue().getTokenHash());
        assertEquals(64, tokenCaptor.getValue().getTokenHash().length());
        assertTrue(text.startsWith("Use this one-time link"));
    }

    @Test void unknownAddressGetsNoEmailButReturnsNormally() {
        when(users.findByEmail("missing@example.edu")).thenReturn(Optional.empty());
        new PasswordResetService(users, tokens, encoder, mail, "https://collegecart.example",
                "collegecart.support@gmail.com").requestReset("missing@example.edu");
        verifyNoInteractions(tokens, mail);
    }

    @Test void consumesValidTokenAndEncodesNewPassword() {
        User user = user();
        PasswordResetToken token = new PasswordResetToken();
        token.setUserId(9L); token.setTokenHash("a".repeat(64));
        token.setExpiresAt(LocalDateTime.now(ZoneOffset.UTC).plusMinutes(10));
        when(tokens.findLockedByTokenHash(anyString())).thenReturn(Optional.of(token));
        when(users.findById(9L)).thenReturn(Optional.of(user));
        when(encoder.encode("new-password-123")).thenReturn("encoded-hash");

        new PasswordResetService(users, tokens, encoder, mail, "https://collegecart.example",
                "collegecart.support@gmail.com").reset("raw-token", "new-password-123");

        assertEquals("encoded-hash", user.getPasswordHash());
        assertNotNull(token.getConsumedAt());
        verify(users).save(user);
        verify(tokens).save(token);
    }

    @Test void expiredTokenCannotBeReused() {
        PasswordResetToken token = new PasswordResetToken();
        token.setTokenHash("b".repeat(64)); token.setExpiresAt(LocalDateTime.now(ZoneOffset.UTC).minusSeconds(1));
        when(tokens.findLockedByTokenHash(anyString())).thenReturn(Optional.of(token));
        PasswordResetService service = new PasswordResetService(users, tokens, encoder, mail,
                "https://collegecart.example", "collegecart.support@gmail.com");
        assertThrows(IllegalArgumentException.class, () -> service.reset("raw-token", "new-password-123"));
        verifyNoInteractions(users);
        verify(tokens, never()).save(any());
    }

    private User user() {
        User user = new User(); user.setId(9L); user.setFullName("Student");
        user.setEmail("student@example.edu"); user.setPasswordHash("old");
        user.setRole(Role.STUDENT); user.setActive(true); return user;
    }
}

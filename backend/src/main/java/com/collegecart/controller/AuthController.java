package com.collegecart.controller;

import com.collegecart.dto.StudentRegistrationRequest;
import com.collegecart.dto.VendorRegistrationRequest;
import com.collegecart.service.AuthService;
import com.collegecart.dto.LoginRequest;
import com.collegecart.dto.AuthResponse;

import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final com.collegecart.service.PasswordResetService passwordResetService;

    public AuthController(AuthService authService, com.collegecart.service.PasswordResetService passwordResetService) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/register/student")
    public ResponseEntity<String> registerStudent(
            @Valid @RequestBody StudentRegistrationRequest request) {

        authService.registerStudent(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("Student registered successfully");
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(
            Authentication authentication) {

        return ResponseEntity.ok(
                Map.of(
                        "email", authentication.getName(),
                        "authorities", authentication.getAuthorities()
                )
        );
    }

    @PostMapping(value = "/register/vendor", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> registerVendor(
            @Valid @RequestPart("application") VendorRegistrationRequest request,
            @RequestPart("governmentId") MultipartFile governmentId,
            @RequestPart("businessProof") MultipartFile businessProof,
            @RequestPart("shopPhoto") MultipartFile shopPhoto) {

        authService.registerVendor(request, governmentId, businessProof, shopPhoto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("Vendor registration submitted successfully. Awaiting admin approval.");
    }

    @PostMapping("/login")
public ResponseEntity<AuthResponse> login(
        @Valid @RequestBody LoginRequest request) {

    AuthResponse response = authService.login(request);

    return ResponseEntity.ok(response);
}

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        passwordResetService.requestReset(body.get("email"));
        return ResponseEntity.ok(Map.of("message", "If an active account matches that address, password reset instructions will be sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> body) {
        passwordResetService.reset(body.get("token"), body.get("newPassword"));
        return ResponseEntity.ok(Map.of("message", "Password reset successfully. You can now sign in."));
    }
}

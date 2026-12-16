package com.collegecart.controller;

import com.collegecart.dto.VendorApplicationStatusResponse;
import com.collegecart.dto.VendorResubmissionRequest;
import com.collegecart.service.VendorProfileService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/vendor/application")
@PreAuthorize("hasRole('VENDOR')")
public class VendorApplicationController {
    private final VendorProfileService vendorProfileService;
    public VendorApplicationController(VendorProfileService vendorProfileService) { this.vendorProfileService = vendorProfileService; }

    @GetMapping
    public ResponseEntity<VendorApplicationStatusResponse> getOwnApplication(Authentication authentication) {
        return ResponseEntity.ok(vendorProfileService.findOwnApplication(authentication));
    }

    @PostMapping(value = "/resubmissions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<VendorApplicationStatusResponse> resubmit(
            @Valid @RequestPart("application") VendorResubmissionRequest request,
            @RequestPart("governmentId") MultipartFile governmentId,
            @RequestPart("businessProof") MultipartFile businessProof,
            @RequestPart("shopPhoto") MultipartFile shopPhoto,
            Authentication authentication) {
        return ResponseEntity.ok(vendorProfileService.resubmit(request, governmentId, businessProof, shopPhoto, authentication));
    }
}

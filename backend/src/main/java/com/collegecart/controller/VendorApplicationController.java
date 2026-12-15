package com.collegecart.controller;

import com.collegecart.dto.VendorApplicationStatusResponse;
import com.collegecart.dto.VendorResubmissionRequest;
import com.collegecart.service.VendorProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vendor/application")
@PreAuthorize("hasRole('VENDOR')")
public class VendorApplicationController {

    private final VendorProfileService vendorProfileService;

    public VendorApplicationController(VendorProfileService vendorProfileService) {
        this.vendorProfileService = vendorProfileService;
    }

    @GetMapping
    public ResponseEntity<VendorApplicationStatusResponse> getOwnApplication(
            Authentication authentication) {
        return ResponseEntity.ok(vendorProfileService.findOwnApplication(authentication));
    }

    @PostMapping("/resubmissions")
    public ResponseEntity<VendorApplicationStatusResponse> resubmit(
            @Valid @RequestBody VendorResubmissionRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(vendorProfileService.resubmit(request, authentication));
    }
}

package com.collegecart.controller;

import com.collegecart.dto.CheckoutOrderResponse;
import com.collegecart.dto.ActivityLogResponse;
import com.collegecart.dto.PendingVendorResponse;
import com.collegecart.dto.ProductResponse;
import com.collegecart.dto.UserManagementResponse;
import com.collegecart.dto.VendorApplicationRevisionResponse;
import com.collegecart.dto.VendorRejectionRequest;
import com.collegecart.enums.ApprovalStatus;
import com.collegecart.service.OrderService;
import com.collegecart.service.ActivityLogService;
import com.collegecart.service.ProductService;
import com.collegecart.service.UserService;
import com.collegecart.service.VendorProfileService;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final VendorProfileService vendorProfileService;
    private final UserService userService;
    private final ProductService productService;
    private final OrderService orderService;
    private final ActivityLogService activityLogService;

    public AdminController(
            VendorProfileService vendorProfileService,
            UserService userService,
            ProductService productService,
            OrderService orderService,
            ActivityLogService activityLogService) {
        this.vendorProfileService = vendorProfileService;
        this.userService = userService;
        this.productService = productService;
        this.orderService = orderService;
        this.activityLogService = activityLogService;
    }

    @GetMapping("/vendors/pending")
    public ResponseEntity<List<PendingVendorResponse>> getPendingVendors() {
        return ResponseEntity.ok(vendorProfileService.findPendingVendors());
    }

    @GetMapping("/vendors")
    public ResponseEntity<List<PendingVendorResponse>> getAllVendors() {
        return ResponseEntity.ok(vendorProfileService.findAllVendors());
    }

    @GetMapping("/vendors/{vendorId}/revisions")
    public ResponseEntity<List<VendorApplicationRevisionResponse>> getVendorRevisions(
            @PathVariable Long vendorId) {
        return ResponseEntity.ok(vendorProfileService.findRevisionHistory(vendorId));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserManagementResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.findAllUsers());
    }

    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        return ResponseEntity.ok(productService.findAllProductsForAdmin());
    }

    @GetMapping("/orders")
    public ResponseEntity<List<CheckoutOrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.findAllOrdersForAdmin());
    }

    @GetMapping("/activities")
    public ResponseEntity<List<ActivityLogResponse>> getActivities() {
        return ResponseEntity.ok(activityLogService.getRecentActivities());
    }

    @PatchMapping("/users/{userId}/deactivate")
    public ResponseEntity<String> deactivateUser(
            @PathVariable Long userId,
            Authentication authentication) {
        if (userService.findByEmail(authentication.getName())
                .map(user -> user.getId().equals(userId)).orElse(false)) {
            return ResponseEntity.badRequest()
                    .body("You cannot deactivate your own admin account");
        }
        userService.updateUserStatus(userId, false, authentication);
        return ResponseEntity.ok("User deactivated successfully");
    }

    @PatchMapping("/users/{userId}/activate")
    public ResponseEntity<String> activateUser(
            @PathVariable Long userId,
            Authentication authentication) {
        userService.updateUserStatus(userId, true, authentication);
        return ResponseEntity.ok("User activated successfully");
    }

    @PatchMapping("/vendors/{vendorId}/approve")
    public ResponseEntity<String> approveVendor(
            @PathVariable Long vendorId,
            Authentication authentication) {
        vendorProfileService.updateApprovalStatus(vendorId, ApprovalStatus.APPROVED, null, authentication);
        return ResponseEntity.ok("Vendor approved successfully");
    }

    @PatchMapping("/vendors/{vendorId}/reject")
    public ResponseEntity<String> rejectVendor(
            @PathVariable Long vendorId,
            @Valid @RequestBody VendorRejectionRequest request,
            Authentication authentication) {
        vendorProfileService.updateApprovalStatus(vendorId, ApprovalStatus.REJECTED, request.getReason(), authentication);
        return ResponseEntity.ok("Vendor application rejected");
    }
}

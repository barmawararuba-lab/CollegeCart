package com.collegecart.controller;

import com.collegecart.dto.MarketplaceNotificationResponse;
import com.collegecart.service.MarketplaceNotificationService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@PreAuthorize("hasRole('STUDENT')")
@RequestMapping("/api/student/marketplace/notifications")
public class MarketplaceNotificationController {
    private final MarketplaceNotificationService service;

    public MarketplaceNotificationController(MarketplaceNotificationService service) { this.service = service; }

    @GetMapping
    public List<MarketplaceNotificationResponse> myNotifications(Authentication authentication) {
        return service.myNotifications(authentication);
    }

    @GetMapping("/unread-count")
    public long unreadCount(Authentication authentication) { return service.unreadCount(authentication); }

    @PatchMapping("/{notificationId}/read")
    public MarketplaceNotificationResponse markRead(@PathVariable Long notificationId,
            Authentication authentication) {
        return service.markRead(notificationId, authentication);
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllRead(Authentication authentication) {
        service.markAllRead(authentication);
        return ResponseEntity.noContent().build();
    }
}

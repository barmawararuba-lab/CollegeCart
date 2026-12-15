package com.collegecart.controller;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.collegecart.config.SecurityConfig;
import com.collegecart.repository.UserRepository;
import com.collegecart.service.JwtService;
import com.collegecart.service.MarketplaceNotificationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(MarketplaceNotificationController.class)
@Import(SecurityConfig.class)
class MarketplaceNotificationControllerTests {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private MarketplaceNotificationService service;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;

    @Test
    void notificationsRequireAuthenticatedStudent() throws Exception {
        mockMvc.perform(get("/api/student/marketplace/notifications"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/student/marketplace/notifications")
                        .with(user("vendor@example.edu").roles("VENDOR")))
                .andExpect(status().isForbidden());
    }
}

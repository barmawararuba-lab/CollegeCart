package com.collegecart.controller;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.collegecart.config.SecurityConfig;
import com.collegecart.repository.UserRepository;
import com.collegecart.service.JwtService;
import com.collegecart.service.MarketplaceMessagingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(MarketplaceMessagingController.class)
@Import(SecurityConfig.class)
class MarketplaceMessagingControllerTests {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private MarketplaceMessagingService service;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;

    @Test
    void messagingRequiresAuthenticatedStudent() throws Exception {
        mockMvc.perform(get("/api/student/marketplace/conversations"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/student/marketplace/conversations")
                        .with(user("vendor@example.edu").roles("VENDOR")))
                .andExpect(status().isForbidden());
    }
}

package com.collegecart.controller;

import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.never;
import static org.mockito.ArgumentMatchers.any;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.collegecart.config.SecurityConfig;
import com.collegecart.repository.UserRepository;
import com.collegecart.service.JwtService;
import com.collegecart.service.MarketplaceOfferService;
import java.util.List;
import org.springframework.http.MediaType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(MarketplaceOfferController.class)
@Import(SecurityConfig.class)
class MarketplaceOfferControllerTests {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private MarketplaceOfferService service;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;

    @Test
    void unauthenticatedOfferRequestsAreRejected() throws Exception {
        mockMvc.perform(get("/api/student/marketplace/offers"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonStudentOfferRequestsAreForbidden() throws Exception {
        mockMvc.perform(get("/api/student/marketplace/offers")
                        .with(user("vendor@example.edu").roles("VENDOR")))
                .andExpect(status().isForbidden());
    }

    @Test
    void authenticatedStudentCanViewTheirOffers() throws Exception {
        when(service.myOffers(org.mockito.ArgumentMatchers.any())).thenReturn(List.of());
        mockMvc.perform(get("/api/student/marketplace/offers")
                        .with(user("student@example.edu").roles("STUDENT")))
                .andExpect(status().isOk());
    }

    @Test
    void meetingLocationEndpointRejectsBlankAndOverlongLocations() throws Exception {
        var request = patch("/api/student/marketplace/transactions/42/meeting")
                .with(user("student@example.edu").roles("STUDENT"))
                .contentType(MediaType.APPLICATION_JSON);

        mockMvc.perform(request.content("{\"meetingLocation\":\"  \\t \"}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(patch("/api/student/marketplace/transactions/42/meeting")
                        .with(user("student@example.edu").roles("STUDENT"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"meetingLocation\":\"" + "x".repeat(251) + "\"}"))
                .andExpect(status().isBadRequest());

        verify(service, never()).updateMeetingDetails(org.mockito.ArgumentMatchers.eq(42L),
                any(), org.mockito.ArgumentMatchers.any());
    }
}

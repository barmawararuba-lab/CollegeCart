package com.collegecart.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.collegecart.config.SecurityConfig;
import com.collegecart.dto.SellerReviewResponse;
import com.collegecart.repository.UserRepository;
import com.collegecart.service.JwtService;
import com.collegecart.service.SellerReviewService;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(SellerReviewController.class)
@Import(SecurityConfig.class)
class SellerReviewControllerTests {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private SellerReviewService service;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;

    @Test
    void reviewSubmissionRequiresAuthenticationAndStudentRole() throws Exception {
        mockMvc.perform(post("/api/secondhand/transactions/7/review")
                        .contentType("application/json").content("{\"rating\":5,\"reviewText\":\"Excellent seller\"}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/secondhand/transactions/7/review")
                        .with(user("vendor@example.edu").roles("VENDOR"))
                        .contentType("application/json").content("{\"rating\":5,\"reviewText\":\"Excellent seller\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void studentMaySubmitValidReviewAndInvalidRequestIsRejected() throws Exception {
        when(service.submitReview(eq(7L), any(), any())).thenReturn(new SellerReviewResponse(
                1L, 7L, 2L, "Buyer", 1L, 5, "Excellent seller", LocalDateTime.now(), true));
        mockMvc.perform(post("/api/secondhand/transactions/7/review")
                        .with(user("buyer@example.edu").roles("STUDENT"))
                        .contentType("application/json").content("{\"rating\":5,\"reviewText\":\"Excellent seller\"}"))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/secondhand/transactions/7/review")
                        .with(user("buyer@example.edu").roles("STUDENT"))
                        .contentType("application/json").content("{\"rating\":6,\"reviewText\":\"short\"}"))
                .andExpect(status().isBadRequest());
    }
}

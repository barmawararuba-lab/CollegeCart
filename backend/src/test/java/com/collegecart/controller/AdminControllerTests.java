package com.collegecart.controller;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.collegecart.config.SecurityConfig;
import com.collegecart.repository.UserRepository;
import com.collegecart.security.VendorApprovalChecker;
import com.collegecart.service.ActivityLogService;
import com.collegecart.service.JwtService;
import com.collegecart.service.OrderService;
import com.collegecart.service.ProductService;
import com.collegecart.service.UserService;
import com.collegecart.service.VendorProfileService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AdminController.class)
@Import(SecurityConfig.class)
class AdminControllerTests {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private VendorProfileService vendorProfileService;
    @MockitoBean private UserService userService;
    @MockitoBean private ProductService productService;
    @MockitoBean private OrderService orderService;
    @MockitoBean private ActivityLogService activityLogService;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean(name = "vendorApprovalChecker") private VendorApprovalChecker vendorApprovalChecker;

    @Test
    void adminCanReachAdminEndpoint() throws Exception {
        when(userService.findAllUsers()).thenReturn(List.of());
        mockMvc.perform(get("/api/admin/users").with(user("admin@example.edu").roles("ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void studentAndVendorCannotReachAdminEndpoint() throws Exception {
        mockMvc.perform(get("/api/admin/users").with(user("student@example.edu").roles("STUDENT")))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/users").with(user("vendor@example.edu").roles("VENDOR")))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymousRequestCannotReachAdminEndpoint() throws Exception {
        mockMvc.perform(get("/api/admin/users")).andExpect(status().isUnauthorized());
    }
}

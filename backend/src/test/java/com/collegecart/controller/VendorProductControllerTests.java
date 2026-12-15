package com.collegecart.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.collegecart.config.SecurityConfig;
import com.collegecart.repository.UserRepository;
import com.collegecart.security.VendorApprovalChecker;
import com.collegecart.service.JwtService;
import com.collegecart.service.ProductService;
import com.collegecart.service.StudentListingImageStorageService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(VendorProductController.class)
@Import(SecurityConfig.class)
class VendorProductControllerTests {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private ProductService productService;
    @MockitoBean private StudentListingImageStorageService imageStorageService;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean(name = "vendorApprovalChecker") private VendorApprovalChecker vendorApprovalChecker;

    @Test
    void approvedVendorCanUploadProductImage() throws Exception {
        when(vendorApprovalChecker.isApproved(any())).thenReturn(true);
        when(imageStorageService.storeVendorProductImage(any())).thenReturn("product-image.png");
        MockMultipartFile file = new MockMultipartFile(
                "file", "product.png", "image/png", new byte[] { (byte) 0x89, 'P', 'N', 'G' });

        mockMvc.perform(multipart("/api/vendor/products/images").file(file)
                        .with(user("vendor@example.edu").roles("VENDOR")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.url").value(org.hamcrest.Matchers.endsWith("/uploads/product-image.png")));

        verify(imageStorageService).storeVendorProductImage(any());
    }
}

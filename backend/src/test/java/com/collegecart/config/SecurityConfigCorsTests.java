package com.collegecart.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

class SecurityConfigCorsTests {
    private static final String LOCAL_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173,"
            + "http://localhost:5174,http://127.0.0.1:5174";

    @Test
    void defaultsPermitLocalOriginsAndRejectUnconfiguredOrigins() {
        CorsConfiguration cors = cors(LOCAL_ORIGINS);
        assertEquals("http://localhost:5173", cors.checkOrigin("http://localhost:5173"));
        assertEquals("http://127.0.0.1:5174", cors.checkOrigin("http://127.0.0.1:5174"));
        assertFalse(cors.checkOrigin("https://unconfigured.example") != null);
    }

    @Test
    void configuredProductionOriginsAreExactAndRequiredHeadersRemainAllowed() {
        CorsConfiguration cors = cors("https://frontend.example,https://students.example");
        assertEquals("https://frontend.example", cors.checkOrigin("https://frontend.example"));
        assertEquals(null, cors.checkOrigin("https://other.example"));
        assertTrue(cors.getAllowedHeaders().containsAll(
                List.of("Authorization", "Content-Type", "Idempotency-Key")));
        assertEquals(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"),
                cors.getAllowedMethods());
        assertTrue(cors.getAllowCredentials());
    }

    @Test
    void wildcardAndEmptyCorsConfigurationFailSafely() {
        assertThrows(IllegalStateException.class,
                () -> SecurityConfig.parseAllowedOrigins("https://frontend.example,*"));
        assertThrows(IllegalStateException.class,
                () -> SecurityConfig.parseAllowedOrigins(" , "));
    }

    private CorsConfiguration cors(String origins) {
        CorsConfigurationSource source = new SecurityConfig().corsConfigurationSource(origins);
        return source.getCorsConfiguration(new MockHttpServletRequest("GET", "/api/vendor/orders"));
    }
}

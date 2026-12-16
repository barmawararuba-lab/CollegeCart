
package com.collegecart.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.servlet.http.HttpServletResponse;

import com.collegecart.security.JwtAuthenticationFilter;
import com.collegecart.service.JwtService;
import com.collegecart.repository.UserRepository;

import java.util.List;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Arrays;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private static final Logger logger =
            LoggerFactory.getLogger(SecurityConfig.class);

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        return new JwtAuthenticationFilter(jwtService, userRepository);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    // Allow the local React frontend to communicate with the backend.
    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${COLLEGECART_CORS_ALLOWED_ORIGINS:http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174}")
            String configuredOrigins) {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                parseAllowedOrigins(configuredOrigins)
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type", "Idempotency-Key")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    static List<String> parseAllowedOrigins(String configuredOrigins) {

        if (configuredOrigins == null || configuredOrigins.isBlank()) {
            throw new IllegalStateException(
                    "COLLEGECART_CORS_ALLOWED_ORIGINS must contain at least one origin"
            );
        }

        List<String> origins = Arrays.stream(configuredOrigins.split(",", -1))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .peek(origin -> {

                    if (origin.contains("*")) {
                        throw new IllegalStateException(
                                "Wildcard CORS origins are not allowed with credentials"
                        );
                    }

                    try {
                        URI uri = new URI(origin);

                        if (!List.of("http", "https").contains(uri.getScheme())
                                || uri.getHost() == null
                                || uri.getRawUserInfo() != null
                                || (uri.getRawPath() != null
                                    && !uri.getRawPath().isEmpty()
                                    && !uri.getRawPath().equals("/"))
                                || uri.getRawQuery() != null
                                || uri.getRawFragment() != null) {

                            throw new IllegalStateException(
                                    "Invalid CORS origin: " + origin
                            );
                        }

                    } catch (URISyntaxException exception) {
                        throw new IllegalStateException(
                                "Invalid CORS origin: " + origin,
                                exception
                        );
                    }
                })
                .distinct()
                .collect(Collectors.toList());

        if (origins.isEmpty()) {
            throw new IllegalStateException(
                    "COLLEGECART_CORS_ALLOWED_ORIGINS must contain at least one origin"
            );
        }

        return origins;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationFilter jwtAuthenticationFilter,
            CorsConfigurationSource corsConfigurationSource)
            throws Exception {

        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            .csrf(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/uploads/**"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/auth/register/student",
                    "/api/auth/register/vendor",
                    "/api/auth/login",
                    "/api/auth/forgot-password",
                    "/api/auth/reset-password"
                ).permitAll()

                .anyRequest().authenticated()
            )

            .exceptionHandling(exception -> exception

                .authenticationEntryPoint((request, response, authException) -> {

                    if (request.getRequestURI()
                            .startsWith("/api/secondhand/listings")) {
                        logger.warn(
                                "MARKETPLACE_AUTH: NO_AUTHENTICATED_PRINCIPAL"
                        );
                    }

                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json");
                    response.getWriter().write(
                            "{\"error\":\"Unauthorized\"}"
                    );
                })

                .accessDeniedHandler((request, response, accessDeniedException) -> {

                    if (request.getRequestURI()
                            .startsWith("/api/secondhand/listings")) {
                        logger.warn(
                                "MARKETPLACE_AUTH: ROLE_FORBIDDEN"
                        );
                    }

                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType("application/json");
                    response.getWriter().write(
                            "{\"error\":\"Forbidden\"}"
                    );
                })
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}

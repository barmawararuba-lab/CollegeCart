
package com.collegecart.security;

import com.collegecart.service.JwtService;
import com.collegecart.repository.UserRepository;
import com.collegecart.entity.User;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.SignatureException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;

    private boolean isMarketplaceRequest(HttpServletRequest request) {
        return !"OPTIONS".equalsIgnoreCase(request.getMethod())
                && request.getRequestURI().startsWith("/api/secondhand/listings");
    }

    private void logMarketplaceRejection(HttpServletRequest request, String reason) {
        if (isMarketplaceRequest(request)) {
            logger.warn("MARKETPLACE_AUTH: {}", reason);
        }
    }

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            logMarketplaceRejection(request,
                    authHeader == null ? "NO_BEARER_TOKEN" : "MALFORMED_AUTH_HEADER");
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {
            String email = jwtService.extractEmail(token);

            if (email == null) {
                logMarketplaceRejection(request, "MISSING_SUBJECT");
            }

            if (email != null
                    && SecurityContextHolder.getContext().getAuthentication() == null) {

                User user = userRepository.findByEmail(email)
                        .orElse(null);

                if (user == null) {
                    logMarketplaceRejection(request, "ACCOUNT_NOT_FOUND");
                } else if (!user.isActive()) {
                    logMarketplaceRejection(request, "ACCOUNT_INACTIVE");
                } else if (!jwtService.isTokenValid(token, email)) {
                    logMarketplaceRejection(request, "TOKEN_EXPIRED_OR_INVALID");
                } else {

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    user.getEmail(),
                                    null,
                                    List.of(new SimpleGrantedAuthority(
                                            "ROLE_" + user.getRole().name()))
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request));

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);
                    logger.debug("Marketplace JWT authenticated as {} for {} {}",
                            user.getRole().name(), request.getMethod(), request.getRequestURI());
                }
            }

        } catch (ExpiredJwtException exception) {
            SecurityContextHolder.clearContext();
            logMarketplaceRejection(request, "TOKEN_EXPIRED");
        } catch (SignatureException exception) {
            SecurityContextHolder.clearContext();
            logMarketplaceRejection(request, "INVALID_SIGNATURE");
        } catch (MalformedJwtException | UnsupportedJwtException | IllegalArgumentException exception) {
            SecurityContextHolder.clearContext();
            logMarketplaceRejection(request, "OTHER");
        } catch (Exception exception) {
            SecurityContextHolder.clearContext();
            logMarketplaceRejection(request, "OTHER");
        }

        filterChain.doFilter(request, response);
    }
}

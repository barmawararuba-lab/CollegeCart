
package com.collegecart.dto;

import com.collegecart.enums.Role;
import com.collegecart.enums.ApprovalStatus;

public class AuthResponse {

    private String token;
    private String tokenType;
    private Long userId;
    private String fullName;
    private String email;
    private Role role;
    private ApprovalStatus approvalStatus;

    public AuthResponse() {
    }

    public AuthResponse(
            String token,
            Long userId,
            String fullName,
            String email,
            Role role,
            ApprovalStatus approvalStatus) {

        this.token = token;
        this.tokenType = "Bearer";
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.approvalStatus = approvalStatus;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public Role getRole() {
        return role;
    }

    public ApprovalStatus getApprovalStatus() { return approvalStatus; }
}

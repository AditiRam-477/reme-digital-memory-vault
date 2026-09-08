package com.reme.dto;

/**
 * Authentication response — contains the JWT token and user info.
 */
public class AuthResponse {

    private String token;
    private Long userId;
    private String email;
    private String displayName;

    public AuthResponse(String token, Long userId, String email, String displayName) {
        this.token = token;
        this.userId = userId;
        this.email = email;
        this.displayName = displayName;
    }

    // ---- Getters & Setters ----

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
}

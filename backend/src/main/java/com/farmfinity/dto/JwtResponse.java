package com.farmfinity.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String email;
    private String role;
    private String name;
    private String phone;
    private String address;
    private Double latitude;
    private Double longitude;
    private Boolean isVerified;
    private String language;

    public JwtResponse(String accessToken, Long id, String email, String role, String name, String phone, String address, Double latitude, Double longitude, Boolean isVerified, String language) {
        this.token = accessToken;
        this.id = id;
        this.email = email;
        this.role = role;
        this.name = name;
        this.phone = phone;
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.isVerified = isVerified;
        this.language = language;
    }
}

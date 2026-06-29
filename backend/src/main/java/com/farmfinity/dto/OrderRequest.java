package com.farmfinity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class OrderRequest {
    
    @NotBlank
    private String deliveryMethod; // SELF_DELIVERY, CUSTOMER_PICKUP
    
    private String deliveryAddress;
    private Double deliveryLat;
    private Double deliveryLng;
    
    private String paymentId;
    
    @NotBlank
    private String paymentStatus; // PENDING, PAID
}

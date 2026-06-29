package com.farmfinity.dto;

import com.farmfinity.entities.ProductCategory;
import com.farmfinity.entities.ProductImage;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ProductResponse {
    private Long id;
    private String name;
    private String description;
    private ProductCategory category;
    private BigDecimal pricePerUnit;
    private String unit;
    private Double stockQuantity;
    private Double rating;
    private List<ProductImage> images;
    
    // Farmer fields
    private Long farmerId;
    private String farmerName;
    private String farmerPhone;
    private String farmerAddress;
    private Double farmerLat;
    private Double farmerLng;
    private Boolean farmerVerified;
    
    private Double distance; // In Kilometers
    private LocalDateTime createdAt;
}

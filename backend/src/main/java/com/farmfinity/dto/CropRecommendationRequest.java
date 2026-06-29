package com.farmfinity.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CropRecommendationRequest {

    @NotBlank
    private String soilType;

    @NotBlank
    private String location;

    @NotBlank
    private String season;

    @NotBlank
    private String waterAvailability;
}

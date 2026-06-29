package com.farmfinity.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_recommendations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CropRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "soil_type", nullable = false)
    private String soilType;

    @Column(nullable = false)
    private String location;

    @Column(nullable = false)
    private String season;

    @Column(name = "water_availability", nullable = false)
    private String waterAvailability;

    @Column(name = "recommended_crops", columnDefinition = "TEXT")
    private String recommendedCrops;

    @Column(name = "estimated_yield", columnDefinition = "TEXT")
    private String estimatedYield;

    @Column(name = "farming_tips", columnDefinition = "TEXT")
    private String farmingTips;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

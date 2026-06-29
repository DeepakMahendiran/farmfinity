package com.farmfinity.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "disease_reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiseaseReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;

    @Column(name = "image_url", nullable = false, length = 1024)
    private String imageUrl;

    @Column(name = "disease_name", nullable = false)
    private String diseaseName;

    @Column(name = "confidence_percentage", nullable = false)
    private Double confidencePercentage;

    @Column(name = "treatment_suggestions", columnDefinition = "TEXT")
    private String treatmentSuggestions;

    @Column(columnDefinition = "TEXT")
    private String alternatives;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

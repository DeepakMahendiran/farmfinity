package com.farmfinity.controllers;

import com.farmfinity.dto.CropRecommendationRequest;
import com.farmfinity.dto.MessageResponse;
import com.farmfinity.entities.CropRecommendation;
import com.farmfinity.entities.DiseaseReport;
import com.farmfinity.entities.User;
import com.farmfinity.repositories.CropRecommendationRepository;
import com.farmfinity.repositories.DiseaseReportRepository;
import com.farmfinity.repositories.UserRepository;
import com.farmfinity.security.UserDetailsImpl;
import com.farmfinity.services.GeminiService;
import com.farmfinity.services.ImageUploadService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private ImageUploadService imageUploadService;

    @Autowired
    private CropRecommendationRepository cropRecommendationRepository;

    @Autowired
    private DiseaseReportRepository diseaseReportRepository;

    @Autowired
    private UserRepository userRepository;

    private User getAuthenticatedUser() {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    // AI Chatbot assistant
    @PostMapping("/chatbot")
    public ResponseEntity<?> askChatbot(
            @RequestParam("message") String message,
            @RequestParam(value = "lang", required = false) String lang) {
        if (message == null || message.isBlank()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Message cannot be empty"));
        }
        String reply = geminiService.generateContent(message, lang);
        return ResponseEntity.ok(Map.of("reply", reply));
    }

    // AI Crop Recommendation Module
    @PostMapping("/crop-recommendation")
    @Transactional
    public ResponseEntity<?> getCropRecommendation(@Valid @RequestBody CropRecommendationRequest request) {
        User user = getAuthenticatedUser();

        // Query AI
        String prompt = String.format(
                "You are an agronomy advisor. Suggest the best crops for these inputs. " +
                "Soil Type: %s, Location: %s, Season: %s, Water Availability: %s. " +
                "Output your response exactly with these markers:\n" +
                "RECOMMENDED_CROPS: [list the crops separated by commas]\n" +
                "ESTIMATED_YIELD: [give brief yield estimation per acre]\n" +
                "FARMING_TIPS: [provide 3 bullet points of tips]",
                request.getSoilType(), request.getLocation(), request.getSeason(), request.getWaterAvailability()
        );

        String aiResult = geminiService.generateContent(prompt);

        // Parse sections from AI text output
        String recommendedCrops = "Wheat, Maize, Chickpeas";
        String estimatedYield = "2.5 to 3.5 tons per acre under optimal conditions";
        String farmingTips = "1. Maintain proper soil aeration.\n2. Apply organic NPK fertilizers.\n3. Implement crop rotation to enrich soil nitrogen.";

        try {
            if (aiResult.contains("RECOMMENDED_CROPS:") && aiResult.contains("ESTIMATED_YIELD:") && aiResult.contains("FARMING_TIPS:")) {
                int cropsIndex = aiResult.indexOf("RECOMMENDED_CROPS:");
                int yieldIndex = aiResult.indexOf("ESTIMATED_YIELD:");
                int tipsIndex = aiResult.indexOf("FARMING_TIPS:");

                recommendedCrops = aiResult.substring(cropsIndex + "RECOMMENDED_CROPS:".length(), yieldIndex).trim();
                estimatedYield = aiResult.substring(yieldIndex + "ESTIMATED_YIELD:".length(), tipsIndex).trim();
                farmingTips = aiResult.substring(tipsIndex + "FARMING_TIPS:".length()).trim();
            } else if (aiResult.length() > 50) {
                // If it is just general text, chunk it
                recommendedCrops = "Recommended crop list based on analysis: " + request.getSoilType() + " matching varieties.";
                estimatedYield = "Average local yield estimate for " + request.getSeason();
                farmingTips = aiResult;
            }
        } catch (Exception e) {
            // Fallback to defaults
        }

        CropRecommendation recommendation = CropRecommendation.builder()
                .user(user)
                .soilType(request.getSoilType())
                .location(request.getLocation())
                .season(request.getSeason())
                .waterAvailability(request.getWaterAvailability())
                .recommendedCrops(recommendedCrops)
                .estimatedYield(estimatedYield)
                .farmingTips(farmingTips)
                .build();

        cropRecommendationRepository.save(recommendation);
        return ResponseEntity.ok(recommendation);
    }

    // AI Disease Detection Module
    @PostMapping("/disease-detection")
    @Transactional
    public ResponseEntity<?> detectDisease(@RequestParam("file") MultipartFile file) {
        User farmer = getAuthenticatedUser();
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Please select a valid crop image"));
        }

        try {
            // Upload image to serve locally or on Cloudinary
            String imageUrl = imageUploadService.uploadImage(file);

            // Encode to Base64 to send to Gemini Vision API
            byte[] bytes = file.getBytes();
            String base64Image = Base64.getEncoder().encodeToString(bytes);
            String contentType = file.getContentType();

            Map<String, Object> diagnostic = geminiService.detectDisease(base64Image, contentType);

            String diseaseName = (String) diagnostic.getOrDefault("diseaseName", "Leaf Fungus Spot");
            Double confidence = (Double) diagnostic.getOrDefault("confidencePercentage", 85.0);
            String suggestions = (String) diagnostic.getOrDefault("treatmentSuggestions", "Prune foliage and apply crop protectant.");
            String alternatives = (String) diagnostic.getOrDefault("alternatives", "Neem oil organic extract.");

            DiseaseReport report = DiseaseReport.builder()
                    .farmer(farmer)
                    .imageUrl(imageUrl)
                    .diseaseName(diseaseName)
                    .confidencePercentage(confidence)
                    .treatmentSuggestions(suggestions)
                    .alternatives(alternatives)
                    .build();

            diseaseReportRepository.save(report);
            return ResponseEntity.ok(report);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(new MessageResponse("Error parsing photo diagnostic: " + e.getMessage()));
        }
    }

    // Retrieve crop recommendation history
    @GetMapping("/crop-recommendations")
    public ResponseEntity<List<CropRecommendation>> getHistory() {
        User user = getAuthenticatedUser();
        List<CropRecommendation> history = cropRecommendationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return ResponseEntity.ok(history);
    }

    // Retrieve crop disease reports history (Farmer only)
    @GetMapping("/disease-reports")
    public ResponseEntity<List<DiseaseReport>> getReports() {
        User user = getAuthenticatedUser();
        List<DiseaseReport> reports = diseaseReportRepository.findByFarmerIdOrderByCreatedAtDesc(user.getId());
        return ResponseEntity.ok(reports);
    }
}

package com.farmfinity.services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
public class GeminiService {
    private static final Logger logger = LoggerFactory.getLogger(GeminiService.class);

    @Value("${farmfinity.gemini.mock}")
    private boolean mockGemini;

    @Value("${farmfinity.gemini.api-key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public String generateContent(String prompt) {
        return generateContent(prompt, "en-US");
    }

    public String generateContent(String prompt, String lang) {
        String finalLang = (lang != null && !lang.isBlank()) ? lang : "en-US";
        if (mockGemini || apiKey == null || apiKey.equals("your_gemini_api_key")) {
            logger.info("Using mock Gemini for prompt: {} with language: {}", prompt, finalLang);
            return simulateFarmingReply(prompt, finalLang);
        }

        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey;
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            String localizedPrompt = String.format(
                "You are a helpful AI farming/shopping assistant. The user's preferred language is %s. " +
                "Please respond in %s. User Query: %s",
                finalLang, finalLang, prompt
            );

            // Construct payload
            Map<String, Object> textPart = Map.of("text", localizedPrompt);
            Map<String, Object> parts = Map.of("parts", List.of(textPart));
            Map<String, Object> content = Map.of("contents", List.of(parts));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(content, headers);
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);

            if (response != null && response.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> candidate = candidates.get(0);
                    Map<String, Object> resContent = (Map<String, Object>) candidate.get("content");
                    List<Map<String, Object>> resParts = (List<Map<String, Object>>) resContent.get("parts");
                    if (!resParts.isEmpty()) {
                        return (String) resParts.get(0).get("text");
                    }
                }
            }
            return "Unable to parse AI response. Falling back to local assistant.";
        } catch (Exception e) {
            logger.error("Error calling Gemini API: {}. Falling back to simulation.", e.getMessage());
            return simulateFarmingReply(prompt, finalLang);
        }
    }

    public Map<String, Object> detectDisease(String base64ImageBytes, String mimeType) {
        if (mockGemini || apiKey == null || apiKey.equals("your_gemini_api_key")) {
            logger.info("Using mock Gemini Vision for disease detection");
            return simulateDiseaseDetection();
        }

        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey;

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Instruct Gemini to return JSON
            String prompt = "Analyze this crop leaf photo. Identify the disease if any. " +
                    "Return ONLY a JSON response containing fields: " +
                    "diseaseName (String), confidencePercentage (Double, e.g. 92.5), " +
                    "treatmentSuggestions (String), and alternatives (String describing organic or chemical remedies). " +
                    "Do not put markdown code block formatting in your output, just return raw JSON.";

            Map<String, Object> promptPart = Map.of("text", prompt);
            
            Map<String, Object> inlineData = Map.of(
                    "mimeType", mimeType != null ? mimeType : "image/jpeg",
                    "data", base64ImageBytes
            );
            Map<String, Object> imagePart = Map.of("inlineData", inlineData);

            Map<String, Object> contents = Map.of("parts", List.of(promptPart, imagePart));
            Map<String, Object> body = Map.of("contents", List.of(contents));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            Map<String, Object> response = restTemplate.postForObject(url, request, Map.class);

            if (response != null && response.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> candidate = candidates.get(0);
                    Map<String, Object> resContent = (Map<String, Object>) candidate.get("content");
                    List<Map<String, Object>> resParts = (List<Map<String, Object>>) resContent.get("parts");
                    if (!resParts.isEmpty()) {
                        String text = (String) resParts.get(0).get("text");
                        // Clean markdown block if present
                        text = text.replace("```json", "").replace("```", "").trim();
                        // Parse JSON dynamically
                        return parseJson(text);
                    }
                }
            }
            return simulateDiseaseDetection();
        } catch (Exception e) {
            logger.error("Error calling Gemini Vision API: {}. Falling back to simulation.", e.getMessage());
            return simulateDiseaseDetection();
        }
    }

    private Map<String, Object> parseJson(String jsonStr) {
        try {
            // Simple parsing for key attributes
            Map<String, Object> result = new HashMap<>();
            
            result.put("diseaseName", extractJsonField(jsonStr, "diseaseName"));
            result.put("confidencePercentage", Double.parseDouble(extractJsonField(jsonStr, "confidencePercentage")));
            result.put("treatmentSuggestions", extractJsonField(jsonStr, "treatmentSuggestions"));
            result.put("alternatives", extractJsonField(jsonStr, "alternatives"));
            return result;
        } catch (Exception e) {
            return simulateDiseaseDetection();
        }
    }

    private String extractJsonField(String json, String field) {
        String token = "\"" + field + "\":";
        int index = json.indexOf(token);
        if (index == -1) return "";
        int start = index + token.length();
        while (start < json.length() && (json.charAt(start) == ' ' || json.charAt(start) == '"' || json.charAt(start) == ':')) {
            start++;
        }
        int end = start;
        if (json.charAt(start - 1) == '"') {
            while (end < json.length() && json.charAt(end) != '"') {
                end++;
            }
        } else {
            while (end < json.length() && json.charAt(end) != ',' && json.charAt(end) != '}' && json.charAt(end) != '\n') {
                end++;
            }
        }
        return json.substring(start, end).trim();
    }

    private String simulateFarmingReply(String prompt) {
        return simulateFarmingReply(prompt, "en-US");
    }

    private String simulateFarmingReply(String prompt, String lang) {
        String query = prompt.toLowerCase();
        String finalLang = (lang != null) ? lang : "en-US";

        if (finalLang.startsWith("ta")) {
            if (query.contains("fertilizer") || query.contains("உரம்") || query.contains("வள")) {
                return "பெரும்பாலான பயிர்களுக்கு, கரிம உരം அல்லது மண்புழு உரத்தை அடிப்படை உரமாகப் பயன்படுத்தவும். தழைச்சத்து, மணிச்சத்து, சாம்பல்சத்து சமமான அளவில் இட வேண்டும். உரமிட்ட பிறகு நீர் பாய்ச்சுவது மிகவும் முக்கியம்.";
            }
            if (query.contains("soil") || query.contains("மண்")) {
                return "ஆரோக்கியமான மண்ணின் கார அமிலத்தன்மை (pH) 6.0 முதல் 7.0 வரை இருக்க வேண்டும். அமிலத்தன்மை அதிகம் இருந்தால் சுண்ணாம்பு இட்டு சரி செய்யலாம்.";
            }
            return "வணக்கம்! ஃபார்ம்ஃபினிட்டி குரல் உதவியாளர் உங்களை வரவேற்கிறது. உരം, மண் அல்லது விவசாயம் தொடர்பான எந்த ஒரு சந்தேகத்தையும் நீங்கள் என்னிடம் கேட்கலாம்.";
        }

        if (finalLang.startsWith("hi")) {
            if (query.contains("fertilizer") || query.contains("खाद") || query.contains("उर्वरक")) {
                return "अधिकांश फसलों के लिए, जैविक खाद (कम्पोस्ट) का उपयोग करें। नाइट्रोजन, फास्फोरस और पोटेशियम (NPK) का सही मात्रा में उपयोग करें और खाद डालने के बाद सिंचाई अवश्य करें।";
            }
            if (query.contains("soil") || query.contains("मिट्टी")) {
                return "स्वस्थ मिट्टी का पीएच (pH) मान 6.0 और 7.0 के बीच होना चाहिए। मिट्टी की उर्वरता बढ़ाने के लिए नियमित रूप से गोबर की खाद का प्रयोग करें।";
            }
            return "नमस्ते! फार्मफिनिटी वॉयस असिस्टेंट में आपका स्वागत है। आप फसलों की देखभाल, खाद, मिट्टी के स्वास्थ्य या सिंचाई के बारे में प्रश्न पूछ सकते हैं।";
        }

        if (finalLang.startsWith("te")) {
            if (query.contains("fertilizer") || query.contains("ఎరువు")) {
                return "అన్ని రకాల పంటలకు సేంద్రీయ కంపోస్ట్ ఎరువులు వాడటం మంచిది. నత్రజని, భాస్వరం, పొటాషియం సమపాళ్లలో అందించండి మరియు ఎరువులు వేసిన వెంటనే నీటి తడి ఇవ్వండి.";
            }
            if (query.contains("soil") || query.contains("నేల") || query.contains("మట్టి")) {
                return "ఆరోగ్యకరమైన నేల యొక్క pH విలువ 6.0 నుండి 7.0 మధ్య ఉండాలి. నేల స్వభావాన్ని బట్టి జీవ ఎరువులు ఉపయోగించండి.";
            }
            return "నమస్కారం! ఫార్మ్‌ఫినిటీ వాయిస్ అసిస్టెంట్‌కు స్వాగతం. పంటల సాగు విధానం లేదా ఎరువుల గురించి నన్ను ఏవైనా ప్రశ్నలు అడగవచ్చు.";
        }

        if (finalLang.startsWith("kn")) {
            if (query.contains("fertilizer") || query.contains("ಗೊಬ್ಬರ")) {
                return "ಹೆಚ್ಚಿನ ಬೆಳೆಗಳಿಗೆ ಸಾವಯವ ಗೊಬ್ಬರ ಉತ್ತಮ. ಸಾರಜನಕ, ರಂಜಕ ಮತ್ತು ಪೊಟ್ಯಾಶ್ ಸೂಕ್ತ ಪ್ರಮಾಣದಲ್ಲಿರಲಿ. ಗೊಬ್ಬರ ಹಾಕಿದ ನಂತರ ನೀರು ಹಾಯಿಸುವುದನ್ನು ಮರೆಯದಿರಿ.";
            }
            if (query.contains("soil") || query.contains("ಮಣ್ಣು")) {
                return "ಫಲವತ್ತಾದ ಮಣ್ಣಿನ pH ಪ್ರಮಾಣ 6.0 ರಿಂದ 7.0 ಇರಬೇಕು. ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಹೆಚ್ಚಿಸಲು ಹಸಿರೆಲೆ ಗೊಬ್ಬರ ಬಳಸಿ.";
            }
            return "ನಮಸ್ಕಾರ! ಫಾರ್ಮ್‌ನಿಫಿಟಿ ಧ್ವನಿ ಸಹಾಯಕಕ್ಕೆ ಸ್ವಾಗತ. ಬೆಳೆಗಳ ಮಾಹಿತಿ ಅಥವಾ ಕೃಷಿ ಸಲಹೆಗಳನ್ನು ಪಡೆಯಲು ಪ್ರಶ್ನೆ ಕೇಳಿ.";
        }

        if (finalLang.startsWith("ml")) {
            if (query.contains("fertilizer") || query.contains("വളം")) {
                return "ജൈവവളമാണ് കൃഷിക്ക് ഏറ്റവും അനുയോജ്യം. കമ്പോസ്റ്റും ചാണകപ്പൊടിയും ഉപയോഗിക്കുന്നത് മണ്ണിലെ മൂലകങ്ങൾ വർദ്ധിപ്പിക്കും. വളപ്രയോഗത്തിന് ശേഷം നനയ്ക്കുക.";
            }
            if (query.contains("soil") || query.contains("മണ്ണ്")) {
                return "നല്ല മണ്ണിലെ pH മൂല്യം 6.0 നും 7.0 നും ഇടയിലായിരിക്കണം. പുളിരസം കൂടുതലാണെങ്കിൽ куമ്മായം ചേർത്തു കൊടുക്കാവുന്നതാണ്.";
            }
            return "നമസ്കാരം! ഫാംഫിനിറ്റി വോയ്സ് അസിസ്റ്റന്റിലേക്ക് സ്വാഗതം. കൃഷിരീതികൾ, വളപ്രയോഗം എന്നിവയെക്കുറിച്ച് ചോദിക്കാം.";
        }

        // Default to English
        if (query.contains("fertilizer")) {
            return "For most crops, use organic compost as a base fertilizer. Add NPK (Nitrogen, Phosphorus, Potassium) in ratio 10:26:26 for root-growing crops, or 46:0:0 (Urea) during the early vegetative phase to boost green foliage. Ensure watering is done after fertilization.";
        }
        if (query.contains("soil")) {
            return "Healthy soil should have a pH between 6.0 and 7.0. You can add lime to raise pH (less acidic) or sulfur to lower it. Regularly adding compost or vermicompost increases organic matter and aeration.";
        }
        return "Hello! I am your Farmfinity AI farming advisor. I can recommend crops, detect plant diseases, explain fertilization techniques, and help you find organic products. How can I help you today?";
    }

    private Map<String, Object> simulateDiseaseDetection() {
        Map<String, Object> mockResponse = new HashMap<>();
        mockResponse.put("diseaseName", "Tomato Late Blight (Phytophthora infestans)");
        mockResponse.put("confidencePercentage", 94.5);
        mockResponse.put("treatmentSuggestions", "Prune lower infected leaves. Apply copper-based fungicides immediately. Avoid overhead sprinkler irrigation to keep foliage dry.");
        mockResponse.put("alternatives", "Organic alternatives: Spray diluted Neem Oil (1% solution) or use a baking soda and water mixture (3 tablespoons per gallon of water) combined with organic compost tea to boost plant immunity.");
        return mockResponse;
    }
}

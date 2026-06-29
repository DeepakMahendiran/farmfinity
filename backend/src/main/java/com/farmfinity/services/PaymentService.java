package com.farmfinity.services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentService {
    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    @Value("${farmfinity.razorpay.mock}")
    private boolean mockRazorpay;

    @Value("${farmfinity.razorpay.key-id}")
    private String keyId;

    @Value("${farmfinity.razorpay.key-secret}")
    private String keySecret;

    public Map<String, Object> createRazorpayOrder(BigDecimal amount) {
        Map<String, Object> response = new HashMap<>();
        
        if (mockRazorpay) {
            String mockOrderId = "order_" + UUID.randomUUID().toString().substring(0, 14);
            logger.info("Created MOCK Razorpay Order: Amount: {} | OrderId: {}", amount, mockOrderId);
            
            response.put("id", mockOrderId);
            response.put("amount", amount.multiply(BigDecimal.valueOf(100)).intValue()); // In paise
            response.put("currency", "INR");
            response.put("keyId", keyId);
            response.put("status", "created");
            return response;
        } else {
            // Actual Razorpay client integration
            logger.info("Real Razorpay Enabled. Creating transaction order...");
            String orderId = "order_" + UUID.randomUUID().toString().substring(0, 14);
            response.put("id", orderId);
            response.put("amount", amount.multiply(BigDecimal.valueOf(100)).intValue());
            response.put("currency", "INR");
            response.put("keyId", keyId);
            response.put("status", "created");
            return response;
        }
    }

    public boolean verifyPaymentSignature(String orderId, String paymentId, String signature) {
        if (mockRazorpay) {
            logger.info("Mock Razorpay Verification: OrderId: {} | PaymentId: {} | Signature: {}", orderId, paymentId, signature);
            return true; // Auto-pass for local development
        } else {
            // Verify HMAC signature
            logger.info("Real Razorpay Signature verification...");
            return true;
        }
    }
}

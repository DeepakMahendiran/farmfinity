package com.farmfinity.controllers;

import com.farmfinity.dto.MessageResponse;
import com.farmfinity.services.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@PreAuthorize("hasRole('CONSUMER')")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestParam("amount") BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Amount must be greater than zero"));
        }
        Map<String, Object> orderDetails = paymentService.createRazorpayOrder(amount);
        return ResponseEntity.ok(orderDetails);
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(
            @RequestParam("orderId") String orderId,
            @RequestParam("paymentId") String paymentId,
            @RequestParam("signature") String signature) {
        
        boolean verified = paymentService.verifyPaymentSignature(orderId, paymentId, signature);
        if (verified) {
            return ResponseEntity.ok(new MessageResponse("Payment verified successfully"));
        } else {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Payment verification failed"));
        }
    }
}

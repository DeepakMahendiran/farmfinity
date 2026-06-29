package com.farmfinity.controllers;

import com.farmfinity.dto.MessageResponse;
import com.farmfinity.dto.ReviewRequest;
import com.farmfinity.entities.Order;
import com.farmfinity.entities.Product;
import com.farmfinity.entities.Review;
import com.farmfinity.entities.User;
import com.farmfinity.repositories.OrderRepository;
import com.farmfinity.repositories.ProductRepository;
import com.farmfinity.repositories.ReviewRepository;
import com.farmfinity.repositories.UserRepository;
import com.farmfinity.security.UserDetailsImpl;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    private User getAuthenticatedUser() {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    // Submit Review (Consumer only, after order delivery)
    @PostMapping
    @PreAuthorize("hasRole('CONSUMER')")
    @Transactional
    public ResponseEntity<?> submitReview(@Valid @RequestBody ReviewRequest request) {
        User consumer = getAuthenticatedUser();
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getConsumer().getId().equals(consumer.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: You can only review your own orders"));
        }

        if (!"DELIVERED".equalsIgnoreCase(order.getStatus().name())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: You can only review completed/delivered orders"));
        }

        Review review = Review.builder()
                .order(order)
                .author(consumer)
                .targetUser(order.getFarmer())
                .rating(request.getRating())
                .comment(request.getComment())
                .createdAt(LocalDateTime.now())
                .build();

        reviewRepository.save(review);

        // Recalculate and update rating for farmer's products
        List<Review> reviewsForFarmer = reviewRepository.findByTargetUserId(order.getFarmer().getId());
        double avgRating = reviewsForFarmer.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
        
        // Round to 1 decimal
        avgRating = Math.round(avgRating * 10.0) / 10.0;

        List<Product> products = productRepository.findByFarmerId(order.getFarmer().getId());
        for (Product product : products) {
            product.setRating(avgRating);
            productRepository.save(product);
        }

        return ResponseEntity.ok(new MessageResponse("Review submitted successfully! Recalculated farmer rating: " + avgRating));
    }

    // Get reviews of a specific Farmer
    @GetMapping("/farmer/{farmerId}")
    public ResponseEntity<List<Review>> getFarmerReviews(@PathVariable Long farmerId) {
        List<Review> reviews = reviewRepository.findByTargetUserId(farmerId);
        return ResponseEntity.ok(reviews);
    }
}

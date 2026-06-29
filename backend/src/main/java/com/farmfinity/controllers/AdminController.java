package com.farmfinity.controllers;

import com.farmfinity.dto.MessageResponse;
import com.farmfinity.entities.Order;
import com.farmfinity.entities.User;
import com.farmfinity.entities.UserRole;
import com.farmfinity.repositories.OrderRepository;
import com.farmfinity.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    // List all users
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userRepository.findAll();
        // Mask passwords
        users.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(users);
    }

    // Verify a Farmer
    @PutMapping("/users/{id}/verify")
    public ResponseEntity<?> verifyFarmer(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != UserRole.ROLE_FARMER) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Only farmers can be verified"));
        }

        user.setIsVerified(true);
        userRepository.save(user);
        return ResponseEntity.ok(new MessageResponse("Farmer " + user.getName() + " verified successfully!"));
    }

    // Suspend/Delete User
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> suspendUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() == UserRole.ROLE_ADMIN) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Admin accounts cannot be suspended"));
        }

        userRepository.delete(user);
        return ResponseEntity.ok(new MessageResponse("User account suspended and deleted from the platform."));
    }

    // Platform Analytics Dashboard
    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        long totalUsers = userRepository.count();
        long totalFarmers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == UserRole.ROLE_FARMER)
                .count();
        
        List<Order> orders = orderRepository.findAll();
        long totalOrders = orders.size();

        BigDecimal revenue = orders.stream()
                .filter(o -> "PAID".equalsIgnoreCase(o.getPaymentStatus()) || "DELIVERED".equalsIgnoreCase(o.getStatus().name()))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalUsers", totalUsers);
        analytics.put("totalFarmers", totalFarmers);
        analytics.put("totalOrders", totalOrders);
        analytics.put("totalRevenue", revenue);

        return ResponseEntity.ok(analytics);
    }
}

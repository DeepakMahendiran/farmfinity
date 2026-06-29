package com.farmfinity.controllers;

import com.farmfinity.entities.User;
import com.farmfinity.entities.UserRole;
import com.farmfinity.repositories.UserRepository;
import com.farmfinity.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    private User getAuthenticatedUser() {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found in database"));
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        User user = getAuthenticatedUser();
        // Mask password for safety
        user.setPassword(null);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody User updatedDetails) {
        User user = getAuthenticatedUser();

        if (updatedDetails.getName() != null && !updatedDetails.getName().isBlank()) {
            user.setName(updatedDetails.getName());
        }
        if (updatedDetails.getPhone() != null) {
            user.setPhone(updatedDetails.getPhone());
        }
        if (updatedDetails.getAddress() != null) {
            user.setAddress(updatedDetails.getAddress());
        }
        if (updatedDetails.getLatitude() != null) {
            user.setLatitude(updatedDetails.getLatitude());
        }
        if (updatedDetails.getLongitude() != null) {
            user.setLongitude(updatedDetails.getLongitude());
        }
        if (updatedDetails.getLanguage() != null) {
            user.setLanguage(updatedDetails.getLanguage());
        }

        userRepository.save(user);
        user.setPassword(null);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/role/{roleName}")
    public ResponseEntity<?> getUsersByRole(@PathVariable String roleName) {
        UserRole targetRole;
        try {
            targetRole = UserRole.valueOf("ROLE_" + roleName.toUpperCase());
        } catch (IllegalArgumentException e) {
            try {
                targetRole = UserRole.valueOf(roleName.toUpperCase());
            } catch (IllegalArgumentException ex) {
                return ResponseEntity.badRequest().body("Invalid role parameter");
            }
        }
        
        List<User> users = userRepository.findByRole(targetRole);
        users.forEach(u -> u.setPassword(null)); // Mask passwords
        return ResponseEntity.ok(users);
    }
}

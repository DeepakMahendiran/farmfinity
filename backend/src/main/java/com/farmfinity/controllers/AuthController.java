package com.farmfinity.controllers;

import com.farmfinity.dto.JwtResponse;
import com.farmfinity.dto.LoginRequest;
import com.farmfinity.dto.MessageResponse;
import com.farmfinity.dto.SignupRequest;
import com.farmfinity.entities.User;
import com.farmfinity.entities.UserRole;
import com.farmfinity.repositories.UserRepository;
import com.farmfinity.security.JwtUtils;
import com.farmfinity.security.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.farmfinity.services.ProductSeedingService;
import java.time.LocalDateTime;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private ProductSeedingService productSeedingService;


    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();        
        String role = userDetails.getAuthorities().iterator().next().getAuthority();

        if ("ROLE_FARMER".equals(role)) {
            userRepository.findById(userDetails.getId()).ifPresent(user -> {
                productSeedingService.seedFarmerProductsIfEmpty(user);
            });
        }

        return ResponseEntity.ok(new JwtResponse(
                jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                role,
                userDetails.getName(),
                userDetails.getPhone(),
                userDetails.getAddress(),
                userDetails.getLatitude(),
                userDetails.getLongitude(),
                userDetails.getIsVerified(),
                userDetails.getLanguage()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.findByEmail(signUpRequest.getEmail()).isPresent()) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Email is already in use!"));
        }

        // Determine Role
        UserRole userRole;
        String reqRole = signUpRequest.getRole().toUpperCase();
        if ("FARMER".equals(reqRole) || "ROLE_FARMER".equals(reqRole)) {
            userRole = UserRole.ROLE_FARMER;
        } else if ("ADMIN".equals(reqRole) || "ROLE_ADMIN".equals(reqRole)) {
            userRole = UserRole.ROLE_ADMIN;
        } else {
            userRole = UserRole.ROLE_CONSUMER;
        }

        // Auto-verify all roles (Consumer, Farmer, Admin) on signup for ease of testing
        boolean startVerified = true;

        // Create new user's account
        User user = User.builder()
                .email(signUpRequest.getEmail())
                .password(encoder.encode(signUpRequest.getPassword()))
                .name(signUpRequest.getName())
                .phone(signUpRequest.getPhone())
                .address(signUpRequest.getAddress())
                .latitude(signUpRequest.getLatitude() != null ? signUpRequest.getLatitude() : 0.0)
                .longitude(signUpRequest.getLongitude() != null ? signUpRequest.getLongitude() : 0.0)
                .role(userRole)
                .isVerified(startVerified)
                .createdAt(LocalDateTime.now())
                .build();

        User savedUser = userRepository.save(user);

        if (userRole == UserRole.ROLE_FARMER) {
            productSeedingService.seedFarmerProductsIfEmpty(savedUser);
        }

        return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
    }

    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationExceptions(org.springframework.web.bind.MethodArgumentNotValidException ex) {
        String errorMessage = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .collect(Collectors.joining(". "));
        return ResponseEntity.badRequest().body(new MessageResponse(errorMessage));
    }
}

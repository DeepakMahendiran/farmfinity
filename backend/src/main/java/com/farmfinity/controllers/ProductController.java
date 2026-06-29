package com.farmfinity.controllers;

import com.farmfinity.dto.MessageResponse;
import com.farmfinity.dto.ProductResponse;
import com.farmfinity.entities.*;
import com.farmfinity.repositories.ProductImageRepository;
import com.farmfinity.repositories.ProductRepository;
import com.farmfinity.repositories.UserRepository;
import com.farmfinity.security.UserDetailsImpl;
import com.farmfinity.services.ImageUploadService;
import com.farmfinity.services.ProductSeedingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductImageRepository productImageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ImageUploadService imageUploadService;

    @Autowired
    private ProductSeedingService productSeedingService;


    private User getAuthenticatedUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof String) {
            throw new RuntimeException("User not authenticated");
        }
        UserDetailsImpl userPrincipal = (UserDetailsImpl) principal;
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    // Serve local images
    @GetMapping("/images/{filename}")
    public ResponseEntity<byte[]> serveImage(@PathVariable String filename) {
        try {
            byte[] image = imageUploadService.loadImage(filename);
            HttpHeaders headers = new HttpHeaders();
            if (filename.toLowerCase().endsWith(".png")) {
                headers.setContentType(MediaType.IMAGE_PNG);
            } else if (filename.toLowerCase().endsWith(".gif")) {
                headers.setContentType(MediaType.IMAGE_GIF);
            } else {
                headers.setContentType(MediaType.IMAGE_JPEG);
            }
            return new ResponseEntity<>(image, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Create Product (Farmers only)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> createProduct(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("category") ProductCategory category,
            @RequestParam("pricePerUnit") BigDecimal pricePerUnit,
            @RequestParam("unit") String unit,
            @RequestParam("stockQuantity") Double stockQuantity,
            @RequestParam(value = "files", required = false) MultipartFile[] files) {

        User farmer = getAuthenticatedUser();
        
        Product product = Product.builder()
                .farmer(farmer)
                .name(name)
                .description(description)
                .category(category)
                .pricePerUnit(pricePerUnit)
                .unit(unit)
                .stockQuantity(stockQuantity)
                .rating(0.0)
                .createdAt(LocalDateTime.now())
                .images(new ArrayList<>())
                .build();

        if (files != null && files.length > 0) {
            for (MultipartFile file : files) {
                if (!file.isEmpty()) {
                    String imageUrl = imageUploadService.uploadImage(file);
                    ProductImage img = ProductImage.builder()
                            .product(product)
                            .imageUrl(imageUrl)
                            .build();
                    product.getImages().add(img);
                }
            }
        }

        Product savedProduct = productRepository.save(product);
        return ResponseEntity.ok(savedProduct);
    }

    // Update Product (Farmers only)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("category") ProductCategory category,
            @RequestParam("pricePerUnit") BigDecimal pricePerUnit,
            @RequestParam("unit") String unit,
            @RequestParam("stockQuantity") Double stockQuantity,
            @RequestParam(value = "files", required = false) MultipartFile[] files) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        User farmer = getAuthenticatedUser();
        if (!product.getFarmer().getId().equals(farmer.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new MessageResponse("Error: You can only edit your own products"));
        }

        product.setName(name);
        product.setDescription(description);
        product.setCategory(category);
        product.setPricePerUnit(pricePerUnit);
        product.setUnit(unit);
        product.setStockQuantity(stockQuantity);

        if (files != null && files.length > 0) {
            product.getImages().clear();

            for (MultipartFile file : files) {
                if (!file.isEmpty()) {
                    String imageUrl = imageUploadService.uploadImage(file);
                    ProductImage img = ProductImage.builder()
                            .product(product)
                            .imageUrl(imageUrl)
                            .build();
                    product.getImages().add(img);
                }
            }
        }

        Product updatedProduct = productRepository.save(product);
        return ResponseEntity.ok(updatedProduct);
    }

    // Delete Product
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('FARMER') or hasRole('ADMIN')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        User user = getAuthenticatedUser();
        if (user.getRole() == UserRole.ROLE_FARMER && !product.getFarmer().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new MessageResponse("Error: You can only delete your own products"));
        }

        productRepository.delete(product);
        return ResponseEntity.ok(new MessageResponse("Product deleted successfully"));
    }

    // Get Single Product details
    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id,
                                            @RequestParam(value = "lat", required = false) Double lat,
                                            @RequestParam(value = "lng", required = false) Double lng) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        Double distance = null;
        if (lat != null && lng != null && product.getFarmer().getLatitude() != null && product.getFarmer().getLongitude() != null) {
            distance = calculateDistance(lat, lng, product.getFarmer().getLatitude(), product.getFarmer().getLongitude());
        }

        ProductResponse response = mapToProductResponse(product, distance);
        return ResponseEntity.ok(response);
    }

    // Marketplace Search & Proximity Filtering
    @GetMapping
    public ResponseEntity<List<ProductResponse>> getProducts(
            @RequestParam(value = "query", required = false) String query,
            @RequestParam(value = "category", required = false) ProductCategory category,
            @RequestParam(value = "maxPrice", required = false) BigDecimal maxPrice,
            @RequestParam(value = "lat", required = false) Double lat,
            @RequestParam(value = "lng", required = false) Double lng,
            @RequestParam(value = "maxDistance", required = false) Double maxDistance) {

        List<Product> products;
        if (query != null && !query.isBlank()) {
            products = productRepository.searchProducts(query);
        } else {
            products = productRepository.findAll();
        }

        // Apply filters
        List<ProductResponse> filtered = products.stream()
                .filter(p -> category == null || p.getCategory() == category)
                .filter(p -> maxPrice == null || p.getPricePerUnit().compareTo(maxPrice) <= 0)
                .map(p -> {
                    Double dist = null;
                    if (lat != null && lng != null && p.getFarmer().getLatitude() != null && p.getFarmer().getLongitude() != null) {
                        dist = calculateDistance(lat, lng, p.getFarmer().getLatitude(), p.getFarmer().getLongitude());
                    }
                    return mapToProductResponse(p, dist);
                })
                .filter(pr -> {
                    if (lat != null && lng != null) {
                        double limit = maxDistance != null ? maxDistance : 50.0;
                        return pr.getDistance() != null && pr.getDistance() <= limit;
                    }
                    return true;
                })
                .collect(Collectors.toList());

        // Sort by distance (if coordinates are provided)
        if (lat != null && lng != null) {
            filtered.sort(Comparator.comparing(ProductResponse::getDistance, Comparator.nullsLast(Double::compareTo)));
        } else {
            filtered.sort((p1, p2) -> p2.getCreatedAt().compareTo(p1.getCreatedAt())); // Default newest first
        }

        return ResponseEntity.ok(filtered);
    }

    // Get Farmer's own products
    @GetMapping("/farmer")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<List<Product>> getFarmerProducts() {
        User farmer = getAuthenticatedUser();
        productSeedingService.seedFarmerProductsIfEmpty(farmer);
        List<Product> products = productRepository.findByFarmerId(farmer.getId());
        return ResponseEntity.ok(products);
    }

    // Haversine distance calculator
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Radius of earth in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private ProductResponse mapToProductResponse(Product product, Double distance) {
        User farmer = product.getFarmer();
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .category(product.getCategory())
                .pricePerUnit(product.getPricePerUnit())
                .unit(product.getUnit())
                .stockQuantity(product.getStockQuantity())
                .rating(product.getRating())
                .images(product.getImages())
                .farmerId(farmer.getId())
                .farmerName(farmer.getName())
                .farmerPhone(farmer.getPhone())
                .farmerAddress(farmer.getAddress())
                .farmerLat(farmer.getLatitude())
                .farmerLng(farmer.getLongitude())
                .farmerVerified(farmer.getIsVerified())
                .distance(distance != null ? Math.round(distance * 10.0) / 10.0 : null) // round to 1 decimal place
                .createdAt(product.getCreatedAt())
                .build();
    }
}

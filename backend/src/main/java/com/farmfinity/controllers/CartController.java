package com.farmfinity.controllers;

import com.farmfinity.dto.CartItemRequest;
import com.farmfinity.dto.MessageResponse;
import com.farmfinity.entities.CartItem;
import com.farmfinity.entities.Product;
import com.farmfinity.entities.User;
import com.farmfinity.repositories.CartItemRepository;
import com.farmfinity.repositories.ProductRepository;
import com.farmfinity.repositories.UserRepository;
import com.farmfinity.security.UserDetailsImpl;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/cart")
@PreAuthorize("hasRole('CONSUMER')")
public class CartController {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    private User getAuthenticatedUser() {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    // Get all items in current user's cart
    @GetMapping
    public ResponseEntity<List<CartItem>> getCart() {
        User user = getAuthenticatedUser();
        List<CartItem> items = cartItemRepository.findByUserId(user.getId());
        return ResponseEntity.ok(items);
    }

    // Add item to cart
    @PostMapping
    public ResponseEntity<?> addToCart(@Valid @RequestBody CartItemRequest request) {
        User user = getAuthenticatedUser();
        
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (product.getStockQuantity() < request.getQuantity()) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Error: Insufficient stock available"));
        }

        Optional<CartItem> existingItemOpt = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId());
        
        CartItem cartItem;
        if (existingItemOpt.isPresent()) {
            cartItem = existingItemOpt.get();
            double newQuantity = cartItem.getQuantity() + request.getQuantity();
            if (product.getStockQuantity() < newQuantity) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Error: Combined quantity exceeds available stock"));
            }
            cartItem.setQuantity(newQuantity);
        } else {
            cartItem = CartItem.builder()
                    .user(user)
                    .product(product)
                    .quantity(request.getQuantity())
                    .build();
        }

        cartItemRepository.save(cartItem);
        return ResponseEntity.ok(new MessageResponse("Item added to cart successfully"));
    }

    // Update quantity of an item in cart
    @PutMapping("/{itemId}")
    public ResponseEntity<?> updateCartItemQuantity(@PathVariable Long itemId, @RequestParam("quantity") Double quantity) {
        if (quantity <= 0) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Quantity must be greater than zero"));
        }

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        User user = getAuthenticatedUser();
        if (!item.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: Unauthorized access"));
        }

        if (item.getProduct().getStockQuantity() < quantity) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Error: Insufficient stock available"));
        }

        item.setQuantity(quantity);
        cartItemRepository.save(item);
        return ResponseEntity.ok(new MessageResponse("Cart item updated successfully"));
    }

    // Remove item from cart
    @DeleteMapping("/{itemId}")
    public ResponseEntity<?> removeFromCart(@PathVariable Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        User user = getAuthenticatedUser();
        if (!item.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: Unauthorized access"));
        }

        cartItemRepository.delete(item);
        return ResponseEntity.ok(new MessageResponse("Item removed from cart"));
    }

    // Clear cart
    @DeleteMapping("/clear")
    @Transactional
    public ResponseEntity<?> clearCart() {
        User user = getAuthenticatedUser();
        cartItemRepository.deleteByUserId(user.getId());
        return ResponseEntity.ok(new MessageResponse("Cart cleared successfully"));
    }
}

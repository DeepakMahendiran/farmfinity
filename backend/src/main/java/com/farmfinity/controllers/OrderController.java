package com.farmfinity.controllers;

import com.farmfinity.dto.MessageResponse;
import com.farmfinity.dto.OrderRequest;
import com.farmfinity.entities.*;
import com.farmfinity.repositories.*;
import com.farmfinity.security.UserDetailsImpl;
import com.farmfinity.services.NotificationService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    private User getAuthenticatedUser() {
        UserDetailsImpl userPrincipal = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    // Place Order from Cart (Consumer only)
    @PostMapping
    @PreAuthorize("hasRole('CONSUMER')")
    @Transactional
    public ResponseEntity<?> placeOrder(@Valid @RequestBody OrderRequest request) {
        User consumer = getAuthenticatedUser();
        List<CartItem> cartItems = cartItemRepository.findByUserId(consumer.getId());

        if (cartItems.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Cart is empty"));
        }

        // Group cart items by Farmer
        Map<User, List<CartItem>> itemsByFarmer = cartItems.stream()
                .collect(Collectors.groupingBy(item -> item.getProduct().getFarmer()));

        List<Order> placedOrders = new ArrayList<>();

        for (Map.Entry<User, List<CartItem>> entry : itemsByFarmer.entrySet()) {
            User farmer = entry.getKey();
            List<CartItem> farmerItems = entry.getValue();

            // Verify if farmer is nearby (within 50km)
            double distance = calculateDistance(
                    request.getDeliveryLat() != null ? request.getDeliveryLat() : (consumer.getLatitude() != null ? consumer.getLatitude() : 0.0),
                    request.getDeliveryLng() != null ? request.getDeliveryLng() : (consumer.getLongitude() != null ? consumer.getLongitude() : 0.0),
                    farmer.getLatitude() != null ? farmer.getLatitude() : 0.0,
                    farmer.getLongitude() != null ? farmer.getLongitude() : 0.0
            );
            if (distance > 50.0) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Error: Farmer " + farmer.getName() + " is too far away (" + Math.round(distance * 10.0)/10.0 + " km). Maximum delivery range is 50 km."));
            }

            BigDecimal subtotal = BigDecimal.ZERO;
            for (CartItem item : farmerItems) {
                BigDecimal itemPrice = item.getProduct().getPricePerUnit();
                BigDecimal qty = BigDecimal.valueOf(item.getQuantity());
                subtotal = subtotal.add(itemPrice.multiply(qty));

                // Verify and deduct stock
                Product product = item.getProduct();
                if (product.getStockQuantity() < item.getQuantity()) {
                    return ResponseEntity.badRequest()
                            .body(new MessageResponse("Error: Insufficient stock for product " + product.getName()));
                }
                product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
                productRepository.save(product);
            }

            // Calculate delivery details
            DeliveryMethod method = DeliveryMethod.valueOf(request.getDeliveryMethod().toUpperCase());
            BigDecimal deliveryFee = method == DeliveryMethod.SELF_DELIVERY ? BigDecimal.valueOf(50) : BigDecimal.ZERO; // Flat 50 INR

            Order order = Order.builder()
                    .consumer(consumer)
                    .farmer(farmer)
                    .totalAmount(subtotal.add(deliveryFee))
                    .deliveryFee(deliveryFee)
                    .status(OrderStatus.PENDING)
                    .deliveryMethod(method)
                    .deliveryAddress(request.getDeliveryAddress() != null ? request.getDeliveryAddress() : consumer.getAddress())
                    .deliveryLat(request.getDeliveryLat() != null ? request.getDeliveryLat() : consumer.getLatitude())
                    .deliveryLng(request.getDeliveryLng() != null ? request.getDeliveryLng() : consumer.getLongitude())
                    .paymentId(request.getPaymentId())
                    .paymentStatus(request.getPaymentStatus().toUpperCase())
                    .createdAt(LocalDateTime.now())
                    .build();

            Order savedOrder = orderRepository.save(order);

            // Create order items mapping
            List<OrderItem> orderItems = new ArrayList<>();
            for (CartItem item : farmerItems) {
                OrderItem orderItem = OrderItem.builder()
                        .order(savedOrder)
                        .product(item.getProduct())
                        .quantity(item.getQuantity())
                        .priceAtPurchase(item.getProduct().getPricePerUnit())
                        .build();
                orderItems.add(orderItem);
            }
            savedOrder.setItems(orderItems);
            orderRepository.save(savedOrder);
            placedOrders.add(savedOrder);

            // Send notification to Farmer
            notificationService.sendNotification(
                    farmer,
                    "New Order Received!",
                    "You have a new order (ID: " + savedOrder.getId() + ") from " + consumer.getName() + " for amount ₹" + savedOrder.getTotalAmount()
            );
        }

        // Clear Cart
        cartItemRepository.deleteByUserId(consumer.getId());

        // Send notification to Consumer
        notificationService.sendNotification(
                consumer,
                "Order Placed Successfully!",
                "Your order has been placed. Total orders created: " + placedOrders.size()
        );

        return ResponseEntity.ok(placedOrders);
    }

    // Get order history for Consumer
    @GetMapping("/consumer")
    @PreAuthorize("hasRole('CONSUMER')")
    public ResponseEntity<List<Order>> getConsumerOrders() {
        User consumer = getAuthenticatedUser();
        List<Order> orders = orderRepository.findByConsumerIdOrderByCreatedAtDesc(consumer.getId());
        return ResponseEntity.ok(orders);
    }

    // Get incoming orders for Farmer
    @GetMapping("/farmer")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<List<Order>> getFarmerOrders() {
        User farmer = getAuthenticatedUser();
        List<Order> orders = orderRepository.findByFarmerIdOrderByCreatedAtDesc(farmer.getId());
        return ResponseEntity.ok(orders);
    }

    // Get Order Details by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        User user = getAuthenticatedUser();
        // Allow access only to consumer, farmer of this order, or admin
        if (user.getRole() != UserRole.ROLE_ADMIN && 
            !order.getConsumer().getId().equals(user.getId()) && 
            !order.getFarmer().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse("Error: Unauthorized access"));
        }

        return ResponseEntity.ok(order);
    }

    // Update Order Status (Farmer/Admin only)
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('FARMER') or hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestParam("status") OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        User user = getAuthenticatedUser();
        if (user.getRole() == UserRole.ROLE_FARMER && !order.getFarmer().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse("Error: Unauthorized access"));
        }

        OrderStatus oldStatus = order.getStatus();
        order.setStatus(status);

        if (status == OrderStatus.DELIVERED) {
            order.setPaymentStatus("PAID");
            
            // Notify Consumer
            notificationService.sendNotification(
                    order.getConsumer(),
                    "Order Delivered!",
                    "Your order (ID: " + order.getId() + ") from farmer " + order.getFarmer().getName() + " has been marked as delivered."
            );
        } else if (status == OrderStatus.CANCELLED && oldStatus != OrderStatus.CANCELLED) {
            // Restock items
            for (OrderItem item : order.getItems()) {
                Product product = item.getProduct();
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
            }
            order.setPaymentStatus("REFUNDED");

            // Notify Consumer
            notificationService.sendNotification(
                    order.getConsumer(),
                    "Order Cancelled",
                    "Your order (ID: " + order.getId() + ") has been cancelled and any payment will be refunded."
            );
        } else {
            // General notification
            notificationService.sendNotification(
                    order.getConsumer(),
                    "Order Status Update",
                    "Your order (ID: " + order.getId() + ") is now: " + status.name()
            );
        }

        orderRepository.save(order);
        return ResponseEntity.ok(order);
    }

    // Live Route Tracking coordinates simulator
    @GetMapping("/{id}/tracking")
    public ResponseEntity<?> getLiveTracking(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        User user = getAuthenticatedUser();
        if (!order.getConsumer().getId().equals(user.getId()) && !order.getFarmer().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse("Error: Unauthorized access"));
        }

        Double farmerLat = order.getFarmer().getLatitude();
        Double farmerLng = order.getFarmer().getLongitude();
        Double deliveryLat = order.getDeliveryLat();
        Double deliveryLng = order.getDeliveryLng();

        if (farmerLat == null || farmerLng == null || deliveryLat == null || deliveryLng == null) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Location coordinates not configured for route"));
        }

        Map<String, Object> tracking = new HashMap<>();
        tracking.put("orderId", order.getId());
        tracking.put("status", order.getStatus());
        tracking.put("farmerLocation", Map.of("lat", farmerLat, "lng", farmerLng));
        tracking.put("destinationLocation", Map.of("lat", deliveryLat, "lng", deliveryLng));

        // Simulate moving coordinate progress if OUT_FOR_DELIVERY
        if (order.getStatus() == OrderStatus.OUT_FOR_DELIVERY) {
            // We calculate a moving position based on timestamp simulator
            double progress = 0.45; // Default middle-ground progress
            
            // Linear interpolation of latitude/longitude
            double currentLat = farmerLat + (deliveryLat - farmerLat) * progress;
            double currentLng = farmerLng + (deliveryLng - farmerLng) * progress;
            
            tracking.put("currentLocation", Map.of("lat", currentLat, "lng", currentLng));
            tracking.put("progressPercentage", progress * 100);
            tracking.put("etaMinutes", 15);
        } else if (order.getStatus() == OrderStatus.DELIVERED) {
            tracking.put("currentLocation", Map.of("lat", deliveryLat, "lng", deliveryLng));
            tracking.put("progressPercentage", 100.0);
            tracking.put("etaMinutes", 0);
        } else {
            // Still packed or pending - courier is at farmer's location
            tracking.put("currentLocation", Map.of("lat", farmerLat, "lng", farmerLng));
            tracking.put("progressPercentage", 0.0);
            tracking.put("etaMinutes", 30);
        }

        return ResponseEntity.ok(tracking);
    }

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
}

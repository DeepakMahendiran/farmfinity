package com.farmfinity.repositories;

import com.farmfinity.entities.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByConsumerIdOrderByCreatedAtDesc(Long consumerId);
    List<Order> findByFarmerIdOrderByCreatedAtDesc(Long farmerId);
}

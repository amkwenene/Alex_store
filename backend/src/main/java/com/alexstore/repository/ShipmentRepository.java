package com.alexstore.repository;

import com.alexstore.entity.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {
    List<Shipment> findByOrderIdOrderByCreatedAtDesc(Long orderId);
}

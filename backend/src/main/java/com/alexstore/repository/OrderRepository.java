package com.alexstore.repository;

import com.alexstore.entity.Order;
import com.alexstore.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomerIdOrderByPlacedAtDesc(Long customerId);
    Optional<Order> findByOrderNumber(String orderNumber);
    Optional<Order> findByOrderNumberAndCustomerId(String orderNumber, Long customerId);
    List<Order> findAllByOrderByPlacedAtDesc();
    long countByStatus(OrderStatus status);

    @Query("select coalesce(sum(o.total), 0) from Order o where o.status in :statuses")
    BigDecimal totalRevenue(@Param("statuses") java.util.Collection<OrderStatus> statuses);
}

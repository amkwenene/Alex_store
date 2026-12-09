package com.alexstore.repository;

import com.alexstore.entity.OrderItem;
import com.alexstore.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrderIdOrderByIdAsc(Long orderId);

    @Query("select count(oi) > 0 from OrderItem oi where oi.order.customer.id = :customerId " +
            "and oi.product.id = :productId and oi.order.status = :status")
    boolean existsPurchase(@Param("customerId") Long customerId,
                           @Param("productId") Long productId,
                           @Param("status") OrderStatus status);

    @Query("select count(oi) from OrderItem oi where oi.order.id = :orderId")
    long countByOrderId(@Param("orderId") Long orderId);
}

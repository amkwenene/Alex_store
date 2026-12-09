package com.alexstore.dto;

import com.alexstore.enums.OrderStatus;
import com.alexstore.enums.PaymentProvider;
import com.alexstore.enums.PaymentStatus;
import com.alexstore.enums.Province;
import com.alexstore.enums.ShipmentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    public record CheckoutRequest(
            @NotNull Long addressId,
            @Size(max = 40) String couponCode,
            @NotNull PaymentProvider provider) {
    }

    public record CheckoutResponse(OrderDetailDto order, String message) {
    }

    public record OrderSummaryDto(
            Long id,
            String orderNumber,
            OrderStatus status,
            BigDecimal total,
            Instant placedAt,
            long itemCount,
            String previewName,
            String previewImage) {
    }

    public record OrderDetailDto(
            Long id,
            String orderNumber,
            OrderStatus status,
            Instant placedAt,
            BigDecimal subtotal,
            BigDecimal discount,
            BigDecimal deliveryFee,
            BigDecimal vatIncluded,
            BigDecimal total,
            List<OrderItemDto> items,
            List<PaymentDto> payments,
            List<ShipmentDto> shipments,
            ShippingSnapshotDto shipping) {
    }

    public record OrderItemDto(
            Long id,
            Long productId,
            String productName,
            String imageUrl,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal) {
    }

    public record PaymentDto(
            Long id,
            PaymentProvider provider,
            String transactionId,
            BigDecimal amount,
            PaymentStatus status,
            Instant createdAt,
            Instant paidAt) {
    }

    public record ShipmentDto(
            Long id,
            String carrier,
            String trackingNumber,
            ShipmentStatus status,
            Instant shippedAt,
            Instant deliveredAt) {
    }

    public record ShippingSnapshotDto(
            String name,
            String phone,
            String line1,
            String line2,
            String city,
            Province province,
            String postalCode) {
    }

    public record PayRequest(boolean success) {
    }

    public record PayResponse(boolean success, String message, OrderDetailDto order) {
    }
}

package com.alexstore.dto;

import com.alexstore.enums.CouponType;
import com.alexstore.enums.OrderStatus;
import com.alexstore.enums.ShipmentStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class AdminDtos {

    private AdminDtos() {
    }

    public record DashboardDto(
            long products,
            long lowStock,
            long orders,
            long pendingOrders,
            BigDecimal revenue,
            long customers,
            List<OrderDtos.OrderSummaryDto> recentOrders) {
    }

    public record InventoryRowDto(
            Long productId,
            String productName,
            String sku,
            Long categoryId,
            String categoryName,
            int quantity,
            int reservedQuantity,
            int available,
            int lowStockThreshold,
            boolean lowStock) {
    }

    public record InventoryUpdateRequest(@Min(0) int quantity, @Min(0) int lowStockThreshold) {
    }

    public record BulkInventoryRequest(@NotNull Long categoryId, @NotBlank String mode, @Min(0) int quantity) {
    }

    public record OrderStatusRequest(@NotNull OrderStatus status) {
    }

    public record ShipmentCreateRequest(
            @NotBlank @Size(max = 80) String carrier,
            @NotBlank @Size(max = 80) String trackingNumber) {
    }

    public record ShipmentStatusRequest(@NotNull ShipmentStatus status) {
    }

    public record CouponDto(
            Long id,
            String code,
            CouponType type,
            BigDecimal value,
            BigDecimal minOrderTotal,
            int maxUses,
            int usedCount,
            Instant startsAt,
            Instant expiresAt,
            boolean active) {
    }

    public record CouponRequest(
            @NotBlank @Size(max = 40) String code,
            @NotNull CouponType type,
            @NotNull @DecimalMin("0.01") BigDecimal value,
            @NotNull @DecimalMin("0") BigDecimal minOrderTotal,
            @Min(1) int maxUses,
            @NotNull Instant startsAt,
            @NotNull Instant expiresAt,
            boolean active) {
    }

    public record CouponValidationRequest(@NotBlank String code) {
    }

    public record CouponValidationDto(boolean valid, String message, String code, BigDecimal discount) {
    }
}

package com.alexstore.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {

    private CartDtos() {
    }

    public record CartItemDto(
            Long id,
            Long productId,
            String name,
            String slug,
            String imageUrl,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal,
            int availableStock,
            boolean inStock) {
    }

    public record CartDto(
            Long id,
            List<CartItemDto> items,
            int itemCount,
            BigDecimal subtotal,
            BigDecimal deliveryFee,
            BigDecimal total,
            BigDecimal vatIncluded,
            BigDecimal freeDeliveryThreshold,
            BigDecimal amountToFreeDelivery) {
    }

    public record AddCartItemRequest(@NotNull Long productId, @Min(1) int quantity) {
    }

    public record UpdateCartItemRequest(@Min(1) int quantity) {
    }
}

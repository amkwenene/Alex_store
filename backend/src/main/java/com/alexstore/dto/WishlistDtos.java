package com.alexstore.dto;

import java.math.BigDecimal;

public final class WishlistDtos {

    private WishlistDtos() {
    }

    public record WishlistItemDto(
            Long id,
            Long productId,
            String name,
            String slug,
            String imageUrl,
            BigDecimal price,
            BigDecimal compareAtPrice,
            boolean inStock) {
    }
}

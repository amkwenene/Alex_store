package com.alexstore.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public final class CatalogDtos {

    private CatalogDtos() {
    }

    public record CategoryDto(Long id, String name, String slug, Long parentId, String imageUrl, long productCount) {
    }

    public record ProductCardDto(
            Long id,
            String name,
            String slug,
            BigDecimal price,
            BigDecimal compareAtPrice,
            Integer discountPercent,
            String imageUrl,
            String brand,
            BigDecimal ratingAvg,
            int ratingCount,
            String categoryName,
            String categorySlug,
            int stock,
            boolean inStock,
            boolean lowStock) {
    }

    public record ProductDetailDto(
            Long id,
            String name,
            String slug,
            String description,
            BigDecimal price,
            BigDecimal compareAtPrice,
            Integer discountPercent,
            String imageUrl,
            String brand,
            BigDecimal ratingAvg,
            int ratingCount,
            Long categoryId,
            String categoryName,
            String categorySlug,
            String sku,
            int stock,
            boolean inStock,
            boolean lowStock) {
    }

    public record ProductRequest(
            @NotBlank @Size(max = 180) String name,
            @Size(max = 200) String slug,
            @Size(max = 4000) String description,
            @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal price,
            @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal compareAtPrice,
            @Size(max = 500) String imageUrl,
            @Size(max = 80) String brand,
            @NotNull Long categoryId,
            @NotBlank @Size(max = 40) String sku,
            @Min(0) int stock,
            @Min(0) int lowStockThreshold,
            boolean active) {
    }

    public record CategoryRequest(
            @NotBlank @Size(max = 80) String name,
            @Size(max = 100) String slug,
            Long parentId,
            @Size(max = 500) String imageUrl,
            int sortOrder) {
    }
}

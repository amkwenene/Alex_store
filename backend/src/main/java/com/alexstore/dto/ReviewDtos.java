package com.alexstore.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;

public final class ReviewDtos {

    private ReviewDtos() {
    }

    public record ReviewDto(
            Long id,
            String customerName,
            int rating,
            String title,
            String body,
            boolean verifiedPurchase,
            Instant createdAt) {
    }

    public record ReviewRequest(
            @Min(1) @Max(5) int rating,
            @Size(max = 120) String title,
            @Size(max = 2000) String body) {
    }

    public record ReviewSummaryDto(
            BigDecimal average,
            long count,
            Map<Integer, Long> distribution,
            PageResponse<ReviewDto> reviews) {
    }
}

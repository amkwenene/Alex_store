package com.alexstore.controller;

import com.alexstore.dto.ReviewDtos.ReviewDto;
import com.alexstore.dto.ReviewDtos.ReviewRequest;
import com.alexstore.dto.ReviewDtos.ReviewSummaryDto;
import com.alexstore.security.CurrentUserService;
import com.alexstore.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReviewController {

    private final ReviewService reviewService;
    private final CurrentUserService currentUserService;

    public ReviewController(ReviewService reviewService, CurrentUserService currentUserService) {
        this.reviewService = reviewService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/api/products/{productId}/reviews")
    public ReviewSummaryDto forProduct(@PathVariable Long productId,
                                       @RequestParam(defaultValue = "0") int page,
                                       @RequestParam(defaultValue = "5") int size) {
        return reviewService.forProduct(productId, page, size);
    }

    @PostMapping("/api/products/{productId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewDto create(@PathVariable Long productId, @Valid @RequestBody ReviewRequest request) {
        return reviewService.create(currentUserService.customer(), productId, request);
    }

    @PutMapping("/api/reviews/{id}")
    public ReviewDto update(@PathVariable Long id, @Valid @RequestBody ReviewRequest request) {
        return reviewService.update(currentUserService.customer(), id, request);
    }

    @DeleteMapping("/api/reviews/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        reviewService.delete(currentUserService.customer(), id);
    }
}

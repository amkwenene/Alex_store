package com.alexstore.service;

import com.alexstore.dto.PageResponse;
import com.alexstore.dto.ReviewDtos.ReviewDto;
import com.alexstore.dto.ReviewDtos.ReviewRequest;
import com.alexstore.dto.ReviewDtos.ReviewSummaryDto;
import com.alexstore.entity.Customer;
import com.alexstore.entity.Product;
import com.alexstore.entity.Review;
import com.alexstore.enums.OrderStatus;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.OrderItemRepository;
import com.alexstore.repository.ProductRepository;
import com.alexstore.repository.ReviewRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;
    private final CatalogService catalogService;
    private final DtoMapper mapper;

    public ReviewService(ReviewRepository reviewRepository,
                         ProductRepository productRepository,
                         OrderItemRepository orderItemRepository,
                         CatalogService catalogService,
                         DtoMapper mapper) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.orderItemRepository = orderItemRepository;
        this.catalogService = catalogService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public ReviewSummaryDto forProduct(Long productId, int page, int size) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ApiException.notFound("Product not found."));
        Page<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(
                productId, PageRequest.of(Math.max(0, page), Math.min(20, Math.max(1, size))));
        Map<Integer, Long> distribution = new LinkedHashMap<>();
        for (int star = 5; star >= 1; star--) {
            distribution.put(star, 0L);
        }
        for (Object[] row : reviewRepository.ratingCounts(productId)) {
            distribution.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
        }
        return new ReviewSummaryDto(
                product.getRatingAvg(),
                product.getRatingCount(),
                distribution,
                PageResponse.of(reviews, mapper::review));
    }

    @Transactional
    public ReviewDto create(Customer customer, Long productId, ReviewRequest request) {
        Product product = catalogService.requireProduct(productId);
        if (reviewRepository.existsByCustomerIdAndProductId(customer.getId(), productId)) {
            throw ApiException.conflict("You have already reviewed this product.");
        }
        boolean verified = orderItemRepository.existsPurchase(
                customer.getId(), productId, OrderStatus.DELIVERED);
        Review review = reviewRepository.save(Review.builder()
                .customer(customer)
                .product(product)
                .rating(request.rating())
                .title(request.title())
                .body(request.body())
                .verifiedPurchase(verified)
                .createdAt(Instant.now())
                .build());
        recalculate(product);
        return mapper.review(review);
    }

    @Transactional
    public ReviewDto update(Customer customer, Long reviewId, ReviewRequest request) {
        Review review = requireOwned(customer, reviewId);
        review.setRating(request.rating());
        review.setTitle(request.title());
        review.setBody(request.body());
        reviewRepository.save(review);
        recalculate(review.getProduct());
        return mapper.review(review);
    }

    @Transactional
    public void delete(Customer customer, Long reviewId) {
        Review review = requireOwned(customer, reviewId);
        Product product = review.getProduct();
        reviewRepository.delete(review);
        recalculate(product);
    }

    private Review requireOwned(Customer customer, Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> ApiException.notFound("Review not found."));
        if (!review.getCustomer().getId().equals(customer.getId())) {
            throw ApiException.forbidden("You can only change your own review.");
        }
        return review;
    }

    private void recalculate(Product product) {
        Double average = reviewRepository.averageRating(product.getId());
        long count = reviewRepository.countByProductId(product.getId());
        product.setRatingAvg(BigDecimal.valueOf(average == null ? 0 : average).setScale(2, RoundingMode.HALF_UP));
        product.setRatingCount((int) count);
        productRepository.save(product);
    }
}

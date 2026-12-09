package com.alexstore.service;

import com.alexstore.dto.CatalogDtos.CategoryDto;
import com.alexstore.dto.CatalogDtos.ProductCardDto;
import com.alexstore.dto.CatalogDtos.ProductDetailDto;
import com.alexstore.dto.PageResponse;
import com.alexstore.entity.Inventory;
import com.alexstore.entity.Product;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.CategoryRepository;
import com.alexstore.repository.InventoryRepository;
import com.alexstore.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final InventoryRepository inventoryRepository;
    private final DtoMapper mapper;

    public CatalogService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          InventoryRepository inventoryRepository,
                          DtoMapper mapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.inventoryRepository = inventoryRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> categories() {
        return categoryRepository.findAllByOrderBySortOrderAscNameAsc().stream()
                .map(category -> mapper.category(category,
                        productRepository.countByCategoryIdAndActiveTrue(category.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductCardDto> search(String search, String category, BigDecimal minPrice,
                                               BigDecimal maxPrice, String sort, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(48, Math.max(1, size));

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));
            if (search != null && !search.isBlank()) {
                String like = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("brand")), like),
                        cb.like(cb.lower(root.get("description")), like)));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(root.get("category").get("slug"), category.trim()));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Pageable pageable = PageRequest.of(safePage, safeSize, sortFor(sort));
        Page<Product> products = productRepository.findAll(spec, pageable);
        Map<Long, Inventory> inventory = inventoryFor(products.getContent());
        return PageResponse.of(products, product -> mapper.productCard(product, inventory.get(product.getId())));
    }

    @Transactional(readOnly = true)
    public ProductDetailDto detail(String slug) {
        Product product = productRepository.findBySlug(slug)
                .filter(Product::isActive)
                .orElseThrow(() -> ApiException.notFound("Product not found."));
        Inventory inventory = inventoryRepository.findByProductId(product.getId()).orElse(null);
        return mapper.productDetail(product, inventory);
    }

    @Transactional(readOnly = true)
    public Product requireProduct(Long id) {
        return productRepository.findById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> ApiException.notFound("Product not found."));
    }

    public Map<Long, Inventory> inventoryFor(List<Product> products) {
        List<Long> ids = products.stream().map(Product::getId).toList();
        if (ids.isEmpty()) {
            return Map.of();
        }
        return inventoryRepository.findByProductIdIn(ids).stream()
                .collect(Collectors.toMap(inv -> inv.getProduct().getId(), Function.identity()));
    }

    private Sort sortFor(String sort) {
        if (sort == null) {
            return Sort.by(Sort.Direction.DESC, "id");
        }
        return switch (sort) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "rating" -> Sort.by(Sort.Direction.DESC, "ratingAvg").and(Sort.by(Sort.Direction.DESC, "ratingCount"));
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "id");
        };
    }
}

package com.alexstore.controller;

import com.alexstore.dto.CatalogDtos.ProductCardDto;
import com.alexstore.dto.CatalogDtos.ProductDetailDto;
import com.alexstore.dto.PageResponse;
import com.alexstore.service.CatalogService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final CatalogService catalogService;

    public ProductController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public PageResponse<ProductCardDto> search(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return catalogService.search(search, category, minPrice, maxPrice, sort, page, size);
    }

    @GetMapping("/{slug}")
    public ProductDetailDto detail(@PathVariable String slug) {
        return catalogService.detail(slug);
    }
}

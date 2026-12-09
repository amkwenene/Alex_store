package com.alexstore.controller;

import com.alexstore.dto.AdminDtos.BulkInventoryRequest;
import com.alexstore.dto.AdminDtos.InventoryRowDto;
import com.alexstore.dto.AdminDtos.InventoryUpdateRequest;
import com.alexstore.dto.CatalogDtos.CategoryDto;
import com.alexstore.dto.CatalogDtos.CategoryRequest;
import com.alexstore.dto.CatalogDtos.ProductDetailDto;
import com.alexstore.dto.CatalogDtos.ProductRequest;
import com.alexstore.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {

    private final AdminService adminService;

    public AdminCatalogController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/products")
    public List<ProductDetailDto> products(@RequestParam(required = false) String search) {
        return adminService.products(search);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDetailDto createProduct(@Valid @RequestBody ProductRequest request) {
        return adminService.createProduct(request);
    }

    @PutMapping("/products/{id}")
    public ProductDetailDto updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return adminService.updateProduct(id, request);
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryDto createCategory(@Valid @RequestBody CategoryRequest request) {
        return adminService.createCategory(request);
    }

    @PutMapping("/categories/{id}")
    public CategoryDto updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return adminService.updateCategory(id, request);
    }

    @GetMapping("/inventory")
    public List<InventoryRowDto> inventory(@RequestParam(required = false) String category,
                                           @RequestParam(defaultValue = "false") boolean lowStock) {
        return adminService.inventory(category, lowStock);
    }

    @PatchMapping("/inventory/bulk")
    public List<InventoryRowDto> bulkInventory(@Valid @RequestBody BulkInventoryRequest request) {
        return adminService.bulkInventory(request);
    }

    @PatchMapping("/inventory/{productId}")
    public InventoryRowDto updateInventory(@PathVariable Long productId,
                                           @Valid @RequestBody InventoryUpdateRequest request) {
        return adminService.updateInventory(productId, request);
    }
}

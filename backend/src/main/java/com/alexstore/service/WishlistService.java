package com.alexstore.service;

import com.alexstore.dto.WishlistDtos.WishlistItemDto;
import com.alexstore.entity.Customer;
import com.alexstore.entity.Inventory;
import com.alexstore.entity.Product;
import com.alexstore.entity.Wishlist;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.InventoryRepository;
import com.alexstore.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final InventoryRepository inventoryRepository;
    private final CatalogService catalogService;
    private final DtoMapper mapper;

    public WishlistService(WishlistRepository wishlistRepository,
                           InventoryRepository inventoryRepository,
                           CatalogService catalogService,
                           DtoMapper mapper) {
        this.wishlistRepository = wishlistRepository;
        this.inventoryRepository = inventoryRepository;
        this.catalogService = catalogService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<WishlistItemDto> list(Customer customer) {
        return wishlistRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId()).stream()
                .map(item -> mapper.wishlistItem(item,
                        inventoryRepository.findByProductId(item.getProduct().getId()).orElse(null)))
                .toList();
    }

    @Transactional
    public WishlistItemDto add(Customer customer, Long productId) {
        Product product = catalogService.requireProduct(productId);
        Wishlist wishlist = wishlistRepository.findByCustomerIdAndProductId(customer.getId(), productId)
                .orElseGet(() -> wishlistRepository.save(Wishlist.builder()
                        .customer(customer)
                        .product(product)
                        .build()));
        Inventory inventory = inventoryRepository.findByProductId(productId).orElse(null);
        return mapper.wishlistItem(wishlist, inventory);
    }

    @Transactional
    public void remove(Customer customer, Long productId) {
        wishlistRepository.findByCustomerIdAndProductId(customer.getId(), productId)
                .orElseThrow(() -> ApiException.notFound("This product is not on your wishlist."));
        wishlistRepository.deleteByCustomerIdAndProductId(customer.getId(), productId);
    }
}

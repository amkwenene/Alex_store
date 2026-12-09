package com.alexstore.service;

import com.alexstore.dto.CartDtos.CartDto;
import com.alexstore.dto.CartDtos.CartItemDto;
import com.alexstore.entity.*;
import com.alexstore.enums.CartStatus;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.CartItemRepository;
import com.alexstore.repository.CartRepository;
import com.alexstore.repository.InventoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final InventoryRepository inventoryRepository;
    private final CatalogService catalogService;
    private final PricingService pricingService;
    private final DtoMapper mapper;

    public CartService(CartRepository cartRepository,
                       CartItemRepository cartItemRepository,
                       InventoryRepository inventoryRepository,
                       CatalogService catalogService,
                       PricingService pricingService,
                       DtoMapper mapper) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.inventoryRepository = inventoryRepository;
        this.catalogService = catalogService;
        this.pricingService = pricingService;
        this.mapper = mapper;
    }

    @Transactional
    public CartDto view(Customer customer) {
        return toDto(getActiveCart(customer));
    }

    @Transactional
    public CartDto add(Customer customer, Long productId, int quantity) {
        if (quantity < 1) {
            throw ApiException.badRequest("Quantity must be at least 1.");
        }
        Product product = catalogService.requireProduct(productId);
        Cart cart = getActiveCart(customer);
        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId).orElse(null);
        int desired = (item != null ? item.getQuantity() : 0) + quantity;
        assertStock(product, desired);
        if (item == null) {
            item = CartItem.builder().cart(cart).product(product).quantity(desired).build();
        } else {
            item.setQuantity(desired);
        }
        cartItemRepository.save(item);
        return toDto(cart);
    }

    @Transactional
    public CartDto updateQuantity(Customer customer, Long itemId, int quantity) {
        if (quantity < 1) {
            throw ApiException.badRequest("Quantity must be at least 1.");
        }
        Cart cart = getActiveCart(customer);
        CartItem item = requireItem(cart, itemId);
        assertStock(item.getProduct(), quantity);
        item.setQuantity(quantity);
        cartItemRepository.save(item);
        return toDto(cart);
    }

    @Transactional
    public CartDto remove(Customer customer, Long itemId) {
        Cart cart = getActiveCart(customer);
        cartItemRepository.delete(requireItem(cart, itemId));
        return toDto(cart);
    }

    @Transactional
    public CartDto clear(Customer customer) {
        Cart cart = getActiveCart(customer);
        cartItemRepository.deleteByCartId(cart.getId());
        return toDto(cart);
    }

    @Transactional
    public Cart getActiveCart(Customer customer) {
        return cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .orElseGet(() -> cartRepository.save(Cart.builder()
                        .customer(customer)
                        .status(CartStatus.ACTIVE)
                        .build()));
    }

    @Transactional
    public void convertActiveCart(Customer customer) {
        cartRepository.findByCustomerIdAndStatus(customer.getId(), CartStatus.ACTIVE)
                .ifPresent(cart -> {
                    cart.setStatus(CartStatus.CONVERTED);
                    cartRepository.saveAndFlush(cart);
                });
        cartRepository.saveAndFlush(Cart.builder()
                .customer(customer)
                .status(CartStatus.ACTIVE)
                .build());
    }

    public CartDto toDto(Cart cart) {
        List<CartItem> items = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());
        Map<Long, Inventory> inventory = items.stream()
                .map(item -> item.getProduct().getId())
                .distinct()
                .map(id -> inventoryRepository.findByProductId(id).orElse(null))
                .filter(java.util.Objects::nonNull)
                .collect(Collectors.toMap(inv -> inv.getProduct().getId(), Function.identity()));

        List<CartItemDto> itemDtos = items.stream()
                .map(item -> mapper.cartItem(item, inventory.get(item.getProduct().getId())))
                .toList();

        BigDecimal subtotal = itemDtos.stream()
                .map(CartItemDto::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal delivery = pricingService.deliveryFeeFor(subtotal);
        BigDecimal total = subtotal.add(delivery).setScale(2, RoundingMode.HALF_UP);
        BigDecimal threshold = pricingService.getFreeDeliveryThreshold();
        BigDecimal amountToFree = subtotal.compareTo(threshold) >= 0
                ? BigDecimal.ZERO
                : threshold.subtract(subtotal).setScale(2, RoundingMode.HALF_UP);
        int itemCount = itemDtos.stream().mapToInt(CartItemDto::quantity).sum();

        return new CartDto(cart.getId(), itemDtos, itemCount, subtotal, delivery, total,
                pricingService.vatIncluded(total), threshold, amountToFree);
    }

    private CartItem requireItem(Cart cart, Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> ApiException.notFound("Cart item not found."));
        if (!item.getCart().getId().equals(cart.getId())) {
            throw ApiException.forbidden("This cart item does not belong to you.");
        }
        return item;
    }

    private void assertStock(Product product, int quantity) {
        Inventory inventory = inventoryRepository.findByProductId(product.getId())
                .orElseThrow(() -> ApiException.badRequest("This product is not available."));
        int available = inventory.available();
        if (quantity > available) {
            throw ApiException.badRequest(available == 0
                    ? "Sorry, " + product.getName() + " is out of stock."
                    : "Only " + available + " unit(s) of " + product.getName() + " are available.");
        }
    }
}

package com.alexstore.controller;

import com.alexstore.dto.CartDtos.AddCartItemRequest;
import com.alexstore.dto.CartDtos.CartDto;
import com.alexstore.dto.CartDtos.UpdateCartItemRequest;
import com.alexstore.security.CurrentUserService;
import com.alexstore.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final CurrentUserService currentUserService;

    public CartController(CartService cartService, CurrentUserService currentUserService) {
        this.cartService = cartService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public CartDto view() {
        return cartService.view(currentUserService.customer());
    }

    @PostMapping("/items")
    public CartDto add(@Valid @RequestBody AddCartItemRequest request) {
        return cartService.add(currentUserService.customer(), request.productId(), request.quantity());
    }

    @PatchMapping("/items/{itemId}")
    public CartDto update(@PathVariable Long itemId, @Valid @RequestBody UpdateCartItemRequest request) {
        return cartService.updateQuantity(currentUserService.customer(), itemId, request.quantity());
    }

    @DeleteMapping("/items/{itemId}")
    public CartDto remove(@PathVariable Long itemId) {
        return cartService.remove(currentUserService.customer(), itemId);
    }

    @DeleteMapping
    public CartDto clear() {
        return cartService.clear(currentUserService.customer());
    }
}

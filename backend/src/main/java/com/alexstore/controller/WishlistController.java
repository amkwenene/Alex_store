package com.alexstore.controller;

import com.alexstore.dto.WishlistDtos.WishlistItemDto;
import com.alexstore.security.CurrentUserService;
import com.alexstore.service.WishlistService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;
    private final CurrentUserService currentUserService;

    public WishlistController(WishlistService wishlistService, CurrentUserService currentUserService) {
        this.wishlistService = wishlistService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public List<WishlistItemDto> list() {
        return wishlistService.list(currentUserService.customer());
    }

    @PostMapping("/{productId}")
    @ResponseStatus(HttpStatus.CREATED)
    public WishlistItemDto add(@PathVariable Long productId) {
        return wishlistService.add(currentUserService.customer(), productId);
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable Long productId) {
        wishlistService.remove(currentUserService.customer(), productId);
    }
}

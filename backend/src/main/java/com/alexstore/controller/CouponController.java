package com.alexstore.controller;

import com.alexstore.dto.AdminDtos.CouponValidationDto;
import com.alexstore.dto.AdminDtos.CouponValidationRequest;
import com.alexstore.security.CurrentUserService;
import com.alexstore.service.CartService;
import com.alexstore.service.CouponService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {

    private final CouponService couponService;
    private final CartService cartService;
    private final CurrentUserService currentUserService;

    public CouponController(CouponService couponService,
                            CartService cartService,
                            CurrentUserService currentUserService) {
        this.couponService = couponService;
        this.cartService = cartService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/validate")
    public CouponValidationDto validate(@Valid @RequestBody CouponValidationRequest request) {
        var cart = cartService.view(currentUserService.customer());
        return couponService.validate(request.code(), cart.subtotal());
    }
}

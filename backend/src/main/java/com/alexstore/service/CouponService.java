package com.alexstore.service;

import com.alexstore.dto.AdminDtos.CouponValidationDto;
import com.alexstore.entity.Coupon;
import com.alexstore.exception.ApiException;
import com.alexstore.repository.CouponRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;

@Service
public class CouponService {

    private final CouponRepository couponRepository;
    private final PricingService pricingService;

    public CouponService(CouponRepository couponRepository, PricingService pricingService) {
        this.couponRepository = couponRepository;
        this.pricingService = pricingService;
    }

    @Transactional(readOnly = true)
    public CouponValidationDto validate(String code, BigDecimal subtotal) {
        try {
            Coupon coupon = requireValid(code, subtotal);
            BigDecimal discount = pricingService.discountFor(coupon, subtotal);
            return new CouponValidationDto(true, "Coupon applied.", coupon.getCode(), discount);
        } catch (ApiException ex) {
            return new CouponValidationDto(false, ex.getMessage(), code, PricingService.ZERO);
        }
    }

    @Transactional(readOnly = true)
    public Coupon requireValid(String code, BigDecimal subtotal) {
        if (code == null || code.isBlank()) {
            throw ApiException.badRequest("Enter a coupon code.");
        }
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code.trim())
                .orElseThrow(() -> ApiException.badRequest("That coupon code is not valid."));
        validateRules(coupon, subtotal);
        return coupon;
    }

    @Transactional
    public Coupon lockValid(String code, BigDecimal subtotal) {
        Coupon coupon = couponRepository.findForUpdateByCode(code.trim())
                .orElseThrow(() -> ApiException.badRequest("That coupon code is not valid."));
        validateRules(coupon, subtotal);
        return coupon;
    }

    @Transactional
    public Coupon lockCoupon(String code) {
        return couponRepository.findForUpdateByCode(code.trim())
                .orElseThrow(() -> ApiException.badRequest("That coupon code is not valid."));
    }

    void validateRules(Coupon coupon, BigDecimal subtotal) {
        Instant now = Instant.now();
        if (!coupon.isActive()) {
            throw ApiException.badRequest("This coupon is no longer active.");
        }
        if (now.isBefore(coupon.getStartsAt())) {
            throw ApiException.badRequest("This coupon is not active yet.");
        }
        if (now.isAfter(coupon.getExpiresAt())) {
            throw ApiException.badRequest("This coupon has expired.");
        }
        if (coupon.getUsedCount() >= coupon.getMaxUses()) {
            throw ApiException.badRequest("This coupon has reached its usage limit.");
        }
        if (subtotal.compareTo(coupon.getMinOrderTotal()) < 0) {
            throw ApiException.badRequest("Spend at least R " + coupon.getMinOrderTotal().toPlainString()
                    + " to use this coupon.");
        }
    }
}

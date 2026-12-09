package com.alexstore.service;

import com.alexstore.entity.Coupon;
import com.alexstore.enums.CouponType;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PricingServiceTest {

    private final PricingService pricing = new PricingService(
            new BigDecimal("0.15"),
            new BigDecimal("65.00"),
            new BigDecimal("500.00"));

    @Test
    void chargesDeliveryBelowTheFreeThreshold() {
        assertEquals(new BigDecimal("65.00"), pricing.deliveryFeeFor(new BigDecimal("499.99")));
    }

    @Test
    void deliveryIsFreeAtTheThreshold() {
        assertEquals(new BigDecimal("0.00"), pricing.deliveryFeeFor(new BigDecimal("500.00")));
    }

    @Test
    void percentageCouponAppliesToSubtotal() {
        Coupon coupon = Coupon.builder()
                .code("TEN")
                .type(CouponType.PERCENT)
                .value(new BigDecimal("10.00"))
                .build();
        assertEquals(new BigDecimal("250.00"), pricing.discountFor(coupon, new BigDecimal("2500.00")));
    }

    @Test
    void fixedCouponIsCappedAtSubtotal() {
        Coupon coupon = Coupon.builder()
                .code("BIG")
                .type(CouponType.FIXED)
                .value(new BigDecimal("500.00"))
                .build();
        assertEquals(new BigDecimal("120.00"), pricing.discountFor(coupon, new BigDecimal("120.00")));
    }

    @Test
    void vatIsExtractedFromInclusiveTotal() {
        assertEquals(new BigDecimal("293.36"), pricing.vatIncluded(new BigDecimal("2249.10")));
    }

    @Test
    void totalsIncludeDiscountDeliveryAndVat() {
        Coupon coupon = Coupon.builder()
                .code("TEN")
                .type(CouponType.PERCENT)
                .value(new BigDecimal("10.00"))
                .build();

        PricingService.Totals totals = pricing.totals(new BigDecimal("2499.00"), coupon);

        assertEquals(new BigDecimal("2499.00"), totals.subtotal());
        assertEquals(new BigDecimal("249.90"), totals.discount());
        assertEquals(new BigDecimal("0.00"), totals.deliveryFee());
        assertEquals(new BigDecimal("2249.10"), totals.total());
        assertEquals(new BigDecimal("293.36"), totals.vatIncluded());
    }

    @Test
    void deliveryIsChargedWhenDiscountDropsOrderBelowThreshold() {
        Coupon coupon = Coupon.builder()
                .code("FIXED")
                .type(CouponType.FIXED)
                .value(new BigDecimal("100.00"))
                .build();

        PricingService.Totals totals = pricing.totals(new BigDecimal("550.00"), coupon);

        assertEquals(new BigDecimal("450.00"), totals.total().subtract(totals.deliveryFee()));
        assertEquals(new BigDecimal("65.00"), totals.deliveryFee());
        assertEquals(new BigDecimal("515.00"), totals.total());
    }
}

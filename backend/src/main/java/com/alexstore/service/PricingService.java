package com.alexstore.service;

import com.alexstore.entity.Coupon;
import com.alexstore.enums.CouponType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class PricingService {

    public static final BigDecimal ZERO = new BigDecimal("0.00");

    private final BigDecimal vatRate;
    private final BigDecimal deliveryFee;
    private final BigDecimal freeDeliveryThreshold;

    public PricingService(
            @Value("${app.pricing.vat-rate}") BigDecimal vatRate,
            @Value("${app.pricing.delivery-fee}") BigDecimal deliveryFee,
            @Value("${app.pricing.free-delivery-threshold}") BigDecimal freeDeliveryThreshold) {
        this.vatRate = vatRate;
        this.deliveryFee = deliveryFee;
        this.freeDeliveryThreshold = freeDeliveryThreshold;
    }

    public BigDecimal deliveryFeeFor(BigDecimal subtotalAfterDiscount) {
        if (subtotalAfterDiscount.signum() <= 0) {
            return ZERO;
        }
        return subtotalAfterDiscount.compareTo(freeDeliveryThreshold) >= 0 ? ZERO : deliveryFee;
    }

    public BigDecimal vatIncluded(BigDecimal totalInclusive) {
        return totalInclusive.multiply(vatRate)
                .divide(BigDecimal.ONE.add(vatRate), 2, RoundingMode.HALF_UP);
    }

    public BigDecimal discountFor(Coupon coupon, BigDecimal subtotal) {
        if (coupon == null) {
            return ZERO;
        }
        BigDecimal discount = coupon.getType() == CouponType.PERCENT
                ? subtotal.multiply(coupon.getValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
                : coupon.getValue();
        return discount.min(subtotal).max(ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    public Totals totals(BigDecimal subtotal, Coupon coupon) {
        BigDecimal discount = discountFor(coupon, subtotal);
        BigDecimal net = subtotal.subtract(discount).max(ZERO);
        BigDecimal delivery = deliveryFeeFor(net);
        BigDecimal total = net.add(delivery).setScale(2, RoundingMode.HALF_UP);
        return new Totals(subtotal.setScale(2, RoundingMode.HALF_UP), discount, delivery, vatIncluded(total), total);
    }

    public BigDecimal getDeliveryFee() {
        return deliveryFee;
    }

    public BigDecimal getFreeDeliveryThreshold() {
        return freeDeliveryThreshold;
    }

    public record Totals(BigDecimal subtotal, BigDecimal discount, BigDecimal deliveryFee,
                         BigDecimal vatIncluded, BigDecimal total) {
    }
}

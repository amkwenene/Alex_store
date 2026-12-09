package com.alexstore.entity;

import com.alexstore.enums.OrderStatus;
import com.alexstore.enums.Province;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_number", nullable = false, unique = true, length = 30)
    private String orderNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coupon_id")
    private Coupon coupon;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shipping_address_id")
    private Address shippingAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 25)
    private OrderStatus status;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal discount;

    @Column(name = "delivery_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal deliveryFee;

    @Column(name = "vat_included", nullable = false, precision = 12, scale = 2)
    private BigDecimal vatIncluded;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @Column(name = "ship_first_name", nullable = false, length = 80)
    private String shipFirstName;

    @Column(name = "ship_last_name", nullable = false, length = 80)
    private String shipLastName;

    @Column(name = "ship_phone", length = 20)
    private String shipPhone;

    @Column(name = "ship_line1", nullable = false, length = 180)
    private String shipLine1;

    @Column(name = "ship_line2", length = 180)
    private String shipLine2;

    @Column(name = "ship_city", nullable = false, length = 80)
    private String shipCity;

    @Enumerated(EnumType.STRING)
    @Column(name = "ship_province", nullable = false, length = 30)
    private Province shipProvince;

    @Column(name = "ship_postal_code", nullable = false, length = 10)
    private String shipPostalCode;

    @Column(name = "placed_at", nullable = false)
    private Instant placedAt;

    @PrePersist
    void onCreate() {
        if (placedAt == null) {
            placedAt = Instant.now();
        }
    }
}

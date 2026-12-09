package com.alexstore.service;

import com.alexstore.dto.OrderDtos.*;
import com.alexstore.entity.*;
import com.alexstore.enums.OrderStatus;
import com.alexstore.enums.PaymentStatus;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class CheckoutService {

    private final CartService cartService;
    private final AddressService addressService;
    private final CouponService couponService;
    private final PricingService pricingService;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final InventoryRepository inventoryRepository;
    private final CartItemRepository cartItemRepository;
    private final DtoMapper mapper;

    public CheckoutService(CartService cartService,
                           AddressService addressService,
                           CouponService couponService,
                           PricingService pricingService,
                           OrderRepository orderRepository,
                           OrderItemRepository orderItemRepository,
                           PaymentRepository paymentRepository,
                           ShipmentRepository shipmentRepository,
                           InventoryRepository inventoryRepository,
                           CartItemRepository cartItemRepository,
                           DtoMapper mapper) {
        this.cartService = cartService;
        this.addressService = addressService;
        this.couponService = couponService;
        this.pricingService = pricingService;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
        this.shipmentRepository = shipmentRepository;
        this.inventoryRepository = inventoryRepository;
        this.cartItemRepository = cartItemRepository;
        this.mapper = mapper;
    }

    @Transactional
    public CheckoutResponse checkout(Customer customer, CheckoutRequest request) {
        Cart cart = cartService.getActiveCart(customer);
        List<CartItem> items = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());
        if (items.isEmpty()) {
            throw ApiException.badRequest("Your cart is empty.");
        }
        Address address = addressService.require(customer, request.addressId());

        BigDecimal subtotal = BigDecimal.ZERO;
        List<CartItem> sorted = items.stream()
                .sorted(Comparator.comparing(item -> item.getProduct().getId()))
                .toList();
        for (CartItem item : sorted) {
            Inventory inventory = inventoryRepository.findForUpdate(item.getProduct().getId())
                    .orElseThrow(() -> ApiException.badRequest(item.getProduct().getName() + " is out of stock."));
            if (inventory.available() < item.getQuantity()) {
                throw ApiException.badRequest("Only " + inventory.available() + " unit(s) of "
                        + item.getProduct().getName() + " are available.");
            }
            subtotal = subtotal.add(item.getProduct().getPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);

        Coupon coupon = null;
        if (request.couponCode() != null && !request.couponCode().isBlank()) {
            coupon = couponService.lockValid(request.couponCode(), subtotal);
        }

        PricingService.Totals totals = pricingService.totals(subtotal, coupon);

        Order order = orderRepository.save(Order.builder()
                .orderNumber(newOrderNumber())
                .customer(customer)
                .coupon(coupon)
                .shippingAddress(address)
                .status(OrderStatus.PENDING_PAYMENT)
                .subtotal(totals.subtotal())
                .discount(totals.discount())
                .deliveryFee(totals.deliveryFee())
                .vatIncluded(totals.vatIncluded())
                .total(totals.total())
                .shipFirstName(customer.getFirstName())
                .shipLastName(customer.getLastName())
                .shipPhone(customer.getPhone())
                .shipLine1(address.getLine1())
                .shipLine2(address.getLine2())
                .shipCity(address.getCity())
                .shipProvince(address.getProvince())
                .shipPostalCode(address.getPostalCode())
                .placedAt(Instant.now())
                .build());

        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem item : sorted) {
            BigDecimal lineTotal = item.getProduct().getPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            orderItems.add(orderItemRepository.save(OrderItem.builder()
                    .order(order)
                    .product(item.getProduct())
                    .productName(item.getProduct().getName())
                    .imageUrl(item.getProduct().getImageUrl())
                    .unitPrice(item.getProduct().getPrice())
                    .quantity(item.getQuantity())
                    .lineTotal(lineTotal)
                    .build()));
        }

        Payment payment = paymentRepository.save(Payment.builder()
                .order(order)
                .provider(request.provider())
                .amount(totals.total())
                .status(PaymentStatus.PENDING)
                .createdAt(Instant.now())
                .build());

        return new CheckoutResponse(
                mapper.orderDetail(order, orderItems, List.of(payment), List.of()),
                "Order " + order.getOrderNumber() + " created. Complete payment to confirm it.");
    }

    @Transactional
    public PayResponse pay(Customer customer, String orderNumber, boolean simulateSuccess) {
        Order order = orderRepository.findByOrderNumberAndCustomerId(orderNumber, customer.getId())
                .orElseThrow(() -> ApiException.notFound("Order not found."));
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw ApiException.badRequest("This order is not awaiting payment.");
        }

        List<OrderItem> items = orderItemRepository.findByOrderIdOrderByIdAsc(order.getId());
        Payment pending = paymentRepository
                .findFirstByOrderIdAndStatusOrderByCreatedAtDesc(order.getId(), PaymentStatus.PENDING)
                .orElseGet(() -> paymentRepository.save(Payment.builder()
                        .order(order)
                        .provider(paymentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()).stream()
                                .findFirst()
                                .map(Payment::getProvider)
                                .orElse(com.alexstore.enums.PaymentProvider.CARD))
                        .amount(order.getTotal())
                        .status(PaymentStatus.PENDING)
                        .createdAt(Instant.now())
                        .build()));

        if (!simulateSuccess) {
            pending.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(pending);
            return new PayResponse(false,
                    "Payment declined (simulated). Your cart is unchanged - you can try again.",
                    detail(order));
        }

        for (OrderItem item : items.stream()
                .sorted(Comparator.comparing(orderItem -> orderItem.getProduct().getId()))
                .toList()) {
            Inventory inventory = inventoryRepository.findForUpdate(item.getProduct().getId())
                    .orElseThrow(() -> ApiException.badRequest("Stock for " + item.getProductName() + " is unavailable."));
            if (inventory.available() < item.getQuantity()) {
                pending.setStatus(PaymentStatus.FAILED);
                paymentRepository.save(pending);
                return new PayResponse(false,
                        "Sorry, " + item.getProductName() + " sold out while you were paying. Your order was not charged.",
                        detail(order));
            }
        }

        if (order.getCoupon() != null) {
            Coupon coupon = couponService.lockValid(order.getCoupon().getCode(), order.getSubtotal());
            coupon.setUsedCount(coupon.getUsedCount() + 1);
        }        for (OrderItem item : items) {
            Inventory inventory = inventoryRepository.findForUpdate(item.getProduct().getId())
                    .orElseThrow(() -> ApiException.badRequest("Stock unavailable."));
            inventory.setQuantity(inventory.getQuantity() - item.getQuantity());
        }

        order.setStatus(OrderStatus.PAID);
        orderRepository.save(order);

        pending.setStatus(PaymentStatus.SUCCEEDED);
        pending.setTransactionId("SIM-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase());
        pending.setPaidAt(Instant.now());
        paymentRepository.save(pending);

        cartService.convertActiveCart(customer);

        return new PayResponse(true, "Payment successful. Thank you for shopping with AlexStore!", detail(order));
    }

    @Transactional
    public OrderDetailDto cancel(Customer customer, String orderNumber) {
        Order order = orderRepository.findByOrderNumberAndCustomerId(orderNumber, customer.getId())
                .orElseThrow(() -> ApiException.notFound("Order not found."));
        return cancelOrder(order);
    }

    @Transactional
    public OrderDetailDto cancelOrder(Order order) {
        boolean shipped = shipmentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()).stream()
                .anyMatch(shipment -> shipment.getStatus() != com.alexstore.enums.ShipmentStatus.PREPARING);
        if (shipped) {
            throw ApiException.badRequest("This order has already shipped and cannot be cancelled.");
        }
        if (order.getStatus() != OrderStatus.PAID
                && order.getStatus() != OrderStatus.PROCESSING
                && order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw ApiException.badRequest("This order cannot be cancelled.");
        }

        if (order.getStatus() == OrderStatus.PAID || order.getStatus() == OrderStatus.PROCESSING) {
            for (OrderItem item : orderItemRepository.findByOrderIdOrderByIdAsc(order.getId())) {
                if (item.getProduct() == null) {
                    continue;
                }
                inventoryRepository.findForUpdate(item.getProduct().getId())
                        .ifPresent(inventory -> inventory.setQuantity(inventory.getQuantity() + item.getQuantity()));
            }
            if (order.getCoupon() != null) {
                Coupon coupon = couponService.lockCoupon(order.getCoupon().getCode());
                coupon.setUsedCount(Math.max(0, coupon.getUsedCount() - 1));
            }
            paymentRepository.findFirstByOrderIdAndStatusOrderByCreatedAtDesc(order.getId(), PaymentStatus.SUCCEEDED)
                    .ifPresent(payment -> payment.setStatus(PaymentStatus.REFUNDED));
        }

        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);
        return detail(order);
    }

    public OrderDetailDto detail(Order order) {
        return mapper.orderDetail(order,
                orderItemRepository.findByOrderIdOrderByIdAsc(order.getId()),
                paymentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()),
                shipmentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()));
    }

    private String newOrderNumber() {
        String date = DateTimeFormatter.ofPattern("yyMMdd").format(LocalDate.now(ZoneOffset.UTC));
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "AS-" + date + "-" + random;
    }
}

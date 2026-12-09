package com.alexstore.controller;

import com.alexstore.dto.OrderDtos.*;
import com.alexstore.security.CurrentUserService;
import com.alexstore.service.CheckoutService;
import com.alexstore.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final CheckoutService checkoutService;
    private final OrderService orderService;
    private final CurrentUserService currentUserService;

    public OrderController(CheckoutService checkoutService,
                           OrderService orderService,
                           CurrentUserService currentUserService) {
        this.checkoutService = checkoutService;
        this.orderService = orderService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/checkout")
    public CheckoutResponse checkout(@Valid @RequestBody CheckoutRequest request) {
        return checkoutService.checkout(currentUserService.customer(), request);
    }

    @GetMapping
    public List<OrderSummaryDto> list() {
        return orderService.listForCustomer(currentUserService.customer());
    }

    @GetMapping("/{orderNumber}")
    public OrderDetailDto get(@PathVariable String orderNumber) {
        return orderService.getForCustomer(currentUserService.customer(), orderNumber);
    }

    @PostMapping("/{orderNumber}/pay")
    public PayResponse pay(@PathVariable String orderNumber, @RequestBody PayRequest request) {
        return checkoutService.pay(currentUserService.customer(), orderNumber, request.success());
    }

    @PostMapping("/{orderNumber}/cancel")
    public OrderDetailDto cancel(@PathVariable String orderNumber) {
        return checkoutService.cancel(currentUserService.customer(), orderNumber);
    }
}

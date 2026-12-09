package com.alexstore.controller;

import com.alexstore.dto.AdminDtos.OrderStatusRequest;
import com.alexstore.dto.AdminDtos.ShipmentCreateRequest;
import com.alexstore.dto.AdminDtos.ShipmentStatusRequest;
import com.alexstore.dto.OrderDtos.OrderDetailDto;
import com.alexstore.dto.OrderDtos.OrderSummaryDto;
import com.alexstore.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminOrderController {

    private final AdminService adminService;

    public AdminOrderController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/orders")
    public List<OrderSummaryDto> orders() {
        return adminService.orders();
    }

    @GetMapping("/orders/{orderNumber}")
    public OrderDetailDto order(@PathVariable String orderNumber) {
        return adminService.order(orderNumber);
    }

    @PatchMapping("/orders/{orderNumber}/status")
    public OrderDetailDto updateStatus(@PathVariable String orderNumber,
                                       @Valid @RequestBody OrderStatusRequest request) {
        return adminService.updateOrderStatus(orderNumber, request.status());
    }

    @PostMapping("/orders/{orderNumber}/shipments")
    public OrderDetailDto createShipment(@PathVariable String orderNumber,
                                         @Valid @RequestBody ShipmentCreateRequest request) {
        return adminService.createShipment(orderNumber, request);
    }

    @PatchMapping("/shipments/{id}/status")
    public OrderDetailDto updateShipment(@PathVariable Long id,
                                         @Valid @RequestBody ShipmentStatusRequest request) {
        return adminService.updateShipment(id, request.status());
    }
}

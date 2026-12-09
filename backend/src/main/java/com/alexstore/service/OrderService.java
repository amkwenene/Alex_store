package com.alexstore.service;

import com.alexstore.dto.OrderDtos.OrderDetailDto;
import com.alexstore.dto.OrderDtos.OrderSummaryDto;
import com.alexstore.entity.Customer;
import com.alexstore.entity.Order;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.OrderItemRepository;
import com.alexstore.repository.OrderRepository;
import com.alexstore.repository.PaymentRepository;
import com.alexstore.repository.ShipmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final DtoMapper mapper;

    public OrderService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        PaymentRepository paymentRepository,
                        ShipmentRepository shipmentRepository,
                        DtoMapper mapper) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
        this.shipmentRepository = shipmentRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryDto> listForCustomer(Customer customer) {
        return orderRepository.findByCustomerIdOrderByPlacedAtDesc(customer.getId()).stream()
                .map(this::summary)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDetailDto getForCustomer(Customer customer, String orderNumber) {
        Order order = orderRepository.findByOrderNumberAndCustomerId(orderNumber, customer.getId())
                .orElseThrow(() -> ApiException.notFound("Order not found."));
        return detail(order);
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryDto> listAll() {
        return orderRepository.findAllByOrderByPlacedAtDesc().stream()
                .map(this::summary)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDetailDto getByNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> ApiException.notFound("Order not found."));
        return detail(order);
    }

    @Transactional(readOnly = true)
    public OrderSummaryDto summary(Order order) {
        return mapper.orderSummary(order, orderItemRepository.findByOrderIdOrderByIdAsc(order.getId()));
    }

    @Transactional(readOnly = true)
    public OrderDetailDto detail(Order order) {
        return mapper.orderDetail(order,
                orderItemRepository.findByOrderIdOrderByIdAsc(order.getId()),
                paymentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()),
                shipmentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()));
    }
}

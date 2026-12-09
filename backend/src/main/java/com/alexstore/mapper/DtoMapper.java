package com.alexstore.mapper;

import com.alexstore.dto.AddressDtos.AddressDto;
import com.alexstore.dto.CartDtos.CartItemDto;
import com.alexstore.dto.CatalogDtos.CategoryDto;
import com.alexstore.dto.CatalogDtos.ProductCardDto;
import com.alexstore.dto.CatalogDtos.ProductDetailDto;
import com.alexstore.dto.OrderDtos.*;
import com.alexstore.dto.ReviewDtos.ReviewDto;
import com.alexstore.dto.WishlistDtos.WishlistItemDto;
import com.alexstore.entity.*;
import com.alexstore.service.PricingService;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Component
public class DtoMapper {

    public CategoryDto category(Category category, long productCount) {
        return new CategoryDto(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getParent() != null ? category.getParent().getId() : null,
                category.getImageUrl(),
                productCount);
    }

    public ProductCardDto productCard(Product product, Inventory inventory) {
        int stock = inventory != null ? inventory.available() : 0;
        return new ProductCardDto(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getPrice(),
                product.getCompareAtPrice(),
                discountPercent(product.getPrice(), product.getCompareAtPrice()),
                product.getImageUrl(),
                product.getBrand(),
                product.getRatingAvg(),
                product.getRatingCount(),
                product.getCategory().getName(),
                product.getCategory().getSlug(),
                stock,
                stock > 0,
                inventory != null && inventory.isLowStock());
    }

    public ProductDetailDto productDetail(Product product, Inventory inventory) {
        int stock = inventory != null ? inventory.available() : 0;
        return new ProductDetailDto(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getPrice(),
                product.getCompareAtPrice(),
                discountPercent(product.getPrice(), product.getCompareAtPrice()),
                product.getImageUrl(),
                product.getBrand(),
                product.getRatingAvg(),
                product.getRatingCount(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getCategory().getSlug(),
                inventory != null ? inventory.getSku() : null,
                stock,
                stock > 0,
                inventory != null && inventory.isLowStock());
    }

    public CartItemDto cartItem(CartItem item, Inventory inventory) {
        int available = inventory != null ? inventory.available() : 0;
        BigDecimal lineTotal = item.getProduct().getPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity()))
                .setScale(2, RoundingMode.HALF_UP);
        return new CartItemDto(
                item.getId(),
                item.getProduct().getId(),
                item.getProduct().getName(),
                item.getProduct().getSlug(),
                item.getProduct().getImageUrl(),
                item.getProduct().getPrice(),
                item.getQuantity(),
                lineTotal,
                available,
                available > 0);
    }

    public AddressDto address(Address address) {
        return new AddressDto(
                address.getId(),
                address.getLabel(),
                address.getLine1(),
                address.getLine2(),
                address.getCity(),
                address.getProvince(),
                address.getPostalCode(),
                address.getCountry(),
                address.isDefaultAddress());
    }

    public WishlistItemDto wishlistItem(Wishlist wishlist, Inventory inventory) {
        int available = inventory != null ? inventory.available() : 0;
        return new WishlistItemDto(
                wishlist.getId(),
                wishlist.getProduct().getId(),
                wishlist.getProduct().getName(),
                wishlist.getProduct().getSlug(),
                wishlist.getProduct().getImageUrl(),
                wishlist.getProduct().getPrice(),
                wishlist.getProduct().getCompareAtPrice(),
                available > 0);
    }

    public ReviewDto review(Review review) {
        String name = review.getCustomer().getFirstName() + " "
                + review.getCustomer().getLastName().charAt(0) + ".";
        return new ReviewDto(
                review.getId(),
                name,
                review.getRating(),
                review.getTitle(),
                review.getBody(),
                review.isVerifiedPurchase(),
                review.getCreatedAt());
    }

    public OrderSummaryDto orderSummary(Order order, List<OrderItem> items) {
        OrderItem first = items.isEmpty() ? null : items.get(0);
        return new OrderSummaryDto(
                order.getId(),
                order.getOrderNumber(),
                order.getStatus(),
                order.getTotal(),
                order.getPlacedAt(),
                items.size(),
                first != null ? first.getProductName() : null,
                first != null ? first.getImageUrl() : null);
    }

    public OrderDetailDto orderDetail(Order order, List<OrderItem> items,
                                       List<Payment> payments, List<Shipment> shipments) {
        List<OrderItemDto> itemDtos = items.stream().map(this::orderItem).toList();
        List<PaymentDto> paymentDtos = payments.stream().map(this::payment).toList();
        List<ShipmentDto> shipmentDtos = shipments.stream().map(this::shipment).toList();
        ShippingSnapshotDto shipping = new ShippingSnapshotDto(
                order.getShipFirstName() + " " + order.getShipLastName(),
                order.getShipPhone(),
                order.getShipLine1(),
                order.getShipLine2(),
                order.getShipCity(),
                order.getShipProvince(),
                order.getShipPostalCode());
        return new OrderDetailDto(
                order.getId(),
                order.getOrderNumber(),
                order.getStatus(),
                order.getPlacedAt(),
                order.getSubtotal(),
                order.getDiscount(),
                order.getDeliveryFee(),
                order.getVatIncluded(),
                order.getTotal(),
                itemDtos,
                paymentDtos,
                shipmentDtos,
                shipping);
    }

    public OrderItemDto orderItem(OrderItem item) {
        return new OrderItemDto(
                item.getId(),
                item.getProduct() != null ? item.getProduct().getId() : null,
                item.getProductName(),
                item.getImageUrl(),
                item.getUnitPrice(),
                item.getQuantity(),
                item.getLineTotal());
    }

    public PaymentDto payment(Payment payment) {
        return new PaymentDto(
                payment.getId(),
                payment.getProvider(),
                payment.getTransactionId(),
                payment.getAmount(),
                payment.getStatus(),
                payment.getCreatedAt(),
                payment.getPaidAt());
    }

    public ShipmentDto shipment(Shipment shipment) {
        return new ShipmentDto(
                shipment.getId(),
                shipment.getCarrier(),
                shipment.getTrackingNumber(),
                shipment.getStatus(),
                shipment.getShippedAt(),
                shipment.getDeliveredAt());
    }

    private Integer discountPercent(BigDecimal price, BigDecimal compareAtPrice) {
        if (compareAtPrice == null || compareAtPrice.compareTo(price) <= 0 || compareAtPrice.signum() == 0) {
            return null;
        }
        return compareAtPrice.subtract(price)
                .multiply(BigDecimal.valueOf(100))
                .divide(compareAtPrice, 0, RoundingMode.HALF_UP)
                .intValue();
    }
}

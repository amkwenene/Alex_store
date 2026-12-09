package com.alexstore.service;

import com.alexstore.dto.AdminDtos.*;
import com.alexstore.dto.CatalogDtos.CategoryDto;
import com.alexstore.dto.CatalogDtos.ProductDetailDto;
import com.alexstore.dto.CatalogDtos.ProductRequest;
import com.alexstore.dto.OrderDtos.OrderDetailDto;
import com.alexstore.dto.OrderDtos.OrderSummaryDto;
import com.alexstore.entity.*;
import com.alexstore.enums.CouponType;
import com.alexstore.enums.OrderStatus;
import com.alexstore.enums.ShipmentStatus;
import com.alexstore.exception.ApiException;
import com.alexstore.mapper.DtoMapper;
import com.alexstore.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class AdminService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final InventoryRepository inventoryRepository;
    private final CouponRepository couponRepository;
    private final CustomerRepository customerRepository;
    private final ShipmentRepository shipmentRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;
    private final CheckoutService checkoutService;
    private final DtoMapper mapper;

    public AdminService(ProductRepository productRepository,
                        CategoryRepository categoryRepository,
                        InventoryRepository inventoryRepository,
                        CouponRepository couponRepository,
                        CustomerRepository customerRepository,
                        ShipmentRepository shipmentRepository,
                        OrderRepository orderRepository,
                        OrderService orderService,
                        CheckoutService checkoutService,
                        DtoMapper mapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.inventoryRepository = inventoryRepository;
        this.couponRepository = couponRepository;
        this.customerRepository = customerRepository;
        this.shipmentRepository = shipmentRepository;
        this.orderRepository = orderRepository;
        this.orderService = orderService;
        this.checkoutService = checkoutService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public DashboardDto dashboard() {
        List<OrderSummaryDto> recent = orderRepository.findAllByOrderByPlacedAtDesc().stream()
                .limit(5)
                .map(orderService::summary)
                .toList();
        return new DashboardDto(
                productRepository.countByActiveTrue(),
                inventoryRepository.countLowStock(),
                orderRepository.count(),
                orderRepository.countByStatus(OrderStatus.PENDING_PAYMENT),
                orderRepository.totalRevenue(java.util.List.of(
                        OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED)),
                customerRepository.count(),
                recent);
    }

    @Transactional(readOnly = true)
    public List<ProductDetailDto> products(String search) {
        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return productRepository.findAll().stream()
                .filter(product -> query.isBlank()
                        || product.getName().toLowerCase(Locale.ROOT).contains(query)
                        || (product.getBrand() != null
                        && product.getBrand().toLowerCase(Locale.ROOT).contains(query)))
                .sorted(Comparator.comparing(Product::getName))
                .map(product -> mapper.productDetail(product,
                        inventoryRepository.findByProductId(product.getId()).orElse(null)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InventoryRowDto> inventory(String categorySlug, boolean lowStockOnly) {        return inventoryRepository.findAll().stream()
                .filter(inv -> categorySlug == null || categorySlug.isBlank()
                        || inv.getProduct().getCategory().getSlug().equalsIgnoreCase(categorySlug))
                .filter(inv -> !lowStockOnly || inv.isLowStock())
                .sorted(Comparator.comparing(inv -> inv.getProduct().getName()))
                .map(this::inventoryRow)
                .toList();
    }

    @Transactional
    public InventoryRowDto updateInventory(Long productId, InventoryUpdateRequest request) {
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> ApiException.notFound("Inventory not found."));
        inventory.setQuantity(request.quantity());
        inventory.setLowStockThreshold(request.lowStockThreshold());
        return inventoryRow(inventoryRepository.save(inventory));
    }

    @Transactional
    public List<InventoryRowDto> bulkInventory(BulkInventoryRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> ApiException.notFound("Category not found."));
        List<Inventory> rows = inventoryRepository.findAll().stream()
                .filter(inv -> inv.getProduct().getCategory().getId().equals(category.getId()))
                .toList();
        for (Inventory inventory : rows) {
            if ("SET".equalsIgnoreCase(request.mode())) {
                inventory.setQuantity(request.quantity());
            } else if ("ADD".equalsIgnoreCase(request.mode())) {
                inventory.setQuantity(inventory.getQuantity() + request.quantity());
            } else {
                throw ApiException.badRequest("Mode must be SET or ADD.");
            }
        }
        inventoryRepository.saveAll(rows);
        return rows.stream().map(this::inventoryRow).toList();
    }

    @Transactional
    public ProductDetailDto createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> ApiException.notFound("Category not found."));
        String slug = uniqueSlug(request.slug() != null && !request.slug().isBlank()
                ? request.slug() : request.name());
        if (inventoryRepository.findBySku(request.sku()).isPresent()) {
            throw ApiException.conflict("SKU already exists.");
        }
        Product product = productRepository.save(Product.builder()
                .category(category)
                .name(request.name().trim())
                .slug(slug)
                .description(request.description())
                .price(request.price())
                .compareAtPrice(request.compareAtPrice())
                .imageUrl(request.imageUrl())
                .brand(request.brand())
                .active(request.active())
                .ratingAvg(BigDecimal.ZERO)
                .ratingCount(0)
                .createdAt(Instant.now())
                .build());
        Inventory inventory = inventoryRepository.save(Inventory.builder()
                .product(product)
                .sku(request.sku().trim())
                .quantity(request.stock())
                .reservedQuantity(0)
                .lowStockThreshold(request.lowStockThreshold())
                .build());
        return mapper.productDetail(product, inventory);
    }

    @Transactional
    public ProductDetailDto updateProduct(Long productId, ProductRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ApiException.notFound("Product not found."));
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> ApiException.notFound("Category not found."));
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> ApiException.notFound("Inventory not found."));

        if (request.slug() != null && !request.slug().isBlank()
                && !request.slug().equalsIgnoreCase(product.getSlug())) {
            product.setSlug(uniqueSlug(request.slug()));
        }
        if (!request.sku().equalsIgnoreCase(inventory.getSku())) {
            inventoryRepository.findBySku(request.sku()).ifPresent(existing -> {
                if (!existing.getId().equals(inventory.getId())) {
                    throw ApiException.conflict("SKU already exists.");
                }
            });
            inventory.setSku(request.sku().trim());
        }
        product.setCategory(category);
        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setCompareAtPrice(request.compareAtPrice());
        product.setImageUrl(request.imageUrl());
        product.setBrand(request.brand());
        product.setActive(request.active());
        inventory.setQuantity(request.stock());
        inventory.setLowStockThreshold(request.lowStockThreshold());
        productRepository.save(product);
        inventoryRepository.save(inventory);
        return mapper.productDetail(product, inventory);
    }

    @Transactional
    public CategoryDto createCategory(com.alexstore.dto.CatalogDtos.CategoryRequest request) {
        Category parent = null;
        if (request.parentId() != null) {
            parent = categoryRepository.findById(request.parentId())
                    .orElseThrow(() -> ApiException.notFound("Parent category not found."));
        }
        Category category = categoryRepository.save(Category.builder()
                .name(request.name().trim())
                .slug(uniqueCategorySlug(request.slug() != null && !request.slug().isBlank()
                        ? request.slug() : request.name()))
                .parent(parent)
                .imageUrl(request.imageUrl())
                .sortOrder(request.sortOrder())
                .build());
        return mapper.category(category, 0);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, com.alexstore.dto.CatalogDtos.CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Category not found."));
        category.setName(request.name().trim());
        if (request.slug() != null && !request.slug().isBlank()
                && !request.slug().equalsIgnoreCase(category.getSlug())) {
            category.setSlug(uniqueCategorySlug(request.slug()));
        }
        if (request.parentId() != null) {
            if (request.parentId().equals(id)) {
                throw ApiException.badRequest("A category cannot be its own parent.");
            }
            category.setParent(categoryRepository.findById(request.parentId())
                    .orElseThrow(() -> ApiException.notFound("Parent category not found.")));
        } else {
            category.setParent(null);
        }
        category.setImageUrl(request.imageUrl());
        category.setSortOrder(request.sortOrder());
        Category saved = categoryRepository.save(category);
        return mapper.category(saved, productRepository.countByCategoryIdAndActiveTrue(saved.getId()));
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryDto> orders() {
        return orderService.listAll();
    }

    @Transactional(readOnly = true)
    public OrderDetailDto order(String orderNumber) {
        return orderService.getByNumber(orderNumber);
    }

    @Transactional
    public OrderDetailDto updateOrderStatus(String orderNumber, OrderStatus target) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> ApiException.notFound("Order not found."));
        if (target == OrderStatus.CANCELLED) {
            return checkoutService.cancelOrder(order);
        }
        boolean valid = switch (target) {
            case PROCESSING -> order.getStatus() == OrderStatus.PAID;
            case SHIPPED -> order.getStatus() == OrderStatus.PROCESSING || order.getStatus() == OrderStatus.PAID;
            case DELIVERED -> order.getStatus() == OrderStatus.SHIPPED;
            case REFUNDED -> order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.PAID;
            default -> false;
        };
        if (!valid) {
            throw ApiException.badRequest("Cannot change order from " + order.getStatus() + " to " + target + ".");
        }
        order.setStatus(target);
        orderRepository.save(order);
        if (target == OrderStatus.DELIVERED) {
            for (Shipment shipment : shipmentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId())) {
                shipment.setStatus(ShipmentStatus.DELIVERED);
                shipment.setDeliveredAt(Instant.now());
            }
        }
        return orderService.detail(order);
    }

    @Transactional
    public OrderDetailDto createShipment(String orderNumber, ShipmentCreateRequest request) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> ApiException.notFound("Order not found."));
        if (order.getStatus() != OrderStatus.PAID && order.getStatus() != OrderStatus.PROCESSING) {
            throw ApiException.badRequest("Only paid or processing orders can be shipped.");
        }
        shipmentRepository.save(Shipment.builder()
                .order(order)
                .carrier(request.carrier().trim())
                .trackingNumber(request.trackingNumber().trim())
                .status(ShipmentStatus.SHIPPED)
                .createdAt(Instant.now())
                .shippedAt(Instant.now())
                .build());
        order.setStatus(OrderStatus.SHIPPED);
        orderRepository.save(order);
        return orderService.detail(order);
    }

    @Transactional
    public OrderDetailDto updateShipment(Long shipmentId, ShipmentStatus status) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> ApiException.notFound("Shipment not found."));
        shipment.setStatus(status);
        if (status == ShipmentStatus.SHIPPED && shipment.getShippedAt() == null) {
            shipment.setShippedAt(Instant.now());
        }
        if (status == ShipmentStatus.DELIVERED) {
            shipment.setDeliveredAt(Instant.now());
            Order order = shipment.getOrder();
            order.setStatus(OrderStatus.DELIVERED);
            orderRepository.save(order);
        }
        shipmentRepository.save(shipment);
        return orderService.detail(shipment.getOrder());
    }

    @Transactional(readOnly = true)
    public List<CouponDto> coupons() {
        return couponRepository.findAll().stream()
                .sorted(Comparator.comparing(Coupon::getId).reversed())
                .map(this::couponDto)
                .toList();
    }

    @Transactional
    public CouponDto createCoupon(CouponRequest request) {
        if (couponRepository.existsByCodeIgnoreCase(request.code().trim())) {
            throw ApiException.conflict("A coupon with this code already exists.");
        }
        validateCoupon(request);
        Coupon coupon = couponRepository.save(Coupon.builder()
                .code(request.code().trim().toUpperCase(Locale.ROOT))
                .type(request.type())
                .value(request.value())
                .minOrderTotal(request.minOrderTotal())
                .maxUses(request.maxUses())
                .usedCount(0)
                .startsAt(request.startsAt())
                .expiresAt(request.expiresAt())
                .active(request.active())
                .build());
        return couponDto(coupon);
    }

    @Transactional
    public CouponDto updateCoupon(Long id, CouponRequest request) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Coupon not found."));
        if (!coupon.getCode().equalsIgnoreCase(request.code().trim())
                && couponRepository.existsByCodeIgnoreCase(request.code().trim())) {
            throw ApiException.conflict("A coupon with this code already exists.");
        }
        validateCoupon(request);
        coupon.setCode(request.code().trim().toUpperCase(Locale.ROOT));
        coupon.setType(request.type());
        coupon.setValue(request.value());
        coupon.setMinOrderTotal(request.minOrderTotal());
        coupon.setMaxUses(request.maxUses());
        coupon.setStartsAt(request.startsAt());
        coupon.setExpiresAt(request.expiresAt());
        coupon.setActive(request.active());
        return couponDto(couponRepository.save(coupon));
    }

    @Transactional
    public void deactivateCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Coupon not found."));
        coupon.setActive(false);
        couponRepository.save(coupon);
    }

    private void validateCoupon(CouponRequest request) {
        if (request.type() == CouponType.PERCENT && request.value().compareTo(BigDecimal.valueOf(100)) > 0) {
            throw ApiException.badRequest("A percentage coupon cannot exceed 100%.");
        }
        if (!request.expiresAt().isAfter(request.startsAt())) {
            throw ApiException.badRequest("The expiry date must be after the start date.");
        }
    }

    private InventoryRowDto inventoryRow(Inventory inventory) {
        Product product = inventory.getProduct();
        return new InventoryRowDto(
                product.getId(),
                product.getName(),
                inventory.getSku(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                inventory.getQuantity(),
                inventory.getReservedQuantity(),
                inventory.available(),
                inventory.getLowStockThreshold(),
                inventory.isLowStock());
    }

    private CouponDto couponDto(Coupon coupon) {
        return new CouponDto(coupon.getId(), coupon.getCode(), coupon.getType(), coupon.getValue(),
                coupon.getMinOrderTotal(), coupon.getMaxUses(), coupon.getUsedCount(),
                coupon.getStartsAt(), coupon.getExpiresAt(), coupon.isActive());
    }

    private String uniqueSlug(String source) {
        String base = slugify(source);
        String candidate = base;
        int suffix = 2;
        while (productRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    private String uniqueCategorySlug(String source) {
        String base = slugify(source);
        String candidate = base;
        int suffix = 2;
        while (categoryRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    private String slugify(String value) {
        String slug = value.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return slug.isBlank() ? "item" : slug;
    }
}

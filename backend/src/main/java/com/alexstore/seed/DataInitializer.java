package com.alexstore.seed;

import com.alexstore.entity.*;
import com.alexstore.enums.*;
import com.alexstore.repository.*;
import com.alexstore.service.PricingService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements ApplicationRunner {

    private static final java.util.Map<String, String> PRODUCT_IMAGES = java.util.Map.ofEntries(
            java.util.Map.entry("55-inch-4k-smart-tv", "1593359677879-a4bb92f829d1"),
            java.util.Map.entry("noise-cancelling-headphones", "1505740420928-5e560c06d30e"),
            java.util.Map.entry("portable-bluetooth-speaker", "1608043152269-423dbba4e7e1"),
            java.util.Map.entry("10000mah-power-bank", "1609091839311-d5365f9ff1c5"),
            java.util.Map.entry("156-core-i5-laptop", "1496181133206-80ce9b88a853"),
            java.util.Map.entry("wireless-mouse", "1527864550417-7fd91fc51a46"),
            java.util.Map.entry("mechanical-keyboard", "1587829741301-dc798b83add3"),
            java.util.Map.entry("1tb-nvme-ssd", "1661347560497-b8825f2ffb9c"),
            java.util.Map.entry("128gb-smartphone", "1511707171634-5f897ff02aa9"),
            java.util.Map.entry("smartwatch", "1523275335684-37898b6baf30"),
            java.util.Map.entry("bluetooth-earbuds", "1590658268037-6bf12165a8df"),
            java.util.Map.entry("20w-fast-charger", "1583863788434-e58a36330cf0"),
            java.util.Map.entry("55l-air-fryer", "1621955293419-2655068eee84"),
            java.util.Map.entry("coffee-machine", "1496582490020-60c1344c64aa"),
            java.util.Map.entry("12-piece-cookware-set", "1584990347193-6bebebfeaeee"),
            java.util.Map.entry("vacuum-cleaner", "1558317374-067fb5f30001"),
            java.util.Map.entry("mens-running-shoes", "1542291026-7eec264c27ff"),
            java.util.Map.entry("womens-denim-jacket", "1551537482-f2075a1d41f2"),
            java.util.Map.entry("cotton-tshirt-3-pack", "1521572163474-6864f9cf17ab"),
            java.util.Map.entry("leather-wallet", "1627123424574-724758594e93"),
            java.util.Map.entry("skincare-gift-set", "1556228720-195a672e8a03"),
            java.util.Map.entry("hair-dryer-2200w", "1522338140262-f46f5913618a"),
            java.util.Map.entry("electric-shaver", "1535980904816-5741c64232bf"),
            java.util.Map.entry("perfume-100ml", "1541643600914-78b084683601"),
            java.util.Map.entry("wireless-gaming-controller", "1606144042614-b2417e99c4e3"),
            java.util.Map.entry("gaming-headset", "1599669454699-248893623440"),
            java.util.Map.entry("27-inch-165hz-monitor", "1527443224154-c4a3942d3acf"),
            java.util.Map.entry("gaming-chair", "1594501252356-79ebbbb10dd9"),
            java.util.Map.entry("basmati-rice-5kg", "1586201375761-83865001e31c"),
            java.util.Map.entry("instant-coffee-200g", "1447933601403-0c6688de566e"),
            java.util.Map.entry("olive-oil-1l", "1474979266404-7eaacbcd87c5"),
            java.util.Map.entry("chocolate-hamper", "1511381939415-e44015466834"));

    private static final java.util.Map<String, String> CATEGORY_IMAGES = java.util.Map.of(
            "electronics", "1498049794561-7780e7231661",
            "computers", "1496181133206-80ce9b88a853",
            "cellphones", "1511707171634-5f897ff02aa9",
            "home-kitchen", "1556911220-bff31c812dba",
            "fashion", "1445205170230-053b83016050",
            "beauty", "1596462502278-27bfdc403348",
            "gaming", "1542751371-adc38448a05e",
            "groceries", "1542838132-92c53300491e");

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final AddressRepository addressRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final CartRepository cartRepository;
    private final CouponRepository couponRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;
    private final PricingService pricingService;

    public DataInitializer(UserRepository userRepository,
                           CustomerRepository customerRepository,
                           AddressRepository addressRepository,
                           CategoryRepository categoryRepository,
                           ProductRepository productRepository,
                           InventoryRepository inventoryRepository,
                           CartRepository cartRepository,
                           CouponRepository couponRepository,
                           OrderRepository orderRepository,
                           OrderItemRepository orderItemRepository,
                           PaymentRepository paymentRepository,
                           ShipmentRepository shipmentRepository,
                           ReviewRepository reviewRepository,
                           PasswordEncoder passwordEncoder,
                           PricingService pricingService) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.addressRepository = addressRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.cartRepository = cartRepository;
        this.couponRepository = couponRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
        this.shipmentRepository = shipmentRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
        this.pricingService = pricingService;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (categoryRepository.count() == 0) {
            seedCatalog();
        }
        if (userRepository.count() == 0) {
            seedAccountsAndHistory();
        }
    }

    private void seedCatalog() {
        Map<String, Category> categories = new LinkedHashMap<>();
        categories.put("electronics", category("Electronics", "electronics", "electronics", 1));
        categories.put("computers", category("Computers", "computers", "computers", 2));
        categories.put("cellphones", category("Cellphones", "cellphones", "cellphones", 3));
        categories.put("home-kitchen", category("Home & Kitchen", "home-kitchen", "home-kitchen", 4));
        categories.put("fashion", category("Fashion", "fashion", "fashion", 5));
        categories.put("beauty", category("Beauty", "beauty", "beauty", 6));
        categories.put("gaming", category("Gaming", "gaming", "gaming", 7));
        categories.put("groceries", category("Groceries", "groceries", "groceries", 8));

        List<SeedProduct> products = List.of(
                new SeedProduct("electronics", "ELE-001", "55\" 4K Smart TV", "55-inch-4k-smart-tv", "8999.00", "10999.00", 24, 5, "Samsung"),
                new SeedProduct("electronics", "ELE-002", "Noise-Cancelling Headphones", "noise-cancelling-headphones", "2499.00", "3299.00", 60, 10, "Sony"),
                new SeedProduct("electronics", "ELE-003", "Portable Bluetooth Speaker", "portable-bluetooth-speaker", "899.00", null, 8, 10, "JBL"),
                new SeedProduct("electronics", "ELE-004", "10 000mAh Power Bank", "10000mah-power-bank", "449.00", null, 0, 10, "Anker"),

                new SeedProduct("computers", "COM-001", "15.6\" Core i5 Laptop", "156-core-i5-laptop", "12999.00", "15499.00", 18, 5, "Lenovo"),
                new SeedProduct("computers", "COM-002", "Wireless Mouse", "wireless-mouse", "349.00", null, 120, 20, "Logitech"),
                new SeedProduct("computers", "COM-003", "Mechanical Keyboard", "mechanical-keyboard", "1299.00", null, 3, 10, "Redragon"),
                new SeedProduct("computers", "COM-004", "1TB NVMe SSD", "1tb-nvme-ssd", "1799.00", null, 45, 10, "Crucial"),

                new SeedProduct("cellphones", "CEL-001", "128GB Smartphone", "128gb-smartphone", "9499.00", "11999.00", 30, 5, "Samsung"),
                new SeedProduct("cellphones", "CEL-002", "Smartwatch", "smartwatch", "3299.00", null, 12, 5, "Huawei"),
                new SeedProduct("cellphones", "CEL-003", "Bluetooth Earbuds", "bluetooth-earbuds", "1199.00", null, 75, 15, "Soundcore"),
                new SeedProduct("cellphones", "CEL-004", "20W Fast Charger", "20w-fast-charger", "399.00", null, 200, 30, "Anker"),

                new SeedProduct("home-kitchen", "HOM-001", "5.5L Air Fryer", "55l-air-fryer", "1899.00", "2499.00", 40, 8, "Philips"),
                new SeedProduct("home-kitchen", "HOM-002", "Coffee Machine", "coffee-machine", "2799.00", null, 6, 10, "Nespresso"),
                new SeedProduct("home-kitchen", "HOM-003", "12-Piece Cookware Set", "12-piece-cookware-set", "1499.00", null, 25, 5, "Le Creuset"),
                new SeedProduct("home-kitchen", "HOM-004", "Vacuum Cleaner", "vacuum-cleaner", "2199.00", null, 14, 5, "Bosch"),

                new SeedProduct("fashion", "FAS-001", "Men's Running Shoes", "mens-running-shoes", "1299.00", "1699.00", 55, 10, "Nike"),
                new SeedProduct("fashion", "FAS-002", "Women's Denim Jacket", "womens-denim-jacket", "899.00", null, 20, 8, "Levi's"),
                new SeedProduct("fashion", "FAS-003", "Cotton T-Shirt 3-Pack", "cotton-tshirt-3-pack", "399.00", null, 150, 25, "H&M"),
                new SeedProduct("fashion", "FAS-004", "Leather Wallet", "leather-wallet", "549.00", null, 0, 10, "Fossil"),

                new SeedProduct("beauty", "BEA-001", "Skincare Gift Set", "skincare-gift-set", "749.00", null, 35, 10, "Nivea"),
                new SeedProduct("beauty", "BEA-002", "Hair Dryer 2200W", "hair-dryer-2200w", "699.00", null, 9, 10, "Philips"),
                new SeedProduct("beauty", "BEA-003", "Electric Shaver", "electric-shaver", "1099.00", null, 22, 5, "Braun"),
                new SeedProduct("beauty", "BEA-004", "Perfume 100ml", "perfume-100ml", "1499.00", "1899.00", 48, 10, "Chanel"),

                new SeedProduct("gaming", "GAM-001", "Wireless Gaming Controller", "wireless-gaming-controller", "1199.00", null, 65, 15, "Xbox"),
                new SeedProduct("gaming", "GAM-002", "Gaming Headset", "gaming-headset", "899.00", null, 4, 10, "Razer"),
                new SeedProduct("gaming", "GAM-003", "27\" 165Hz Monitor", "27-inch-165hz-monitor", "4999.00", "6299.00", 16, 3, "LG"),
                new SeedProduct("gaming", "GAM-004", "Gaming Chair", "gaming-chair", "3499.00", "4499.00", 11, 5, "DXRacer"),

                new SeedProduct("groceries", "GRO-001", "Basmati Rice 5kg", "basmati-rice-5kg", "129.99", null, 300, 50, "Tastic"),
                new SeedProduct("groceries", "GRO-002", "Instant Coffee 200g", "instant-coffee-200g", "89.99", null, 180, 40, "Nescafé"),
                new SeedProduct("groceries", "GRO-003", "Olive Oil 1L", "olive-oil-1l", "149.99", null, 90, 20, "Willow Creek"),
                new SeedProduct("groceries", "GRO-004", "Chocolate Hamper", "chocolate-hamper", "249.99", null, 7, 15, "Lindt"));

        for (SeedProduct seed : products) {
            Category category = categories.get(seed.category());
            Product product = productRepository.save(Product.builder()
                    .category(category)
                    .name(seed.name())
                    .slug(seed.slug())
                    .description(description(seed))
                    .price(new BigDecimal(seed.price()))
                    .compareAtPrice(seed.compareAtPrice() == null ? null : new BigDecimal(seed.compareAtPrice()))
                    .imageUrl(productImage(seed.slug()))
                    .brand(seed.brand())
                    .active(true)
                    .ratingAvg(BigDecimal.ZERO)
                    .ratingCount(0)
                    .createdAt(Instant.now())
                    .build());
            inventoryRepository.save(Inventory.builder()
                    .product(product)
                    .sku(seed.sku())
                    .quantity(seed.stock())
                    .reservedQuantity(0)
                    .lowStockThreshold(seed.threshold())
                    .build());
        }
    }

    private void seedAccountsAndHistory() {
        User adminUser = user("admin@alexstore.co.za", "Admin123!", Role.ADMIN);
        Customer admin = customer(adminUser, "Alex", "Admin", "+27 82 000 0000");

        User demoUser = user("demo@alexstore.co.za", "Demo123!", Role.CUSTOMER);
        Customer thandi = customer(demoUser, "Thandi", "Mokoena", "+27 82 555 0142");
        Address thandiHome = address(thandi, "Home", "12 Rosebank Road", "Parkwood", "Johannesburg",
                Province.GAUTENG, "2196", true);

        User siphoUser = user("sipho@example.co.za", "Sipho123!", Role.CUSTOMER);
        Customer sipho = customer(siphoUser, "Sipho", "Dlamini", "+27 83 221 8890");
        Address siphoHome = address(sipho, "Home", "8 Florida Road", "Morningside", "Durban",
                Province.KWAZULU_NATAL, "4001", true);

        User lisaUser = user("lisa@example.co.za", "Lisa123!", Role.CUSTOMER);
        Customer lisa = customer(lisaUser, "Lisa", "van der Merwe", "+27 84 771 3092");
        address(lisa, "Home", "21 Kloof Street", "Gardens", "Cape Town",
                Province.WESTERN_CAPE, "8001", true);

        cartRepository.save(Cart.builder().customer(admin).status(CartStatus.ACTIVE).build());
        cartRepository.save(Cart.builder().customer(thandi).status(CartStatus.ACTIVE).build());
        cartRepository.save(Cart.builder().customer(sipho).status(CartStatus.ACTIVE).build());
        cartRepository.save(Cart.builder().customer(lisa).status(CartStatus.ACTIVE).build());

        Coupon welcome = couponRepository.save(Coupon.builder()
                .code("WELCOME10")
                .type(CouponType.PERCENT)
                .value(new BigDecimal("10.00"))
                .minOrderTotal(new BigDecimal("500.00"))
                .maxUses(500)
                .usedCount(0)
                .startsAt(Instant.now().minus(30, ChronoUnit.DAYS))
                .expiresAt(Instant.now().plus(180, ChronoUnit.DAYS))
                .active(true)
                .build());

        couponRepository.save(Coupon.builder()
                .code("SAVE100")
                .type(CouponType.FIXED)
                .value(new BigDecimal("100.00"))
                .minOrderTotal(new BigDecimal("800.00"))
                .maxUses(200)
                .usedCount(0)
                .startsAt(Instant.now().minus(10, ChronoUnit.DAYS))
                .expiresAt(Instant.now().plus(90, ChronoUnit.DAYS))
                .active(true)
                .build());

        Product headphones = productRepository.findBySlug("noise-cancelling-headphones").orElseThrow();
        Product charger = productRepository.findBySlug("20w-fast-charger").orElseThrow();
        Product airFryer = productRepository.findBySlug("55l-air-fryer").orElseThrow();
        Product coffee = productRepository.findBySlug("instant-coffee-200g").orElseThrow();
        Product shoes = productRepository.findBySlug("mens-running-shoes").orElseThrow();
        Product controller = productRepository.findBySlug("wireless-gaming-controller").orElseThrow();
        Product laptop = productRepository.findBySlug("156-core-i5-laptop").orElseThrow();
        Product monitor = productRepository.findBySlug("27-inch-165hz-monitor").orElseThrow();
        Product rice = productRepository.findBySlug("basmati-rice-5kg").orElseThrow();
        Product perfume = productRepository.findBySlug("perfume-100ml").orElseThrow();

        seedOrder(thandi, thandiHome, OrderStatus.DELIVERED, 25, welcome,
                List.of(line(headphones, 1), line(charger, 2)), PaymentStatus.SUCCEEDED,
                ShipmentStatus.DELIVERED, "The Courier Guy", "TCG48219930");
        seedOrder(thandi, thandiHome, OrderStatus.SHIPPED, 6, null,
                List.of(line(airFryer, 1), line(coffee, 2)), PaymentStatus.SUCCEEDED,
                ShipmentStatus.SHIPPED, "Pargo", "PRG99120455");
        seedOrder(thandi, thandiHome, OrderStatus.PAID, 1, null,
                List.of(line(shoes, 1)), PaymentStatus.SUCCEEDED, null, null, null);
        seedOrder(sipho, siphoHome, OrderStatus.PENDING_PAYMENT, 0, null,
                List.of(line(controller, 1)), PaymentStatus.PENDING, null, null, null);

        review(thandi, headphones, 5, "Excellent noise cancellation",
                "Wore these on a flight to Cape Town and the engine noise disappeared. Battery lasts the whole trip.", true);
        review(thandi, charger, 4, "Small but quick",
                "Charges my phone from 0 to 60% in about half an hour. Cable is a bit short.", true);
        review(sipho, laptop, 5, "Brilliant work laptop",
                "Fast, quiet and the keyboard is comfortable. Handles my dev tools without breaking a sweat.", false);
        review(lisa, airFryer, 5, "Changed my weeknights",
                "Chips in 15 minutes with almost no oil. The basket is big enough for a family of four.", false);
        review(sipho, monitor, 4, "Sharp and smooth",
                "165Hz makes a real difference in shooters. Stand is a little wobbly.", false);
        review(thandi, shoes, 4, "Comfortable for park runs",
                "True to size and light on the feet. Grip is good on tar.", false);
        review(lisa, perfume, 5, "My new signature scent",
                "Lasts a full day without being overpowering. Beautiful bottle too.", false);
        review(sipho, rice, 4, "Good value bulk buy",
                "Cooks fluffy and the 5kg bag lasts our household about a month.", false);

        recalculateAllRatings();
    }

    private void seedOrder(Customer customer, Address address, OrderStatus status, int daysAgo,
                           Coupon coupon, List<OrderLine> lines, PaymentStatus paymentStatus,
                           ShipmentStatus shipmentStatus, String carrier, String tracking) {
        Instant placedAt = Instant.now().minus(daysAgo, ChronoUnit.DAYS);
        BigDecimal subtotal = lines.stream()
                .map(line -> line.product().getPrice().multiply(BigDecimal.valueOf(line.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        PricingService.Totals totals = pricingService.totals(subtotal, coupon);

        Order order = orderRepository.save(Order.builder()
                .orderNumber("AS-DEMO-" + (1000 + orderRepository.count()))
                .customer(customer)
                .coupon(coupon)
                .shippingAddress(address)
                .status(status)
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
                .placedAt(placedAt)
                .build());

        for (OrderLine line : lines) {
            BigDecimal lineTotal = line.product().getPrice()
                    .multiply(BigDecimal.valueOf(line.quantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            orderItemRepository.save(OrderItem.builder()
                    .order(order)
                    .product(line.product())
                    .productName(line.product().getName())
                    .imageUrl(line.product().getImageUrl())
                    .unitPrice(line.product().getPrice())
                    .quantity(line.quantity())
                    .lineTotal(lineTotal)
                    .build());
            if (status != OrderStatus.PENDING_PAYMENT && status != OrderStatus.CANCELLED) {
                inventoryRepository.findByProductId(line.product().getId()).ifPresent(inventory ->
                        inventory.setQuantity(Math.max(0, inventory.getQuantity() - line.quantity())));
            }
        }

        paymentRepository.save(Payment.builder()
                .order(order)
                .provider(PaymentProvider.CARD)
                .transactionId(paymentStatus == PaymentStatus.SUCCEEDED
                        ? "SIM-DEMO-" + order.getOrderNumber()
                        : null)
                .amount(totals.total())
                .status(paymentStatus)
                .createdAt(placedAt)
                .paidAt(paymentStatus == PaymentStatus.SUCCEEDED ? placedAt.plus(2, ChronoUnit.MINUTES) : null)
                .build());

        if (shipmentStatus != null) {
            shipmentRepository.save(Shipment.builder()
                    .order(order)
                    .carrier(carrier)
                    .trackingNumber(tracking)
                    .status(shipmentStatus)
                    .createdAt(placedAt.plus(1, ChronoUnit.DAYS))
                    .shippedAt(placedAt.plus(1, ChronoUnit.DAYS))
                    .deliveredAt(shipmentStatus == ShipmentStatus.DELIVERED
                            ? placedAt.plus(3, ChronoUnit.DAYS) : null)
                    .build());
        }

        if (coupon != null) {
            coupon.setUsedCount(coupon.getUsedCount() + 1);
        }
    }

    private void review(Customer customer, Product product, int rating, String title, String body, boolean verified) {
        reviewRepository.save(Review.builder()
                .customer(customer)
                .product(product)
                .rating(rating)
                .title(title)
                .body(body)
                .verifiedPurchase(verified)
                .createdAt(Instant.now().minus(rating, ChronoUnit.DAYS))
                .build());
    }

    private void recalculateAllRatings() {
        for (Product product : productRepository.findAll()) {
            Double average = reviewRepository.averageRating(product.getId());
            long count = reviewRepository.countByProductId(product.getId());
            product.setRatingAvg(BigDecimal.valueOf(average == null ? 0 : average).setScale(2, RoundingMode.HALF_UP));
            product.setRatingCount((int) count);
        }
    }

    private User user(String email, String password, Role role) {
        return userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(password))
                .role(role)
                .enabled(true)
                .createdAt(Instant.now())
                .build());
    }

    private Customer customer(User user, String firstName, String lastName, String phone) {
        return customerRepository.save(Customer.builder()
                .user(user)
                .firstName(firstName)
                .lastName(lastName)
                .phone(phone)
                .createdAt(Instant.now())
                .build());
    }

    private Address address(Customer customer, String label, String line1, String line2, String city,
                            Province province, String postalCode, boolean isDefault) {
        return addressRepository.save(Address.builder()
                .customer(customer)
                .label(label)
                .line1(line1)
                .line2(line2)
                .city(city)
                .province(province)
                .postalCode(postalCode)
                .country("South Africa")
                .defaultAddress(isDefault)
                .build());
    }

    private Category category(String name, String slug, String imageSeed, int sortOrder) {
        return categoryRepository.save(Category.builder()
                .name(name)
                .slug(slug)
                .imageUrl(unsplash(CATEGORY_IMAGES.getOrDefault(slug, "1498049794561-7780e7231661"), 400))
                .sortOrder(sortOrder)
                .build());
    }

    private String productImage(String slug) {
        String id = PRODUCT_IMAGES.get(slug);
        return id == null
                ? "https://placehold.co/700x700/e6f1fb/0066cc?text=AlexStore"
                : unsplash(id, 700);
    }

    private String unsplash(String id, int size) {
        return "https://images.unsplash.com/photo-" + id
                + "?auto=format&fit=crop&w=" + size + "&h=" + size + "&q=80";
    }

    private OrderLine line(Product product, int quantity) {
        return new OrderLine(product, quantity);
    }

    private String description(SeedProduct seed) {
        return seed.name() + " by " + seed.brand() + ". A customer favourite in our "
                + seed.category().replace("-", " ") + " range, backed by a 12-month local warranty. "
                + "Order today and we will deliver anywhere in South Africa in 2-5 business days. "
                + "All prices include 15% VAT.";
    }

    private record SeedProduct(String category, String sku, String name, String slug, String price,
                               String compareAtPrice, int stock, int threshold, String brand) {
    }

    private record OrderLine(Product product, int quantity) {
    }
}

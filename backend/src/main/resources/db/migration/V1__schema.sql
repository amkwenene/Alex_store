-- AlexStore schema (PostgreSQL)
-- All monetary values are ZAR and VAT-inclusive.

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE customers (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT       NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    first_name VARCHAR(80)  NOT NULL,
    last_name  VARCHAR(80)  NOT NULL,
    phone      VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
CREATE INDEX ix_customers_user ON customers (user_id);

CREATE TABLE addresses (
    id          BIGSERIAL PRIMARY KEY,
    customer_id BIGINT      NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    label       VARCHAR(40) NOT NULL,
    line1       VARCHAR(180) NOT NULL,
    line2       VARCHAR(180),
    city        VARCHAR(80) NOT NULL,
    province    VARCHAR(30) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    country     VARCHAR(60) NOT NULL DEFAULT 'South Africa',
    is_default  BOOLEAN     NOT NULL DEFAULT FALSE
);
CREATE INDEX ix_addresses_customer ON addresses (customer_id);

CREATE TABLE categories (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(80)  NOT NULL,
    slug       VARCHAR(100) NOT NULL UNIQUE,
    parent_id  BIGINT REFERENCES categories (id) ON DELETE SET NULL,
    image_url  VARCHAR(500),
    sort_order INTEGER      NOT NULL DEFAULT 0
);
CREATE INDEX ix_categories_parent ON categories (parent_id);

CREATE TABLE products (
    id           BIGSERIAL PRIMARY KEY,
    category_id  BIGINT        NOT NULL REFERENCES categories (id),
    name         VARCHAR(180)  NOT NULL,
    slug         VARCHAR(200)  NOT NULL UNIQUE,
    description  VARCHAR(4000),
    price        NUMERIC(12, 2) NOT NULL,
    compare_at_price NUMERIC(12, 2),
    image_url    VARCHAR(500),
    brand        VARCHAR(80),
    active       BOOLEAN       NOT NULL DEFAULT TRUE,
    rating_avg   NUMERIC(3, 2) NOT NULL DEFAULT 0,
    rating_count INTEGER       NOT NULL DEFAULT 0,
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
CREATE INDEX ix_products_category ON products (category_id);

CREATE TABLE inventory (
    id                  BIGSERIAL PRIMARY KEY,
    product_id          BIGINT      NOT NULL UNIQUE REFERENCES products (id) ON DELETE CASCADE,
    sku                 VARCHAR(40) NOT NULL UNIQUE,
    quantity            INTEGER     NOT NULL DEFAULT 0,
    reserved_quantity   INTEGER     NOT NULL DEFAULT 0,
    low_stock_threshold INTEGER     NOT NULL DEFAULT 10
);
CREATE INDEX ix_inventory_product ON inventory (product_id);

CREATE TABLE carts (
    id          BIGSERIAL PRIMARY KEY,
    customer_id BIGINT      NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    status      VARCHAR(20) NOT NULL,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
CREATE INDEX ix_carts_customer ON carts (customer_id);
CREATE UNIQUE INDEX ux_carts_one_active ON carts (customer_id) WHERE status = 'ACTIVE';

CREATE TABLE cart_items (
    id         BIGSERIAL PRIMARY KEY,
    cart_id    BIGINT  NOT NULL REFERENCES carts (id) ON DELETE CASCADE,
    product_id BIGINT  NOT NULL REFERENCES products (id),
    quantity   INTEGER NOT NULL,
    CONSTRAINT ux_cart_item UNIQUE (cart_id, product_id)
);
CREATE INDEX ix_cart_items_product ON cart_items (product_id);

CREATE TABLE wishlist_items (
    id          BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    product_id  BIGINT NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT ux_wishlist_item UNIQUE (customer_id, product_id)
);
CREATE INDEX ix_wishlist_product ON wishlist_items (product_id);

CREATE TABLE reviews (
    id                BIGSERIAL PRIMARY KEY,
    customer_id       BIGINT  NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    product_id        BIGINT  NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    rating            INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title             VARCHAR(120),
    body              VARCHAR(2000),
    verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT ux_review_customer_product UNIQUE (customer_id, product_id)
);
CREATE INDEX ix_reviews_product ON reviews (product_id);

CREATE TABLE coupons (
    id              BIGSERIAL PRIMARY KEY,
    code            VARCHAR(40)    NOT NULL UNIQUE,
    type            VARCHAR(20)    NOT NULL,
    value           NUMERIC(12, 2) NOT NULL,
    min_order_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    max_uses        INTEGER        NOT NULL DEFAULT 1000,
    used_count      INTEGER        NOT NULL DEFAULT 0,
    starts_at       TIMESTAMP WITH TIME ZONE NOT NULL,
    expires_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    active          BOOLEAN        NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
    id                  BIGSERIAL PRIMARY KEY,
    order_number        VARCHAR(30)    NOT NULL UNIQUE,
    customer_id         BIGINT         NOT NULL REFERENCES customers (id),
    coupon_id           BIGINT REFERENCES coupons (id),
    shipping_address_id BIGINT REFERENCES addresses (id),
    status              VARCHAR(25)    NOT NULL,
    subtotal            NUMERIC(12, 2) NOT NULL,
    discount            NUMERIC(12, 2) NOT NULL DEFAULT 0,
    delivery_fee        NUMERIC(12, 2) NOT NULL DEFAULT 0,
    vat_included        NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total               NUMERIC(12, 2) NOT NULL,
    ship_first_name     VARCHAR(80)    NOT NULL,
    ship_last_name      VARCHAR(80)    NOT NULL,
    ship_phone          VARCHAR(20),
    ship_line1          VARCHAR(180)   NOT NULL,
    ship_line2          VARCHAR(180),
    ship_city           VARCHAR(80)    NOT NULL,
    ship_province       VARCHAR(30)    NOT NULL,
    ship_postal_code    VARCHAR(10)    NOT NULL,
    placed_at           TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
CREATE INDEX ix_orders_customer ON orders (customer_id);
CREATE INDEX ix_orders_coupon ON orders (coupon_id);
CREATE INDEX ix_orders_status ON orders (status);

CREATE TABLE order_items (
    id           BIGSERIAL PRIMARY KEY,
    order_id     BIGINT         NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id   BIGINT REFERENCES products (id),
    product_name VARCHAR(180)   NOT NULL,
    image_url    VARCHAR(500),
    unit_price   NUMERIC(12, 2) NOT NULL,
    quantity     INTEGER        NOT NULL,
    line_total   NUMERIC(12, 2) NOT NULL
);
CREATE INDEX ix_order_items_order ON order_items (order_id);
CREATE INDEX ix_order_items_product ON order_items (product_id);

CREATE TABLE payments (
    id             BIGSERIAL PRIMARY KEY,
    order_id       BIGINT         NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    provider       VARCHAR(20)    NOT NULL,
    transaction_id VARCHAR(80) UNIQUE,
    amount         NUMERIC(12, 2) NOT NULL,
    status         VARCHAR(20)    NOT NULL,
    created_at     TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    paid_at        TIMESTAMP WITH TIME ZONE
);
CREATE INDEX ix_payments_order ON payments (order_id);

CREATE TABLE shipments (
    id              BIGSERIAL PRIMARY KEY,
    order_id        BIGINT      NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    carrier         VARCHAR(80) NOT NULL,
    tracking_number VARCHAR(80) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    shipped_at      TIMESTAMP WITH TIME ZONE,
    delivered_at    TIMESTAMP WITH TIME ZONE
);
CREATE INDEX ix_shipments_order ON shipments (order_id);

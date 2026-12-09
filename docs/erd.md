# AlexStore ERD

```mermaid
erDiagram
    USER ||--|| CUSTOMER : "profile"
    CUSTOMER ||--o{ ADDRESS : "saved addresses"
    CUSTOMER ||--|| CART : "active cart"
    CART ||--o{ CART_ITEM : "contains"
    PRODUCT ||--o{ CART_ITEM : "added to"
    CATEGORY ||--o{ PRODUCT : "classifies"
    CATEGORY ||--o{ CATEGORY : "parent of"
    PRODUCT ||--|| INVENTORY : "stocked by"
    CUSTOMER ||--o{ WISHLIST : "saves"
    PRODUCT ||--o{ WISHLIST : "saved as"
    CUSTOMER ||--o{ REVIEW : "writes"
    PRODUCT ||--o{ REVIEW : "reviewed in"
    CUSTOMER ||--o{ ORDER : "places"
    ORDER ||--o{ ORDER_ITEM : "contains"
    PRODUCT ||--o{ ORDER_ITEM : "snapshotted as"
    ORDER }o--|| COUPON : "may use"
    ORDER }o--|| ADDRESS : "ships to"
    ORDER ||--o{ PAYMENT : "paid by"
    ORDER ||--o{ SHIPMENT : "fulfilled by"

    USER {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar role "CUSTOMER | ADMIN"
        boolean enabled
        timestamptz created_at
    }
    CUSTOMER {
        bigint id PK
        bigint user_id FK,UK
        varchar first_name
        varchar last_name
        varchar phone
    }
    ADDRESS {
        bigint id PK
        bigint customer_id FK
        varchar label
        varchar line1
        varchar line2
        varchar city
        varchar province
        varchar postal_code
        varchar country
        boolean is_default
    }
    CATEGORY {
        bigint id PK
        varchar name
        varchar slug UK
        bigint parent_id FK
        varchar image_url
        int sort_order
    }
    PRODUCT {
        bigint id PK
        bigint category_id FK
        varchar name
        varchar slug UK
        text description
        numeric price
        numeric compare_at_price
        varchar image_url
        varchar brand
        boolean active
        numeric rating_avg
        int rating_count
    }
    INVENTORY {
        bigint id PK
        bigint product_id FK,UK
        varchar sku UK
        int quantity
        int reserved_quantity
        int low_stock_threshold
    }
    CART {
        bigint id PK
        bigint customer_id FK
        varchar status "ACTIVE | CONVERTED | ABANDONED"
        timestamptz created_at
        timestamptz updated_at
    }
    CART_ITEM {
        bigint id PK
        bigint cart_id FK
        bigint product_id FK
        int quantity
    }
    WISHLIST {
        bigint id PK
        bigint customer_id FK
        bigint product_id FK
        timestamptz created_at
    }
    REVIEW {
        bigint id PK
        bigint customer_id FK
        bigint product_id FK
        int rating
        varchar title
        varchar body
        boolean verified_purchase
        timestamptz created_at
    }
    COUPON {
        bigint id PK
        varchar code UK
        varchar type "PERCENT | FIXED"
        numeric value
        numeric min_order_total
        int max_uses
        int used_count
        timestamptz starts_at
        timestamptz expires_at
        boolean active
    }
    ORDER {
        bigint id PK
        varchar order_number UK
        bigint customer_id FK
        bigint coupon_id FK
        bigint shipping_address_id FK
        varchar status
        numeric subtotal
        numeric discount
        numeric delivery_fee
        numeric vat_included
        numeric total
        varchar ship_first_name
        varchar ship_last_name
        varchar ship_phone
        varchar ship_line1
        varchar ship_line2
        varchar ship_city
        varchar ship_province
        varchar ship_postal_code
        timestamptz placed_at
    }
    ORDER_ITEM {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        varchar product_name
        varchar image_url
        numeric unit_price
        int quantity
        numeric line_total
    }
    PAYMENT {
        bigint id PK
        bigint order_id FK
        varchar provider "CARD | INSTANT_EFT | SNAPSCAN | PAYFAST"
        varchar transaction_id UK
        numeric amount
        varchar status
        timestamptz created_at
        timestamptz paid_at
    }
    SHIPMENT {
        bigint id PK
        bigint order_id FK
        varchar carrier
        varchar tracking_number
        varchar status
        timestamptz created_at
        timestamptz shipped_at
        timestamptz delivered_at
    }
```

## Design notes

- **15 entities**, with `Role` modelled as an enum column on `USER` rather than a separate table.
- `ORDER_ITEM` snapshots product name, image and unit price, and `ORDER` snapshots the delivery
  address, so historical orders are unaffected by catalogue or profile edits.
- `CART` has a partial unique index (`customer_id WHERE status = 'ACTIVE'`) so a customer can only
  have one open cart.
- `WISHLIST` and `REVIEW` enforce one row per customer/product pair.
- `PAYMENT` is one-to-many with `ORDER` (retries / failed attempts); `SHIPMENT` is one-to-many to
  support split deliveries.
- Checkout and payment lock `INVENTORY` rows pessimistically to prevent overselling under load.
- All money is `NUMERIC(12,2)` and VAT-inclusive; `ORDER.vat_included` stores the calculated VAT
  portion for reporting.

# AlexStore — South African eCommerce demo

A full-stack eCommerce application built as a portfolio / interview project. The storefront takes
its visual cues from Takealot: blue chrome, search-first header, dense product grids, red discount
badges and orange deal accents. All prices are in **South African Rand (ZAR)** and include **15% VAT**.

- **Backend:** Spring Boot 4.2 (Java 21), Spring Security + JWT, Spring Data JPA, Flyway, PostgreSQL
- **Frontend:** React 19 + TypeScript + Vite, TanStack Query, Tailwind CSS 4, Lucide icons
- **Payments:** simulated gateway with success / decline outcomes (no real money moves)
- **Currency:** ZAR, formatted with `Intl.NumberFormat("en-ZA")` → `R 1 299,00`

## Features

- Register / sign in with JWT authentication and `CUSTOMER` / `ADMIN` roles
- Browse 8 categories and 32 seeded products with search, category, price and sort filters
- Product detail pages with gallery, stock state, delivery estimator and customer reviews
- Cart with quantity validation, free-delivery progress (free over R500) and coupon codes
- Checkout with saved addresses, coupon validation, four local payment methods and simulated payment
- Orders with status timeline, payment history, shipments and cancellation / restocking
- Wishlist, saved addresses and account area
- Admin dashboard, product CRUD, inventory management (including bulk update by category), order
  fulfilment and coupon management

## Screenshots

![AlexStore storefront](docs/screenshots/home.png)

| Product detail | Admin dashboard |
|---|---|
| ![Product detail](docs/screenshots/product.png) | ![Admin dashboard](docs/screenshots/admin-dashboard.png) |

Run the app and visit <http://localhost:5173>. Key routes:

| Route | Description |
|---|---|
| `/` | Takealot-style home with deals, categories and recommendations |
| `/products` | Listing with filters and sorting |
| `/products/:slug` | Product detail + reviews |
| `/cart`, `/checkout` | Cart and 4-step checkout |
| `/orders` | Order history and fulfilment timeline |
| `/admin` | Admin dashboard (ADMIN role required) |

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | `demo@alexstore.co.za` | `Demo123!` |
| Customer | `sipho@example.co.za` | `Sipho123!` |
| Customer | `lisa@example.co.za` | `Lisa123!` |
| Admin | `admin@alexstore.co.za` | `Admin123!` |

Coupons: **WELCOME10** (10% off, min spend R500) and **SAVE100** (R100 off, min spend R800).

## Quick start

### 1. Database

```bash
docker compose up -d db
```

This starts PostgreSQL 16 on `localhost:5432` with database `alexstore`, user `postgres`,
password `postgres`. If you already have PostgreSQL, create the database manually:

```sql
CREATE DATABASE alexstore;
```

### 2. Backend

```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

The API starts on <http://localhost:8080>. Flyway creates the schema and a demo data seeder
runs on first boot (8 categories, 32 products, users, orders and reviews).

Configuration is environment-driven:

| Variable | Default |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/alexstore` |
| `DB_USER` / `DB_PASSWORD` | `postgres` / `postgres` |
| `JWT_SECRET` | dev secret (change in production) |
| `CORS_ORIGINS` | `http://localhost:5173` |
| `SEED_ENABLED` | `true` |

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite serves <http://localhost:5173> and proxies `/api` to the backend.

## Business rules

- **Money:** `BigDecimal` / `NUMERIC(12,2)`, ZAR, VAT-inclusive prices. VAT included is computed as
  `total × 15 / 115`.
- **Delivery:** R65 standard, free over R500, estimated 2–5 business days.
- **Stock:** each product has one inventory row (`quantity`, `reservedQuantity`, `lowStockThreshold`).
  Checkout and payment use pessimistic row locks to prevent overselling.
- **Coupons:** validated at checkout and again at payment, with date, minimum-spend and usage limits.
- **Orders:** `PENDING_PAYMENT → PAID → PROCESSING → SHIPPED → DELIVERED`, with `CANCELLED` /
  `REFUNDED`. Order items and the delivery address are snapshotted so later edits do not rewrite
  history.
- **Cancellation:** paid orders are restocked and their coupon usage is released.
- **Payment simulation:** `POST /api/orders/{orderNumber}/pay` with `{ "success": true|false }`.
  A successful payment decrements stock and converts the cart; a decline leaves the cart intact.

## Project structure

```
backend/
  src/main/java/com/alexstore/
    config/ controller/ dto/ entity/ enums/ exception/ mapper/ repository/ security/ service/ seed/
  src/main/resources/
    application.yml
    db/migration/V1__schema.sql
frontend/
  src/
    api.ts types.ts
    components/ context/ lib/ pages/ pages/admin/
scripts/
  smoke.mjs             # end-to-end API smoke test
docs/erd.md             # ERD + data dictionary
docker-compose.yml
```

## Smoke test

With the backend running:

```bash
node scripts/smoke.mjs
```

It logs in, adds a product, applies `WELCOME10`, checks out, pays, verifies stock decrement, exercises
the admin fulfilment flow, posts a verified review and performs a bulk inventory update.

For a browser-level check (requires Google Chrome installed):

```bash
cd frontend
npm run test:ui
```

This drives the real UI through login → cart → checkout → payment → wishlist → admin, and writes
screenshots to `%TEMP%\opencode\shots` (override with `SHOT_DIR`).

## API overview

| Group | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Catalog | `GET /api/categories`, `GET /api/products`, `GET /api/products/{slug}` |
| Cart | `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/{id}`, `DELETE /api/cart` |
| Wishlist | `GET /api/wishlist`, `POST /api/wishlist/{productId}`, `DELETE /api/wishlist/{productId}` |
| Addresses | `GET/POST /api/addresses`, `PUT/DELETE /api/addresses/{id}` |
| Orders | `POST /api/orders/checkout`, `GET /api/orders`, `GET /api/orders/{no}`, `POST /api/orders/{no}/pay`, `POST /api/orders/{no}/cancel` |
| Reviews | `GET/POST /api/products/{id}/reviews`, `PUT/DELETE /api/reviews/{id}` |
| Admin | `/api/admin/dashboard`, `/api/admin/products`, `/api/admin/inventory`, `/api/admin/orders`, `/api/admin/coupons` |

## Notes

- This is a demo. Payments are simulated and no card data is collected.
- Product images use deterministic Picsum placeholders; replace `image_url` values with real assets
  for production.
- The Takealot-inspired look is an original layout using the AlexStore brand, not a clone of
  Takealot's proprietary assets.

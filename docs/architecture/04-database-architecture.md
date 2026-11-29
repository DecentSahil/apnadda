# ApnaDDA — Database Architecture & Ownership Map

ApnaDDA implements the **Database-per-Service** architectural pattern. There is no shared monolithic database. Each microservice connects exclusively to its assigned schema and owns its domain data lifecycle.

---

## 1. Database Ownership & Source-of-Truth Matrix

| Database Name | Owning Service | Source of Truth For | Primary Tables |
|---|---|---|---|
| `apnadda_auth` | `auth-service` | User credentials, password hashes, user roles, active status | `users` |
| `apnadda_user` | `user-service` | Profile preferences, delivery addresses with GPS coordinates | `user_profiles`, `user_addresses` |
| `apnadda_seller` | `seller-service` | Physical shop locations, delivery radius, serviceable PINs, KYC status | `shops`, `shop_serviceable_pin_codes` |
| `apnadda_catalog` | `catalog-service` | Standardized FMCG product definitions, categories, brands, barcodes | `canonical_products`, `categories` |
| `apnadda_inventory`| `inventory-service` | Seller-specific product listings, selling prices, stock & reservations | `seller_listings` |
| `apnadda_cart` | `cart-service` | Active shopping cart items per user | `cart_items` |
| `apnadda_order` | `order-service` | Master orders, immutable price snapshots, seller fulfillment groups | `orders`, `fulfillment_groups`, `order_items` |
| `apnadda_payment` | `payment-service` | Financial transaction logs, payment methods, transaction states | `payment_transactions` |
| `apnadda_notification`| `notification-service` | In-app notification messages and unread/read state | `notifications` |
| `apnadda_admin` | `admin-service` | Administrative audit event history | `audit_logs` |

> **Stateless Exception:** `discovery-comparison-service` has **no database**. It is an in-memory aggregation and geodesic calculation engine that queries other microservices via Feign clients.

---

## 2. Logical Entity Relationship Diagram

Because physical SQL foreign keys cannot exist across separate database boundaries, the diagram below highlights **physical relational constraints** within a database (solid lines) versus **cross-service logical identifiers** (dashed lines).

```mermaid
erDiagram
    %% apnadda_auth
    USERS {
        bigint id PK
        varchar email UK
        varchar password
        varchar full_name
        varchar phone
        varchar role
        boolean active
    }

    %% apnadda_user
    USER_PROFILES {
        bigint user_id PK
        varchar full_name
        varchar email
        varchar phone
        varchar default_postal_code
        double preferred_latitude
        double preferred_longitude
    }

    USER_ADDRESSES {
        bigint id PK
        bigint user_id
        varchar recipient_name
        varchar phone
        varchar street_address
        varchar postal_code
        double latitude
        double longitude
        boolean is_default
    }

    %% apnadda_seller
    SHOPS {
        bigint id PK
        bigint seller_user_id UK
        varchar shop_name
        varchar shop_category
        varchar postal_code
        double latitude
        double longitude
        double delivery_radius_km
        varchar status
        numeric min_order_amount
        numeric base_delivery_fee
        numeric free_delivery_threshold
    }

    SHOP_SERVICEABLE_PIN_CODES {
        bigint shop_id FK
        varchar postal_code
    }

    %% apnadda_catalog
    CANONICAL_PRODUCTS {
        bigint id PK
        varchar name
        varchar brand
        varchar category
        varchar unit
        numeric package_size
        varchar barcode
        varchar image_url
        boolean is_active
    }

    CATEGORIES {
        bigint id PK
        varchar name UK
        varchar description
        varchar icon_url
    }

    %% apnadda_inventory
    SELLER_LISTINGS {
        bigint id PK
        bigint shop_id
        bigint canonical_product_id
        numeric mrp
        numeric selling_price
        numeric discount_percentage
        integer stock_quantity
        integer reserved_quantity
        varchar status
    }

    %% apnadda_cart
    CART_ITEMS {
        bigint id PK
        bigint user_id
        bigint listing_id
        integer quantity
    }

    %% apnadda_order
    ORDERS {
        bigint id PK
        varchar order_number UK
        bigint customer_user_id
        bigint delivery_address_id
        varchar address_snapshot
        varchar overall_status
        varchar payment_method
        varchar payment_status
        numeric grand_total
    }

    FULFILLMENT_GROUPS {
        bigint id PK
        bigint order_id FK
        bigint shop_id
        varchar shop_name
        varchar status
        numeric delivery_fee
        numeric group_total
    }

    ORDER_ITEMS {
        bigint id PK
        bigint fulfillment_group_id FK
        bigint listing_id
        bigint canonical_product_id
        varchar product_name
        numeric unit_price_snapshot
        integer quantity
        numeric item_subtotal
    }

    %% Physical intra-db relationships
    SHOPS ||--o{ SHOP_SERVICEABLE_PIN_CODES : "has"
    ORDERS ||--|{ FULFILLMENT_GROUPS : "splits into"
    FULFILLMENT_GROUPS ||--|{ ORDER_ITEMS : "contains"

    %% Logical cross-service links (dashed in thought)
    USERS ||..o| USER_PROFILES : "user_id"
    USERS ||..o{ USER_ADDRESSES : "user_id"
    USERS ||..o| SHOPS : "seller_user_id"
    CANONICAL_PRODUCTS ||..o{ SELLER_LISTINGS : "canonical_product_id"
    SHOPS ||..o{ SELLER_LISTINGS : "shop_id"
    SELLER_LISTINGS ||..o{ CART_ITEMS : "listing_id"
    USERS ||..o{ CART_ITEMS : "user_id"
    USERS ||..o{ ORDERS : "customer_user_id"
    SHOPS ||..o{ FULFILLMENT_GROUPS : "shop_id"
```

---

## 3. Database Schema Details & Constraints

### 3.1 `apnadda_auth`
- **Table:** `users`
- **Primary Key:** `id` (bigserial)
- **Uniqueness Constraints:** `UNIQUE (email)`
- **Security Design:** The `password` column holds 60-character BCrypt hashes. Cleartext passwords never touch persistence.

### 3.2 `apnadda_user`
- **Table:** `user_profiles`
  - **Primary Key:** `user_id` (matches `id` from `apnadda_auth.users`).
- **Table:** `user_addresses`
  - **Primary Key:** `id` (bigserial).
  - **Index:** `idx_user_address_user` on `user_id`.
  - **Coordinates:** Stores `latitude` and `longitude` as `Double` precision numbers for geodesic distance math.

### 3.3 `apnadda_seller`
- **Table:** `shops`
  - **Primary Key:** `id` (bigserial).
  - **Uniqueness Constraints:** `UNIQUE (seller_user_id)` — One seller account owns exactly one shop.
  - **Status Enum:** `REGISTERED`, `PROFILE_INCOMPLETE`, `PENDING_VERIFICATION`, `APPROVED`, `ACTIVE`, `REJECTED`, `SUSPENDED`.
- **Table:** `shop_serviceable_pin_codes`
  - **Foreign Key:** `shop_id REFERENCES shops(id) ON DELETE CASCADE`.
  - **Primary Key:** Composite `(shop_id, postal_code)`.

### 3.4 `apnadda_catalog`
- **Table:** `canonical_products`
  - **Primary Key:** `id` (bigserial).
  - **Indexes:**
    - `idx_canonical_category` on `category`
    - `idx_canonical_brand` on `brand`
    - `idx_canonical_name` on `name`
  - **Key Attributes:** `name`, `brand`, `category`, `unit`, `package_size`, `barcode`, `image_url`. Does not include price or stock!

### 3.5 `apnadda_inventory`
- **Table:** `seller_listings`
  - **Primary Key:** `id` (bigserial).
  - **Uniqueness Constraints:** `UNIQUE (shop_id, canonical_product_id)`. Prevents duplicate listings for the same item within the same shop.
  - **Indexes:**
    - `idx_listing_canonical_product` on `canonical_product_id`
    - `idx_listing_shop` on `shop_id`
    - `idx_listing_status` on `status`
  - **Stock Tracking:** `stock_quantity` (physical stock on shelf) and `reserved_quantity` (held by in-flight checkouts).

### 3.6 `apnadda_cart`
- **Table:** `cart_items`
  - **Primary Key:** `id` (bigserial).
  - **Uniqueness Constraints:** `UNIQUE (user_id, listing_id)`. Adding an existing item increments quantity rather than creating a duplicate row.

### 3.7 `apnadda_order`
- **Table:** `orders`
  - **Primary Key:** `id` (bigserial).
  - **Uniqueness Constraints:** `UNIQUE (order_number)` (e.g., `ORD-20261027001500-4821`).
- **Table:** `fulfillment_groups`
  - **Primary Key:** `id` (bigserial).
  - **Foreign Key:** `order_id REFERENCES orders(id) ON DELETE CASCADE`.
  - **Shop Pointer:** `shop_id` (logical reference to `apnadda_seller.shops.id`).
- **Table:** `order_items`
  - **Primary Key:** `id` (bigserial).
  - **Foreign Key:** `fulfillment_group_id REFERENCES fulfillment_groups(id) ON DELETE CASCADE`.
  - **Snapshot Fields:** `unit_price_snapshot`, `product_name`, `brand`, `image_url`.

---

## 4. Foreign Key vs. Logical Identifier Reference

In a monolith, cross-table relationships use SQL foreign keys:
```sql
-- MONOLITHIC PATTERN (DOES NOT EXIST ACROSS SERVICES IN APNADDA):
ALTER TABLE orders ADD CONSTRAINT fk_user FOREIGN KEY (customer_user_id) REFERENCES users(id);
```

In ApnaDDA's microservices architecture:
1. `customer_user_id` in `orders` is a plain `bigint` column storing the ID issued by `auth-service`.
2. **Why?** `orders` lives in the `apnadda_order` database, while `users` lives in the `apnadda_auth` database. PostgreSQL cannot enforce a foreign key across two different databases.
3. **How Referential Integrity is Enforced:**
   - The application layer acts as the integrity validator. Before creating an order, `order-service` calls `user-service` over Feign HTTP to verify the address and user identity.
   - If a user changes their profile or address later, the `order` record retains an **immutable snapshot string** (`address_snapshot`) so historical orders remain unchanged.

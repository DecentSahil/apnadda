# ApnaDDA — System & Business Architecture Overview

---

## 1. Business Purpose & Problem Statement

### 1.1 The Hyperlocal Retail Challenge
In Indian urban and semi-urban neighborhoods, daily commerce is powered by local brick-and-mortar merchants: Kirana shops, neighborhood dairies, produce markets, and general provision stores. 

While conventional e-commerce giants (Amazon, Flipkart) excel at consumer electronics and fashion, they are ill-suited for daily essentials due to 24–72 hour shipping windows and centralized warehouse logistics. On the other end, quick-commerce dark stores (Blinkit, Zepto, Instamart) often exclude local neighborhood shopkeepers entirely, disintermediating the Kirana ecosystem.

### 1.2 The ApnaDDA Solution
**ApnaDDA** is a **hyperlocal multi-vendor marketplace platform** that empowers physical shopkeepers by giving them digital storefronts while giving nearby residents complete pricing visibility.

The core differentiator is **Canonical Product Aggregation & Multi-Seller Price Comparison**:
- When multiple shops within a 5 km radius stock the identical branded item (e.g., *Tata Tea Gold 500 g* or *Amul Butter 500 g*), ApnaDDA shows the customer side-by-side offers highlighting:
  1. 🟢 **Lowest Shelf Price** (the absolute cheapest product price).
  2. 🟡 **Lowest Total Cost** (product price + distance-based delivery fee - free delivery discounts).
  3. 🔵 **Nearest Store** (minimum physical geodesic distance in km).
  4. 🏷️ **Best Overall Offer** (considering merchant minimum order values and in-stock guarantees).

---

## 2. User Personas & Core Capabilities

```mermaid
graph TD
    classDef customer fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef seller fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef admin fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;

    User([ApnaDDA Platform Users])
    
    Customer["🧑 Customer (ROLE_CUSTOMER)<br/>• Search products & browse categories<br/>• Discover nearby stores by GPS/PIN<br/>• Real-time price comparison engine<br/>• Multi-seller cart & unified checkout<br/>• Track multi-shop delivery groups"]:::customer
    
    Seller["🏪 Seller (ROLE_SELLER)<br/>• Register & submit shop KYC/profile<br/>• Configure delivery radius & fees<br/>• Map canonical products to inventory<br/>• Set MRP, selling price & stock<br/>• Process & advance order packages"]:::seller
    
    Admin["🛡️ Administrator (ROLE_ADMIN)<br/>• Inspect pending seller verification queue<br/>• Approve, reject, or suspend shops<br/>• Maintain canonical catalog & categories<br/>• View system metrics & audit logs"]:::admin

    User --> Customer
    User --> Seller
    User --> Admin
```

### 2.1 The Customer Experience
1. **Location Context:** The customer selects their current GPS coordinates or enters a 6-digit PIN code (e.g., `110001` - Connaught Place, New Delhi).
2. **Product Search & Discovery:** Searches for an item or category. Rather than seeing 20 duplicate listings for the same flour brand, the customer sees one canonical product card showing: *"Available from 4 nearby shops starting at ₹245"*.
3. **Price Comparison:** Clicking *Compare Offers* brings up side-by-side cards from nearby stores, showing distances (e.g., 1.4 km, 3.2 km), shop operating hours, delivery fees, and stock levels.
4. **Multi-Seller Cart:** The customer can add a dairy item from *Delhi Fresh Dairy* and pulses from *Aggarwal Provisions* into a single unified shopping cart.
5. **Checkout & Fulfillment Tracking:** At checkout, the order is placed as a master order and split into two distinct fulfillment groups. The customer tracks each shopkeeper's preparation and delivery independently.

### 2.2 The Seller Experience
1. **Registration & Onboarding:** The shopkeeper registers with email, phone, and password. Their account is assigned `ROLE_SELLER`.
2. **Shop Profile Setup:** On `/seller/dashboard`, they submit shop metadata: shop name, address, GPS coordinates, delivery radius (e.g., 6.0 km), serviceable PIN codes, base delivery fee (₹30), and free delivery threshold (₹499).
3. **Verification State Machine:** The shop transitions to `PENDING_VERIFICATION`. The seller cannot publish public listings until an administrator approves the shop (`ACTIVE`).
4. **Publishing Listings:** The seller searches the standardized canonical catalog (e.g., *Fortune Sunflower Oil 1 L*), inputs their MRP (₹160), selling price (₹145), and stock quantity (40 units).
5. **Fulfillment Management:** Incoming orders appear on the seller's dashboard. The seller transitions items through `CONFIRMED` → `PROCESSING` → `SHIPPED` → `DELIVERED`.

### 2.3 The Administrator Experience
1. **Verification Queue:** Admins access `/admin/dashboard` to inspect shops awaiting verification, reviewing addresses, phone numbers, and delivery boundaries.
2. **Shop Moderation:** The admin clicks *Approve* (activating the shop) or *Reject* (providing an audit reason).
3. **Audit Logging:** Every administrative action is automatically written to the `audit_logs` table in `apnadda_admin` with timestamp, admin ID, target resource, and action description.

---

## 3. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Frontend Clients"]
        WebUI["React 18 + Vite + TS SPA<br/>Port: 3000"]
    end

    subgraph GatewayLayer["Ingress & Routing Layer"]
        Gateway["Spring Cloud API Gateway<br/>Port: 8080<br/>• Path Routing (/api/v1/**)<br/>• Correlation ID (X-Correlation-Id)<br/>• Global CORS"]
        Eureka["Netflix Eureka Service Registry<br/>Port: 8761<br/>• Service Discovery<br/>• Health Heartbeats"]
    end

    subgraph CoreServices["Domain Microservices (Spring Boot 3.3.4, Java 21)"]
        AuthSvc["auth-service<br/>Port: 8081"]
        UserSvc["user-service<br/>Port: 8082"]
        SellerSvc["seller-service<br/>Port: 8083"]
        CatalogSvc["catalog-service<br/>Port: 8084"]
        InventorySvc["inventory-service<br/>Port: 8085"]
        DiscoverySvc["discovery-comparison-service<br/>Port: 8086 (Stateless)"]
        CartSvc["cart-service<br/>Port: 8087"]
        OrderSvc["order-service<br/>Port: 8088"]
        PaymentSvc["payment-service<br/>Port: 8089"]
        NotifSvc["notification-service<br/>Port: 8090"]
        AdminSvc["admin-service<br/>Port: 8091"]
    end

    subgraph SharedLib["Shared Infrastructure"]
        CommonLib["common-library<br/>• ApiResponse & PageResponse<br/>• Security (JwtUtils, Filter)<br/>• GeoUtils (Haversine)<br/>• GlobalExceptionHandler"]
    end

    subgraph StorageLayer["Persistence Layer (PostgreSQL 16)"]
        DB_Auth[("apnadda_auth")]
        DB_User[("apnadda_user")]
        DB_Seller[("apnadda_seller")]
        DB_Catalog[("apnadda_catalog")]
        DB_Inventory[("apnadda_inventory")]
        DB_Cart[("apnadda_cart")]
        DB_Order[("apnadda_order")]
        DB_Payment[("apnadda_payment")]
        DB_Notif[("apnadda_notification")]
        DB_Admin[("apnadda_admin")]
    end

    %% Routing
    WebUI -->|HTTP /api/v1/*| Gateway
    Gateway -.->|Resolve Instances| Eureka
    Gateway -->|lb://auth-service| AuthSvc
    Gateway -->|lb://user-service| UserSvc
    Gateway -->|lb://seller-service| SellerSvc
    Gateway -->|lb://catalog-service| CatalogSvc
    Gateway -->|lb://inventory-service| InventorySvc
    Gateway -->|lb://discovery-comparison-service| DiscoverySvc
    Gateway -->|lb://cart-service| CartSvc
    Gateway -->|lb://order-service| OrderSvc
    Gateway -->|lb://payment-service| PaymentSvc
    Gateway -->|lb://notification-service| NotifSvc
    Gateway -->|lb://admin-service| AdminSvc

    %% Service Registrations
    AuthSvc -.-> Eureka
    UserSvc -.-> Eureka
    SellerSvc -.-> Eureka
    CatalogSvc -.-> Eureka
    InventorySvc -.-> Eureka
    DiscoverySvc -.-> Eureka
    CartSvc -.-> Eureka
    OrderSvc -.-> Eureka
    PaymentSvc -.-> Eureka
    NotifSvc -.-> Eureka
    AdminSvc -.-> Eureka

    %% Shared Library Usage
    CommonLib -.-> AuthSvc & UserSvc & SellerSvc & CatalogSvc & InventorySvc & DiscoverySvc & CartSvc & OrderSvc & PaymentSvc & NotifSvc & AdminSvc

    %% Inter-service Feign calls
    DiscoverySvc -->|Feign| CatalogSvc & SellerSvc & InventorySvc
    CartSvc -->|Feign| CatalogSvc & SellerSvc & InventorySvc
    OrderSvc -->|Feign| CartSvc & UserSvc & InventorySvc
    AdminSvc -->|Feign| SellerSvc & CatalogSvc

    %% Database Connections
    AuthSvc --> DB_Auth
    UserSvc --> DB_User
    SellerSvc --> DB_Seller
    CatalogSvc --> DB_Catalog
    InventorySvc --> DB_Inventory
    CartSvc --> DB_Cart
    OrderSvc --> DB_Order
    PaymentSvc --> DB_Payment
    NotifSvc --> DB_Notif
    AdminSvc --> DB_Admin
```

---

## 4. Architectural Decisions & Technical Trade-Offs

### 4.1 Microservices vs. Monolith
- **Decision:** Split the domain into 11 distinct microservices and 1 shared library rather than building a single Spring Boot monolith.
- **Benefits:** 
  - Independent scaling (e.g., read-heavy `discovery-comparison-service` can scale out replicas without scaling `order-service`).
  - Isolated database schemas prevent foreign key locks across service boundaries.
- **Trade-offs & Failure Scenarios:**
  - Network latency between services during multi-call aggregations (e.g., `discovery-comparison-service` calls 3 separate services via Feign).
  - Distributed consistency challenges during checkout if one service succeeds while another fails.

### 4.2 Database-Per-Service Pattern
- **Decision:** Each service owns its dedicated PostgreSQL database schema (`apnadda_auth`, `apnadda_seller`, etc.).
- **Implementation Reality:** In development and Docker Compose, all 10 databases are hosted on a single PostgreSQL 16 server instance initialized by [`docker/init-db.sql`](file:///c:/backend/apnadda/docker/init-db.sql). However, no service connects to another service's database directly.
- **Benefits:** Strict domain encapsulation. A schema migration in `catalog-service` cannot break `order-service`.
- **Trade-offs:** No physical SQL foreign keys exist across database boundaries. Referential integrity is maintained at the application/API layer.

### 4.3 Centralized API Gateway & Correlation Tracking
- **Decision:** Spring Cloud Gateway runs at port `8080` as the single public entry point for all frontend traffic.
- **Implementation Details:**
  - Configured with `lb://<service-name>` routing rules to discover backend microservices dynamically from Eureka.
  - Injects a unique `X-Correlation-Id` UUID header via [`CorrelationIdFilter`](file:///c:/backend/apnadda/api-gateway/src/main/java/com/apnadda/gateway/filter/CorrelationIdFilter.java) on all requests for end-to-end request tracing.
  - Configures global CORS to permit requests from the frontend SPA.

### 4.4 Decentralized JWT Validation
- **Decision:** The API Gateway acts as a reverse proxy and correlation generator, but **does not** decode or validate JWT tokens.
- **Implementation Details:** Downstream services include `common-library`, which registers [`JwtAuthenticationFilter`](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/security/JwtAuthenticationFilter.java). Each service validates the token's cryptographic signature locally using the shared HMAC-SHA256 secret key.
- **Benefits:** Stateless execution; eliminates a centralized authentication bottleneck. Downstream services obtain user details and roles (`ROLE_CUSTOMER`, `ROLE_SELLER`, `ROLE_ADMIN`) immediately in their local `SecurityContext`.

### 4.5 Synchronous Feign Inter-Service Communication
- **Decision:** Services communicate synchronously over HTTP using Spring Cloud OpenFeign interfaces rather than an asynchronous event bus (like Kafka or RabbitMQ).
- **Benefits:** Simple, predictable call stack with immediate consistency for user-facing reads and writes.
- **Trade-offs & Vulnerabilities:** Temporal coupling. If `inventory-service` is down, `discovery-comparison-service`, `cart-service`, and `order-service` will fail. Without circuit breakers (Resilience4j) or fallback methods, upstream calls can experience cascading thread starvation under heavy load.

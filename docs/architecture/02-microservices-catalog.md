# ApnaDDA — Microservices Catalog & Boundaries

This catalog documents all 14 discovered modules in the ApnaDDA ecosystem. Every service has been verified directly against its source code, configuration files, and Maven POMs.

---

## Service Summary Matrix

| Module | Type | Port | Database | Primary Responsibility |
|---|---|---|---|---|
| [common-library](file:///c:/backend/apnadda/common-library) | Shared Library | N/A | None | Domain DTOs, Enums, Security Filter, Exceptions, Geo Math |
| [service-registry](file:///c:/backend/apnadda/service-registry) | Infrastructure | `8761` | None | Netflix Eureka Service Discovery & Heartbeat Registry |
| [api-gateway](file:///c:/backend/apnadda/api-gateway) | Ingress | `8080` | None | Spring Cloud Gateway, Global CORS, `X-Correlation-Id` |
| [auth-service](file:///c:/backend/apnadda/auth-service) | Core Domain | `8081` | `apnadda_auth` | User Registration, Login, BCrypt Password Hashing, JWT Issuance |
| [user-service](file:///c:/backend/apnadda/user-service) | Core Domain | `8082` | `apnadda_user` | User Profiles, Geocoded Delivery Addresses, Default Address Selection |
| [seller-service](file:///c:/backend/apnadda/seller-service) | Core Domain | `8083` | `apnadda_seller` | Shop Onboarding, Delivery Radius, Serviceable PINs, Opening Hours |
| [catalog-service](file:///c:/backend/apnadda/catalog-service) | Core Domain | `8084` | `apnadda_catalog` | Standardized Canonical Product Catalog, Brands, Categories, Barcodes |
| [inventory-service](file:///c:/backend/apnadda/inventory-service) | Core Domain | `8085` | `apnadda_inventory` | Shop Listings, MRP, Selling Price, Stock, Pessimistic Locking |
| [discovery-comparison-service](file:///c:/backend/apnadda/discovery-comparison-service) | Aggregator | `8086` | None (Stateless) | Haversine Proximity, Multi-Seller Price Comparison & Offer Ranking |
| [cart-service](file:///c:/backend/apnadda/cart-service) | Core Domain | `8087` | `apnadda_cart` | Shopping Cart, Multi-Seller Grouping, Dynamic Total Revalidation |
| [order-service](file:///c:/backend/apnadda/order-service) | Core Domain | `8088` | `apnadda_order` | Checkout, Stock Reservation, Price Snapshots, Fulfillment Groups |
| [payment-service](file:///c:/backend/apnadda/payment-service) | Core Domain | `8089` | `apnadda_payment` | Payment Transaction Records, COD & Simulated Online Payments |
| [notification-service](file:///c:/backend/apnadda/notification-service) | Core Domain | `8090` | `apnadda_notification` | In-App Notifications, Order Status Alerts, Unread Counters |
| [admin-service](file:///c:/backend/apnadda/admin-service) | Core Domain | `8091` | `apnadda_admin` | Seller Approval Queue, Shop Verification, Audit Log Recording |

---

## 1. common-library (Shared Module)

- **Purpose in Simple Language:** A shared Java library containing standardized data formats, exception handlers, security tokens, and formulas so developers don't rewrite them in every service.
- **Business Responsibilities:**
  - Standardizes REST JSON envelopes ([ApiResponse.java](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/dto/ApiResponse.java) and [PageResponse.java](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/dto/PageResponse.java)).
  - Provides the HMAC-SHA256 JWT utility ([JwtUtils.java](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/security/JwtUtils.java)) and security filter ([JwtAuthenticationFilter.java](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/security/JwtAuthenticationFilter.java)).
  - Contains all shared domain enums: `Role`, `OrderStatus`, `SellerStatus`, `ListingStatus`, `PaymentStatus`, `PaymentMethod`, `FulfillmentType`.
  - Implements the Haversine distance formula and dynamic delivery fee calculation ([GeoUtils.java](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/geo/GeoUtils.java)).
  - Provides global REST exception handling ([GlobalExceptionHandler.java](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/exception/GlobalExceptionHandler.java)).
- **What It Does NOT Own:** It has no database, no HTTP endpoints, and no business logic specific to a single service.
- **Dependencies:** `spring-boot-starter-web`, `spring-boot-starter-security`, `jjwt-api`, `spring-boot-starter-validation`.

---

## 2. service-registry

- **Purpose in Simple Language:** The telephone directory for microservices. When a service boots up, it reports its IP and port here so other services can find it.
- **Business Responsibilities:** Runs a standalone Netflix Eureka Server on port `8761`. Tracks heartbeats and instance health for all backend services.
- **Application Entry Point:** [`ServiceRegistryApplication.java`](file:///c:/backend/apnadda/service-registry/src/main/java/com/apnadda/registry/ServiceRegistryApplication.java) annotated with `@EnableEurekaServer`.
- **Database Ownership:** None (stores registered instance records in in-memory caches).
- **Configuration Highlights:** [`application.yml`](file:///c:/backend/apnadda/service-registry/src/main/resources/application.yml) sets `register-with-eureka: false` and `fetch-registry: false` since it is the registry itself.

---

## 3. api-gateway

- **Purpose in Simple Language:** The single front door for the entire backend. The browser talks only to port `8080`, and the gateway forwards each request to the right service.
- **Business Responsibilities:**
  - Reverse proxy routing for all `/api/v1/**` endpoints using Spring Cloud Gateway reactive routes.
  - Dynamically resolves service URLs using Eureka (`lb://auth-service`, `lb://order-service`, etc.).
  - Generates and injects a tracking ID ([`CorrelationIdFilter.java`](file:///c:/backend/apnadda/api-gateway/src/main/java/com/apnadda/gateway/filter/CorrelationIdFilter.java)) into the `X-Correlation-Id` header.
  - Configures global CORS to permit requests from the React frontend.
- **What It Does NOT Own:** Does not execute JWT token validation or role checks; it forwards the `Authorization: Bearer <token>` header downstream untouched.
- **Database Ownership:** None.

---

## 4. auth-service

- **Purpose in Simple Language:** Manages user login, registration, password security, and identity tokens.
- **Business Responsibilities:**
  - Registers new users with BCrypt-hashed passwords. Public registration is permitted for `CUSTOMER` and `SELLER` roles; public registration as `ADMIN` is rejected.
  - Authenticates login requests and signs 24-hour HMAC-SHA256 JWT tokens containing `userId`, `email`, and `role`.
  - Provides `/api/v1/auth/me` to fetch current user profile.
  - Provides `/api/v1/auth/seed-admin` to seed an administrative account if none exists.
- **Key Files:**
  - Entry Point: [`AuthServiceApplication.java`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/AuthServiceApplication.java)
  - Controller: [`AuthController.java`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/controller/AuthController.java)
  - Service: [`AuthService.java`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/service/AuthService.java)
  - Entity: [`User.java`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/entity/User.java)
- **Database Ownership:** `apnadda_auth` (table: `users`).

---

## 5. user-service

- **Purpose in Simple Language:** Manages customer profiles and multiple delivery addresses with GPS coordinates.
- **Business Responsibilities:**
  - Stores user profile preferences (default postal code, preferred latitude and longitude).
  - Manages multiple delivery addresses per customer with street address, locality, city, state, postal code, and latitude/longitude.
  - Manages default address switching (ensuring only one address is default at a time).
  - Exposes address lookup by ID for order checkout.
- **Key Files:**
  - Entry Point: [`UserServiceApplication.java`](file:///c:/backend/apnadda/user-service/src/main/java/com/apnadda/user/UserServiceApplication.java)
  - Controller: [`UserController.java`](file:///c:/backend/apnadda/user-service/src/main/java/com/apnadda/user/controller/UserController.java)
  - Service: [`UserService.java`](file:///c:/backend/apnadda/user-service/src/main/java/com/apnadda/user/service/UserService.java)
  - Entities: [`UserProfile.java`](file:///c:/backend/apnadda/user-service/src/main/java/com/apnadda/user/entity/UserProfile.java), [`Address.java`](file:///c:/backend/apnadda/user-service/src/main/java/com/apnadda/user/entity/Address.java)
- **Database Ownership:** `apnadda_user` (tables: `user_profiles`, `user_addresses`).

---

## 6. seller-service

- **Purpose in Simple Language:** Manages physical shops, their operating hours, locations, delivery radius, and onboarding verification statuses.
- **Business Responsibilities:**
  - Allows registered sellers (`ROLE_SELLER`) to create and update their shop profile.
  - Enforces onboarding lifecycle states: `REGISTERED` → `PROFILE_INCOMPLETE` → `PENDING_VERIFICATION` → `APPROVED` → `ACTIVE`.
  - Configures delivery parameters: `deliveryRadiusKm`, `serviceablePostalCodes`, `minOrderAmount`, `baseDeliveryFee`, `freeDeliveryThreshold`.
  - Exposes public shop discovery filtered by category, location coordinates, and radius.
  - Provides administrative approval and rejection endpoints.
- **Key Files:**
  - Entry Point: [`SellerServiceApplication.java`](file:///c:/backend/apnadda/seller-service/src/main/java/com/apnadda/seller/SellerServiceApplication.java)
  - Controller: [`SellerController.java`](file:///c:/backend/apnadda/seller-service/src/main/java/com/apnadda/seller/controller/SellerController.java)
  - Service: [`SellerService.java`](file:///c:/backend/apnadda/seller-service/src/main/java/com/apnadda/seller/service/SellerService.java)
  - Entity: [`Shop.java`](file:///c:/backend/apnadda/seller-service/src/main/java/com/apnadda/seller/entity/Shop.java)
- **Database Ownership:** `apnadda_seller` (tables: `shops`, `shop_serviceable_pin_codes`).

---

## 7. catalog-service

- **Purpose in Simple Language:** Manages the standardized, single-source master list of consumer products (e.g., brand, package size, barcode, image) without seller prices or stock.
- **Business Responsibilities:**
  - Maintains `CanonicalProduct` entities (brand, category, subcategory, unit, package size, barcode, image).
  - Maintains product `Category` entities (name, description, icon URL).
  - Provides keyword searching, category filtering, and paginated browsing for consumers and sellers.
- **Key Files:**
  - Entry Point: [`CatalogServiceApplication.java`](file:///c:/backend/apnadda/catalog-service/src/main/java/com/apnadda/catalog/CatalogServiceApplication.java)
  - Controller: [`CatalogController.java`](file:///c:/backend/apnadda/catalog-service/src/main/java/com/apnadda/catalog/controller/CatalogController.java)
  - Service: [`CatalogService.java`](file:///c:/backend/apnadda/catalog-service/src/main/java/com/apnadda/catalog/service/CatalogService.java)
  - Entities: [`CanonicalProduct.java`](file:///c:/backend/apnadda/catalog-service/src/main/java/com/apnadda/catalog/entity/CanonicalProduct.java), [`Category.java`](file:///c:/backend/apnadda/catalog-service/src/main/java/com/apnadda/catalog/entity/Category.java)
- **Database Ownership:** `apnadda_catalog` (tables: `canonical_products`, `categories`).

---

## 8. inventory-service

- **Purpose in Simple Language:** Manages a seller's specific shelf offer for a canonical product, including price, discounts, and available stock.
- **Business Responsibilities:**
  - Links a `shopId` to a `canonicalProductId` via [`SellerListing`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/entity/SellerListing.java).
  - Enforces a unique constraint: a shop cannot create multiple listings for the same canonical product.
  - Tracks `stockQuantity` and `reservedQuantity`. Computes `availableStock = stockQuantity - reservedQuantity`.
  - Implements concurrency-safe stock reservation using `@Lock(LockModeType.PESSIMISTIC_WRITE)`.
  - Provides `reserveStock`, `releaseStock`, and `commitStock` endpoints called during checkout.
- **Key Files:**
  - Entry Point: [`InventoryServiceApplication.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/InventoryServiceApplication.java)
  - Controller: [`InventoryController.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/controller/InventoryController.java)
  - Service: [`InventoryService.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/service/InventoryService.java)
  - Repository: [`SellerListingRepository.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/repository/SellerListingRepository.java)
  - Entity: [`SellerListing.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/entity/SellerListing.java)
- **Database Ownership:** `apnadda_inventory` (table: `seller_listings`).

---

## 9. discovery-comparison-service

- **Purpose in Simple Language:** The brain of the marketplace. It compares prices across multiple shops near the customer and picks the cheapest, nearest, and best deals.
- **Business Responsibilities:**
  - Calls `catalog-service` to fetch product metadata.
  - Calls `inventory-service` to fetch all active seller listings for that product.
  - Calls `seller-service` to fetch verified, active shops near the buyer's GPS coordinates or PIN code.
  - Uses `GeoUtils.calculateDistanceKm` to filter out shops outside their delivery radius.
  - Uses `GeoUtils.computeDeliveryFee` to compute dynamic delivery fees and `estimatedTotalCost`.
  - Tags and sorts offers: `Lowest Product Price`, `Lowest Total Cost`, `Nearest Shop`, `Best Overall Offer`.
- **Key Files:**
  - Entry Point: [`DiscoveryServiceApplication.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/DiscoveryServiceApplication.java)
  - Controller: [`DiscoveryController.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/controller/DiscoveryController.java)
  - Service: [`ComparisonEngineService.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/service/ComparisonEngineService.java)
  - Clients: [`CatalogClient.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/client/CatalogClient.java), [`SellerClient.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/client/SellerClient.java), [`InventoryClient.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/client/InventoryClient.java)
- **Database Ownership:** **None (Stateless)**.

---

## 10. cart-service

- **Purpose in Simple Language:** Manages the user's shopping cart, grouping items by seller shop and revalidating prices and stock in real time.
- **Business Responsibilities:**
  - Persists minimal cart items: `userId`, `listingId`, `quantity`. Does not persist stale prices.
  - When calculating the cart summary ([`getCartSummary`](file:///c:/backend/apnadda/cart-service/src/main/java/com/apnadda/cart/service/CartService.java#L36)), it fetches live listing prices from `inventory-service`, shop fees from `seller-service`, and product names from `catalog-service`.
  - Partitions items into `CartSellerGroupDto` lists with per-seller subtotal, delivery fee, and minimum order validation.
- **Key Files:**
  - Entry Point: [`CartServiceApplication.java`](file:///c:/backend/apnadda/cart-service/src/main/java/com/apnadda/cart/CartServiceApplication.java)
  - Controller: [`CartController.java`](file:///c:/backend/apnadda/cart-service/src/main/java/com/apnadda/cart/controller/CartController.java)
  - Service: [`CartService.java`](file:///c:/backend/apnadda/cart-service/src/main/java/com/apnadda/cart/service/CartService.java)
  - Entity: [`CartItem.java`](file:///c:/backend/apnadda/cart-service/src/main/java/com/apnadda/cart/entity/CartItem.java)
- **Database Ownership:** `apnadda_cart` (table: `cart_items`).

---

## 11. order-service

- **Purpose in Simple Language:** Orchestrates the checkout process, reserves inventory, creates immutable price records, and splits orders into seller fulfillment packages.
- **Business Responsibilities:**
  - Validates delivery address and checks seller minimum order rules.
  - Coordinates two-phase stock locking: calls `inventoryClient.reserveStock`. If any item fails, it compensates by calling `releaseStock` and aborts checkout.
  - Snapshots prices, names, and images into [`OrderItem`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/entity/OrderItem.java) so future price changes do not alter historic receipts.
  - Splits the order into one or more [`FulfillmentGroup`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/entity/FulfillmentGroup.java) records, allowing each seller to advance their package (`CONFIRMED` → `PROCESSING` → `SHIPPED` → `DELIVERED`).
  - Commits stock deductions via `inventoryClient.commitStock` and clears the cart via `cartClient.clearCart`.
- **Key Files:**
  - Entry Point: [`OrderServiceApplication.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/OrderServiceApplication.java)
  - Controller: [`OrderController.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/controller/OrderController.java)
  - Service: [`OrderService.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/service/OrderService.java)
  - Entities: [`Order.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/entity/Order.java), [`FulfillmentGroup.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/entity/FulfillmentGroup.java), [`OrderItem.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/entity/OrderItem.java)
- **Database Ownership:** `apnadda_order` (tables: `orders`, `fulfillment_groups`, `order_items`).

---

## 12. payment-service

- **Purpose in Simple Language:** Tracks payment transactions and provides simulated confirmation for development and testing.
- **Business Responsibilities:**
  - Records payment transactions with unique references (`TXN-<UUID>`), order ID, and amount.
  - Supports `CASH_ON_DELIVERY` and simulated online payments.
  - Exposes `/api/v1/payments/{ref}/simulate-confirm` to test payment success and failure transitions in development mode (`payments.simulated-mode: true`).
- **Key Files:**
  - Entry Point: [`PaymentServiceApplication.java`](file:///c:/backend/apnadda/payment-service/src/main/java/com/apnadda/payment/PaymentServiceApplication.java)
  - Controller: [`PaymentController.java`](file:///c:/backend/apnadda/payment-service/src/main/java/com/apnadda/payment/controller/PaymentController.java)
  - Service: [`PaymentService.java`](file:///c:/backend/apnadda/payment-service/src/main/java/com/apnadda/payment/service/PaymentService.java)
  - Entity: [`PaymentTransaction.java`](file:///c:/backend/apnadda/payment-service/src/main/java/com/apnadda/payment/entity/PaymentTransaction.java)
- **Database Ownership:** `apnadda_payment` (table: `payment_transactions`).

---

## 13. notification-service

- **Purpose in Simple Language:** Stores and displays in-app notifications and alerts for buyers and shopkeepers.
- **Business Responsibilities:**
  - Stores notifications: `userId`, `title`, `message`, `channel` (`IN_APP`), `type` (`INFO`, `ORDER_STATUS`), and read status.
  - Allows users to list their notifications and mark them as read.
- **Key Files:**
  - Entry Point: [`NotificationServiceApplication.java`](file:///c:/backend/apnadda/notification-service/src/main/java/com/apnadda/notification/NotificationServiceApplication.java)
  - Controller: [`NotificationController.java`](file:///c:/backend/apnadda/notification-service/src/main/java/com/apnadda/notification/controller/NotificationController.java)
  - Service: [`NotificationService.java`](file:///c:/backend/apnadda/notification-service/src/main/java/com/apnadda/notification/service/NotificationService.java)
  - Entity: [`Notification.java`](file:///c:/backend/apnadda/notification-service/src/main/java/com/apnadda/notification/entity/Notification.java)
- **Database Ownership:** `apnadda_notification` (table: `notifications`).

---

## 14. admin-service

- **Purpose in Simple Language:** Powers the administrator dashboard to moderate sellers and inspect audit trails.
- **Business Responsibilities:**
  - Fetches the pending seller verification queue via [`SellerAdminClient`](file:///c:/backend/apnadda/admin-service/src/main/java/com/apnadda/admin/client/SellerAdminClient.java).
  - Approves or rejects seller shops with audit explanations.
  - Automatically records audit trails into [`AuditLog`](file:///c:/backend/apnadda/admin-service/src/main/java/com/apnadda/admin/entity/AuditLog.java) with admin ID, action type, and timestamp.
  - Provides high-level marketplace overview metrics.
- **Key Files:**
  - Entry Point: [`AdminServiceApplication.java`](file:///c:/backend/apnadda/admin-service/src/main/java/com/apnadda/admin/AdminServiceApplication.java)
  - Controller: [`AdminController.java`](file:///c:/backend/apnadda/admin-service/src/main/java/com/apnadda/admin/controller/AdminController.java)
  - Service: [`AdminService.java`](file:///c:/backend/apnadda/admin-service/src/main/java/com/apnadda/admin/service/AdminService.java)
  - Entity: [`AuditLog.java`](file:///c:/backend/apnadda/admin-service/src/main/java/com/apnadda/admin/entity/AuditLog.java)
- **Database Ownership:** `apnadda_admin` (table: `audit_logs`).

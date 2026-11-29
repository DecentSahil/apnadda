# ApnaDDA — REST API Contract Reference

Every endpoint documented below has been verified directly from the respective `@RestController` source code in the repository. All endpoints are accessed via the **API Gateway** on port `8080` using the prefix `/api/v1`.

---

## 1. Authentication Service (`/api/v1/auth`)
Controller: [`AuthController.java`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/controller/AuthController.java)

| HTTP Method | Endpoint | Access Role | Request Body | Description & Code Path |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | `RegisterRequest` (email, password, fullName, phone, role) | Registers new `CUSTOMER` or `SELLER`. Disallows public `ADMIN` creation. Returns JWT + `UserDto`. |
| `POST` | `/api/v1/auth/login` | Public | `LoginRequest` (email, password) | Authenticates password with BCrypt; returns signed 24-hr JWT token. |
| `GET` | `/api/v1/auth/me` | Authenticated | None | Returns currently logged-in user profile from `SecurityContext`. |
| `POST` | `/api/v1/auth/seed-admin` | Public / Dev | Query params: `email`, `password`, `name` | Ensures initial `ROLE_ADMIN` account exists if none present. |

---

## 2. User Service (`/api/v1/users`)
Controller: [`UserController.java`](file:///c:/backend/apnadda/user-service/src/main/java/com/apnadda/user/controller/UserController.java)

| HTTP Method | Endpoint | Access Role | Request Body / Params | Description & Code Path |
|---|---|---|---|---|
| `GET` | `/api/v1/users/profile` | Authenticated | None | Fetches or auto-creates user profile preferences. |
| `PUT` | `/api/v1/users/profile` | Authenticated | `UserProfile` | Updates preferred coordinates, name, phone, locality. |
| `GET` | `/api/v1/users/addresses` | Authenticated | None | Returns all saved delivery addresses for the user. |
| `GET` | `/api/v1/users/addresses/{id}` | Authenticated | Path param: `id` | Returns specific address. Ensures user owns the address unless `ROLE_ADMIN`. |
| `POST` | `/api/v1/users/addresses` | Authenticated | `AddressDto` | Creates delivery address with GPS coordinates and sets default flag. |
| `PATCH`| `/api/v1/users/addresses/{id}/default` | Authenticated | Path param: `id` | Atomically marks selected address as default; sets others to false. |
| `DELETE`| `/api/v1/users/addresses/{id}` | Authenticated | Path param: `id` | Deletes address belonging to user. |

---

## 3. Seller Service (`/api/v1/sellers`)
Controller: [`SellerController.java`](file:///c:/backend/apnadda/seller-service/src/main/java/com/apnadda/seller/controller/SellerController.java)

| HTTP Method | Endpoint | Access Role | Parameters / Body | Description & Code Path |
|---|---|---|---|---|
| `GET` | `/api/v1/sellers/shop/me` | `SELLER`, `ADMIN` | None | Returns the shop owned by the currently authenticated seller. |
| `POST` | `/api/v1/sellers/shop` | `SELLER`, `ADMIN` | `ShopDto` | Creates or updates shop profile (address, radius, opening hours). |
| `POST` | `/api/v1/sellers/shop/me/submit-verification` | `SELLER`, `ADMIN` | None | Moves shop from `PROFILE_INCOMPLETE` to `PENDING_VERIFICATION`. |
| `GET` | `/api/v1/sellers/shops/{id}` | Public | Path param: `id`, optional `lat`, `lng` | Returns shop details and calculates distance if coordinates are given. |
| `GET` | `/api/v1/sellers/shops` | Public | Params: `category`, `postalCode`, `lat`, `lng`, `radiusKm` | Lists active public shops within radius or matching PIN code. |
| `GET` | `/api/v1/sellers/admin/pending` | `ADMIN` | None | Retrieves all shops in `PENDING_VERIFICATION` status. |
| `GET` | `/api/v1/sellers/admin/all` | `ADMIN` | None | Lists all registered shops for administrative review. |
| `PATCH`| `/api/v1/sellers/admin/{id}/approve` | `ADMIN` | Path param: `id` | Approves and sets shop status to `ACTIVE`. |
| `PATCH`| `/api/v1/sellers/admin/{id}/reject` | `ADMIN` | Path param: `id`, query: `reason` | Rejects shop and records rejection reason. |
| `PATCH`| `/api/v1/sellers/admin/{id}/status` | `ADMIN` | Path param: `id`, query: `status` | Updates shop status to any `SellerStatus` enum value. |

---

## 4. Catalog Service (`/api/v1/catalog`)
Controller: [`CatalogController.java`](file:///c:/backend/apnadda/catalog-service/src/main/java/com/apnadda/catalog/controller/CatalogController.java)

| HTTP Method | Endpoint | Access Role | Parameters / Body | Description & Code Path |
|---|---|---|---|---|
| `GET` | `/api/v1/catalog/products` | Public | Params: `query`, `category`, `brand`, `page`, `size` | Searches canonical products by keyword or category. Returns `PageResponse`. |
| `GET` | `/api/v1/catalog/products/{id}` | Public | Path param: `id` | Fetches single canonical product by ID. |
| `POST` | `/api/v1/catalog/products` | `ADMIN`, `SELLER` | `CanonicalProductDto` | Adds new standardized product to canonical catalog. |
| `PUT` | `/api/v1/catalog/products/{id}` | `ADMIN` | Path param: `id`, `CanonicalProductDto` | Updates product specifications. |
| `GET` | `/api/v1/catalog/categories` | Public | None | Returns list of all categories with icons. |
| `GET` | `/api/v1/catalog/brands` | Public | None | Returns list of distinct FMCG brands in the system. |

---

## 5. Inventory Service (`/api/v1/inventory`)
Controller: [`InventoryController.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/controller/InventoryController.java)

| HTTP Method | Endpoint | Access Role | Parameters / Body | Description & Code Path |
|---|---|---|---|---|
| `POST` | `/api/v1/inventory/listings` | `SELLER`, `ADMIN` | Query: `shopId`, Body: `SellerListingDto` | Creates seller shelf listing for a canonical item. |
| `PUT` | `/api/v1/inventory/listings/{id}` | `SELLER`, `ADMIN` | Path: `id`, Query: `shopId`, Body: `SellerListingDto` | Updates selling price, MRP, min/max quantity, or status. |
| `PATCH`| `/api/v1/inventory/listings/{id}/stock` | `SELLER`, `ADMIN` | Path: `id`, Query: `stock`, `shopId` | Updates physical stock quantity. |
| `GET` | `/api/v1/inventory/listings/shop/{shopId}` | Public | Path param: `shopId` | Returns all active listings belonging to a specific shop. |
| `GET` | `/api/v1/inventory/listings/product/{canonicalProductId}` | Public | Path param: `canonicalProductId` | Returns all active listings across all shops for that canonical item. |
| `GET` | `/api/v1/inventory/listings/{id}` | Public | Path param: `id` | Fetches single listing details. |
| `POST` | `/api/v1/inventory/listings/{id}/reserve` | Internal / Auth | Path: `id`, Query: `quantity` | **Pessimistic write lock:** reserves stock for checkout. Returns boolean. |
| `POST` | `/api/v1/inventory/listings/{id}/release` | Internal / Auth | Path: `id`, Query: `quantity` | Releases reserved stock on checkout failure. |
| `POST` | `/api/v1/inventory/listings/{id}/commit` | Internal / Auth | Path: `id`, Query: `quantity` | Deducts reserved and physical stock upon successful order creation. |

---

## 6. Discovery & Comparison Service (`/api/v1/discovery`)
Controller: [`DiscoveryController.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/controller/DiscoveryController.java)

| HTTP Method | Endpoint | Access Role | Parameters | Description & Code Path |
|---|---|---|---|---|
| `GET` | `/api/v1/discovery/compare/{canonicalProductId}` | Public | Path: `canonicalProductId`, Params: `lat`, `lng`, `postalCode`, `radiusKm`, `sortBy` | Runs multi-seller comparison engine. Computes delivery fees, lowest price, nearest store, and lowest total cost. |
| `GET` | `/api/v1/discovery/search` | Public | Params: `query`, `category`, `brand`, `lat`, `lng`, `postalCode`, `radiusKm`, `page`, `size` | Searches products and enriches each result card with lowest nearby price and shop count. |
| `GET` | `/api/v1/discovery/nearby-shops` | Public | Params: `category`, `postalCode`, `lat`, `lng`, `radiusKm` | Proxies nearby shop discovery via `SellerClient`. |

---

## 7. Cart Service (`/api/v1/cart`)
Controller: [`CartController.java`](file:///c:/backend/apnadda/cart-service/src/main/java/com/apnadda/cart/controller/CartController.java)

| HTTP Method | Endpoint | Access Role | Parameters / Body | Description & Code Path |
|---|---|---|---|---|
| `GET` | `/api/v1/cart` | Authenticated | None | Revalidates cart items in real time via Feign. Partitions items into `CartSellerGroupDto` lists. |
| `POST` | `/api/v1/cart/items` | Authenticated | Query: `listingId`, `quantity` (default 1) | Adds listing to cart. If already present, increments quantity. |
| `PUT` | `/api/v1/cart/items/{id}` | Authenticated | Path: `id`, Query: `quantity` | Updates item quantity. Deletes item if quantity $\le 0$. |
| `DELETE`| `/api/v1/cart/items/{id}` | Authenticated | Path: `id` | Removes item from cart. |
| `DELETE`| `/api/v1/cart/clear` | Authenticated | None | Clears all items in user's cart (called automatically after checkout). |

---

## 8. Order Service (`/api/v1/orders`)
Controller: [`OrderController.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/controller/OrderController.java)

| HTTP Method | Endpoint | Access Role | Parameters / Body | Description & Code Path |
|---|---|---|---|---|
| `POST` | `/api/v1/orders/checkout` | Authenticated | `CreateOrderRequest` (addressId, paymentMethod, fulfillmentPreferences) | Orchestrates stock reservation, snapshots prices, splits into `FulfillmentGroup` entities, commits stock, and clears cart. |
| `GET` | `/api/v1/orders/customer` | Authenticated | None | Lists order history for current customer sorted newest first. |
| `GET` | `/api/v1/orders/{orderId}` | Authenticated | Path: `orderId` | Retrieves order details. Ensures customer owns order unless admin. |
| `GET` | `/api/v1/orders/seller/fulfillment-groups` | `SELLER`, `ADMIN` | Query: `shopId` | Returns incoming fulfillment groups for a specific seller's shop. |
| `PATCH`| `/api/v1/orders/fulfillment-groups/{groupId}/status` | `SELLER`, `ADMIN` | Path: `groupId`, Query: `status`, `shopId` | Updates seller package status (`PROCESSING`, `SHIPPED`, `DELIVERED`). |
| `PATCH`| `/api/v1/orders/{orderId}/cancel` | Authenticated | Path: `orderId`, Query: `reason` | Cancels order and cascades `CANCELLED` status to all fulfillment groups. |

---

## 9. Payment Service (`/api/v1/payments`)
Controller: [`PaymentController.java`](file:///c:/backend/apnadda/payment-service/src/main/java/com/apnadda/payment/controller/PaymentController.java)

| HTTP Method | Endpoint | Access Role | Parameters | Description & Code Path |
|---|---|---|---|---|
| `POST` | `/api/v1/payments/initiate` | Authenticated | Query: `orderId`, `amount`, `paymentMethod` | Creates payment transaction record with `TXN-<UUID>` reference. |
| `POST` | `/api/v1/payments/{ref}/simulate-confirm` | Public / Dev | Path: `ref`, Query: `success` (default true) | Development simulation of payment gateway webhook confirmation. |
| `GET` | `/api/v1/payments/order/{orderId}` | Authenticated | Path: `orderId` | Retrieves payment transaction details for an order. |

---

## 10. Notification Service (`/api/v1/notifications`)
Controller: [`NotificationController.java`](file:///c:/backend/apnadda/notification-service/src/main/java/com/apnadda/notification/controller/NotificationController.java)

| HTTP Method | Endpoint | Access Role | Parameters | Description & Code Path |
|---|---|---|---|---|
| `POST` | `/api/v1/notifications/send` | Authenticated | Query: `userId`, `title`, `message`, `channel`, `type` | Dispatches an in-app notification to a user. |
| `GET` | `/api/v1/notifications/user` | Authenticated | None | Retrieves notifications for the logged-in user. |
| `PATCH`| `/api/v1/notifications/{id}/read` | Authenticated | Path: `id` | Marks a notification as read. |

---

## 11. Admin Service (`/api/v1/admin`)
Controller: [`AdminController.java`](file:///c:/backend/apnadda/admin-service/src/main/java/com/apnadda/admin/controller/AdminController.java)

| HTTP Method | Endpoint | Access Role | Parameters | Description & Code Path |
|---|---|---|---|---|
| `GET` | `/api/v1/admin/overview` | `ADMIN` | None | Returns aggregated marketplace KPIs (total sellers, pending verification count, active count, audit log count). |
| `GET` | `/api/v1/admin/sellers/pending` | `ADMIN` | None | Returns list of shops awaiting administrative approval. |
| `GET` | `/api/v1/admin/sellers/all` | `ADMIN` | None | Returns all registered seller shops. |
| `PATCH`| `/api/v1/admin/sellers/{shopId}/approve` | `ADMIN` | Path: `shopId` | Approves shop, activates it, and creates audit log entry. |
| `PATCH`| `/api/v1/admin/sellers/{shopId}/reject` | `ADMIN` | Path: `shopId`, Query: `reason` | Rejects shop with explanation and creates audit log entry. |
| `GET` | `/api/v1/admin/audit-logs` | `ADMIN` | None | Lists historical administrative audit logs sorted newest first. |

# ApnaDDA — Security, Communication & Inter-Service Architecture

This document details how security, authentication tokens, service discovery, and inter-service HTTP communication operate in ApnaDDA.

---

## 1. Inter-Service Communication Topology & Feign Dependencies

ApnaDDA uses **Spring Cloud OpenFeign** for declarative HTTP service-to-service communication. All calls are synchronous and routed using service names registered in Netflix Eureka.

```mermaid
flowchart TD
    classDef gateway fill:#e0f7fa,stroke:#00838f,stroke-width:2px;
    classDef client fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    classDef core fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef standalone fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;

    Gateway["API Gateway (Port 8080)"]:::gateway

    subgraph AggregatorServices["Aggregator & Orchestration Services"]
        Discovery["discovery-comparison-service<br/>(Port 8086)"]:::client
        Order["order-service<br/>(Port 8088)"]:::client
        Cart["cart-service<br/>(Port 8087)"]:::client
        Admin["admin-service<br/>(Port 8091)"]:::client
    end

    subgraph CoreServices["Domain Data Services"]
        Catalog["catalog-service<br/>(Port 8084)"]:::core
        Inventory["inventory-service<br/>(Port 8085)"]:::core
        Seller["seller-service<br/>(Port 8083)"]:::core
        User["user-service<br/>(Port 8082)"]:::core
    end

    subgraph StandaloneServices["Independent Domain Services"]
        Auth["auth-service (Port 8081)"]:::standalone
        Payment["payment-service (Port 8089)"]:::standalone
        Notification["notification-service (Port 8090)"]:::standalone
    end

    %% Gateway routes
    Gateway --> Discovery & Order & Cart & Admin & Catalog & Inventory & Seller & User & Auth & Payment & Notification

    %% Feign calls from Discovery
    Discovery -->|CatalogClient| Catalog
    Discovery -->|InventoryClient| Inventory
    Discovery -->|SellerClient| Seller

    %% Feign calls from Cart
    Cart -->|CatalogClient| Catalog
    Cart -->|InventoryClient| Inventory
    Cart -->|SellerClient| Seller

    %% Feign calls from Order
    Order -->|CartClient| Cart
    Order -->|UserClient| User
    Order -->|InventoryClient| Inventory

    %% Feign calls from Admin
    Admin -->|SellerAdminClient| Seller
    Admin -->|CatalogAdminClient| Catalog
```

---

## 2. Spring Security & JWT Token Architecture

### 2.1 Token Lifecycle
1. **Generation:** When a user logs in via [`AuthService.login`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/service/AuthService.java#L63) or registers via [`AuthService.register`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/service/AuthService.java#L39), [`JwtUtils.generateToken`](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/security/JwtUtils.java#L27) constructs an HMAC-SHA256 signed token:
   - **Subject (`sub`):** User's email address.
   - **Custom Claims:** `userId` (Long), `role` (`CUSTOMER`, `SELLER`, `ADMIN`).
   - **Issued At (`iat`):** Current system timestamp.
   - **Expiration (`exp`):** Current timestamp + 24 hours (86,400,000 ms).
2. **Storage:** The frontend React client stores this token in the browser's `localStorage` under the key `apnadda_token`.
3. **Transmission:** Every subsequent authenticated API request includes the HTTP header:
   ```http
   Authorization: Bearer <jwt-token>
   ```

### 2.2 Decentralized Security Filter (`JwtAuthenticationFilter`)
File: [`common-library/src/main/java/com/apnadda/common/security/JwtAuthenticationFilter.java`](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/security/JwtAuthenticationFilter.java)

The filter extends Spring's `OncePerRequestFilter`:
1. Intercepts incoming HTTP requests.
2. Extracts the `Authorization: Bearer <token>` string.
3. Cryptographically verifies the HMAC-SHA256 signature and expiration using [`JwtUtils.validateToken`](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/security/JwtUtils.java#L62).
4. Extracts `userId`, `username`, and `role`.
5. Instantiates [`UserPrincipal`](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/security/UserPrincipal.java), which implements `UserDetails`. Its `getAuthorities()` method prefixes the role with `ROLE_` (e.g., `ROLE_SELLER`).
6. Binds a `UsernamePasswordAuthenticationToken` to `SecurityContextHolder.getContext().setAuthentication(...)`.

### 2.3 Role-Based Authorization Annotations
Controllers use Spring Security's `@PreAuthorize` annotation to restrict endpoint access:
- **Public endpoints:** No annotation; permitted by `SecurityConfig` (e.g., `/api/v1/auth/login`, `/api/v1/catalog/products/**`, `/api/v1/discovery/**`).
- **Seller-only or Admin endpoints:**
  ```java
  @PreAuthorize("hasAnyRole('SELLER', 'ADMIN')")
  @PostMapping("/listings")
  ```
- **Admin-only endpoints:**
  ```java
  @PreAuthorize("hasRole('ADMIN')")
  @RequestMapping("/api/v1/admin")
  ```

---

## 3. Token Propagation Across Feign Calls

When a user calls an orchestrating service that needs to make downstream Feign calls on their behalf (such as `order-service` calling `cart-service` or `user-service`), the authentication identity must be propagated.

In [`OrderController.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/controller/OrderController.java#L32), the controller receives:
```java
@RequestHeader("Authorization") String bearerToken
```
and passes it as an argument down to the Feign clients:
```java
// File: order-service/src/main/java/com/apnadda/order/client/UserClient.java
@GetMapping("/api/v1/users/addresses/{id}")
ApiResponse<AddressDto> getAddressById(
    @RequestHeader("Authorization") String bearerToken,
    @PathVariable("id") Long id
);
```
This ensures downstream services maintain full awareness of the calling user's identity and permissions.

---

## 4. Failure Scenarios & Network Latency

Because inter-service communication is synchronous via HTTP/Feign:

1. **Downstream Service Outage:**
   - If `inventory-service` goes down, `discovery-comparison-service`, `cart-service`, and `order-service` will fail when making Feign calls.
   - Feign will throw a `FeignException$ServiceUnavailable` or `FeignException$InternalServerError`.
   - The [`GlobalExceptionHandler`](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/exception/GlobalExceptionHandler.java#L47) catches this generic exception and responds with:
     ```json
     {
       "success": false,
       "message": "An unexpected error occurred: [503] during [GET] to [http://inventory-service/...]",
       "data": null,
       "timestamp": "2026-10-27T00:20:00"
     }
     ```
2. **Current Absence of Circuit Breakers:**
   - The current codebase does not include **Resilience4j** circuit breakers or fallback classes on the Feign interfaces.
   - If a downstream service hangs due to high database load, calling threads in `discovery-comparison-service` will block until HTTP socket timeouts expire.
3. **Absence of an Asynchronous Event Broker:**
   - There is no Kafka or RabbitMQ broker in the current implementation. All inventory decrements and cart clearances happen inline synchronously during the checkout HTTP request.

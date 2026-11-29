# ApnaDDA — Internal Service Implementation & Code Walkthrough

This document takes you inside the source code of ApnaDDA, analyzing the layered architecture, critical classes, and method implementations.

---

## 1. The Layered Architecture Pattern

Every Spring Boot microservice in ApnaDDA strictly adheres to an enterprise 6-layer separation of concerns.

```mermaid
flowchart TD
    classDef client fill:#e0f7fa,stroke:#00838f,stroke-width:2px;
    classDef controller fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef service fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef repo fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;
    classDef db fill:#ede7f6,stroke:#512da8,stroke-width:2px;
    classDef feign fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px;
    classDef sec fill:#ffebee,stroke:#c62828,stroke-width:2px;

    Client["Frontend HTTP Client / Gateway"]:::client
    SecFilter["Security Layer<br/>(JwtAuthenticationFilter)"]:::sec
    Controller["Controller Layer<br/>(@RestController, @RequestMapping)"]:::controller
    DTO["DTO & Validation Layer<br/>(Jakarta @Valid, ApiResponse)"]:::controller
    Service["Service / Business Logic Layer<br/>(@Service, @Transactional)"]:::service
    Feign["Integration Layer<br/>(@FeignClient to Remote Services)"]:::feign
    Repo["Data Access Layer<br/>(@Repository, Spring Data JPA)"]:::repo
    Entity["Persistence / Entity Layer<br/>(@Entity, @Table, @Lock)"]:::repo
    Database[("PostgreSQL Database")]:::db

    Client -->|HTTP Request| SecFilter
    SecFilter -->|Populate SecurityContext| Controller
    Controller -->|Unpack & Validate| DTO
    Controller -->|Delegate Work| Service
    Service -->|Cross-Service Remote Calls| Feign
    Service -->|Database Operations| Repo
    Repo -->|ORM Mapping| Entity
    Repo -->|SQL Queries| Database
```

### Why Controllers Do Not Contain Business Logic
In ApnaDDA, **controllers are thin orchestrators**:
1. **HTTP Protocol Decoupling:** Controllers only handle HTTP concerns: extracting headers, query parameters, `@RequestBody`, and returning HTTP status codes (`200 OK`, `201 CREATED`).
2. **Reusability:** Business logic placed in `@Service` classes can be executed by multiple controllers, background jobs, or scheduled tasks without HTTP dependencies.
3. **Transaction Boundaries:** Declarative database transactions (`@Transactional`) are applied at the service boundary. Putting database updates in a controller breaks rollback semantics when exceptions occur.

---

## 2. Representative Microservice Internal Structure: `order-service`

```mermaid
classDiagram
    direction TB
    class OrderController {
        -OrderService orderService
        +checkout(principal, bearerToken, request) ResponseEntity
        +getCustomerOrders(principal) ResponseEntity
        +getOrderById(principal, orderId) ResponseEntity
        +getSellerOrders(shopId) ResponseEntity
        +updateStatus(groupId, status, shopId) ResponseEntity
        +cancelOrder(principal, orderId, reason) ResponseEntity
    }

    class OrderService {
        -OrderRepository orderRepository
        -FulfillmentGroupRepository fulfillmentGroupRepository
        -CartClient cartClient
        -UserClient userClient
        -InventoryClient inventoryClient
        +checkout(userId, email, request, bearerToken) OrderDto
        +updateFulfillmentGroupStatus(groupId, status, shopId) FulfillmentGroupDto
        +cancelOrder(orderId, userId, reason) OrderDto
    }

    class OrderRepository {
        <<interface>>
        +findByCustomerUserIdOrderByCreatedAtDesc(userId) List~Order~
    }

    class FulfillmentGroupRepository {
        <<interface>>
        +findByShopIdOrderByCreatedAtDesc(shopId) List~FulfillmentGroup~
    }

    class Order {
        -Long id
        -String orderNumber
        -Long customerUserId
        -OrderStatus overallStatus
        -PaymentMethod paymentMethod
        -PaymentStatus paymentStatus
        -List~FulfillmentGroup~ fulfillmentGroups
    }

    class FulfillmentGroup {
        -Long id
        -Order order
        -Long shopId
        -String shopName
        -OrderStatus status
        -BigDecimal deliveryFee
        -List~OrderItem~ items
    }

    class OrderItem {
        -Long id
        -FulfillmentGroup fulfillmentGroup
        -Long listingId
        -Long canonicalProductId
        -BigDecimal unitPriceSnapshot
        -Integer quantity
    }

    OrderController --> OrderService
    OrderService --> OrderRepository
    OrderService --> FulfillmentGroupRepository
    Order "1" *-- "many" FulfillmentGroup
    FulfillmentGroup "1" *-- "many" OrderItem
```

---

## 3. Deep-Dive Code Walkthroughs

### 3.1 Authentication: `AuthService.java`
File: [`auth-service/src/main/java/com/apnadda/auth/service/AuthService.java`](file:///c:/backend/apnadda/auth-service/src/main/java/com/apnadda/auth/service/AuthService.java)

#### Method: `register(RegisterRequest request)` (Lines 38–61)
```java
@Transactional
public AuthResponse register(RegisterRequest request) {
    if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
        throw new BadRequestException("Email is already registered: " + request.getEmail());
    }

    Role assignedRole = request.getRole() != null ? request.getRole() : Role.CUSTOMER;
    // Security check: Prevent public admin registration
    if (assignedRole == Role.ADMIN) {
        throw new BadRequestException("Public registration as ADMIN is not permitted.");
    }

    User user = new User(
            request.getEmail().toLowerCase().trim(),
            passwordEncoder.encode(request.getPassword()), // BCrypt Hashing
            request.getFullName().trim(),
            request.getPhone(),
            assignedRole
    );

    User savedUser = userRepository.save(user);
    String token = jwtUtils.generateToken(savedUser.getId(), savedUser.getEmail(), savedUser.getRole());
    return new AuthResponse(token, mapToDto(savedUser));
}
```
**Key Highlights:**
- Normalizes email with `.toLowerCase().trim()`.
- Blocks unauthorized elevation to `Role.ADMIN`.
- Hashes password using Spring Security's `PasswordEncoder` (`BCryptPasswordEncoder`).
- Immediately generates and returns a signed JWT so the client is authenticated upon registration.

---

### 3.2 Concurrency-Safe Stock Reservation: `InventoryService.java`
File: [`inventory-service/src/main/java/com/apnadda/inventory/service/InventoryService.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/service/InventoryService.java)

#### Repository Method: `findByIdWithLock(Long id)`
File: [`inventory-service/src/main/java/com/apnadda/inventory/repository/SellerListingRepository.java`](file:///c:/backend/apnadda/inventory-service/src/main/java/com/apnadda/inventory/repository/SellerListingRepository.java#L28-L30)
```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT l FROM SellerListing l WHERE l.id = :id")
Optional<SellerListing> findByIdWithLock(@Param("id") Long id);
```
**Explanation:** Translates in PostgreSQL to a `SELECT ... FOR UPDATE` statement. This acquires an exclusive database row lock on the listing row, forcing any concurrent checkout requests for the same inventory item to wait until the current transaction commits or rolls back.

#### Service Method: `reserveStock(Long listingId, int quantity)` (Lines 110–123)
```java
@Transactional
public boolean reserveStock(Long listingId, int quantity) {
    SellerListing listing = listingRepository.findByIdWithLock(listingId)
            .orElseThrow(() -> new ResourceNotFoundException("Listing not found with id: " + listingId));

    if (listing.getStatus() != ListingStatus.ACTIVE || listing.getAvailableStock() < quantity) {
        return false;
    }

    listing.setReservedQuantity(listing.getReservedQuantity() + quantity);
    listing.setUpdatedAt(LocalDateTime.now());
    listingRepository.save(listing);
    return true;
}
```
**Key Highlights:**
- Checks `listing.getAvailableStock() < quantity` where `getAvailableStock() = stockQuantity - reservedQuantity`.
- Does not decrease `stockQuantity` immediately; instead increments `reservedQuantity`.
- If the order completes, `commitStock` decreases both `stockQuantity` and `reservedQuantity`. If the order fails, `releaseStock` decrements `reservedQuantity` back to normal.

---

### 3.3 The Price Comparison Algorithm: `ComparisonEngineService.java`
File: [`discovery-comparison-service/src/main/java/com/apnadda/discovery/service/ComparisonEngineService.java`](file:///c:/backend/apnadda/discovery-comparison-service/src/main/java/com/apnadda/discovery/service/ComparisonEngineService.java)

#### Method: `compareOffers(...)` (Lines 33–189)
```java
public PriceComparisonResultDto compareOffers(Long canonicalProductId,
                                              Double userLat,
                                              Double userLng,
                                              String postalCode,
                                              Double radiusKm,
                                              String sortBy) {
    // Step 1: Query canonical product metadata
    ApiResponse<CanonicalProductDto> productResp = catalogClient.getProductById(canonicalProductId);
    ...
    // Step 2: Query all active listings for this product across all shops
    ApiResponse<List<SellerListingDto>> listingsResp = inventoryClient.getProductListings(canonicalProductId);
    ...
    // Step 3: Query all verified shops
    ApiResponse<List<ShopDto>> shopsResp = sellerClient.getShops(null, null, userLat, userLng, null);
    ...
    // Step 4: Evaluate each offer against geographic proximity
    for (SellerListingDto listing : listings) {
        if (listing.getStatus() != ListingStatus.ACTIVE) continue;
        ShopDto shop = shopMap.get(listing.getShopId());
        if (shop == null || (shop.getStatus() != SellerStatus.ACTIVE && shop.getStatus() != SellerStatus.APPROVED)) continue;

        Double distanceKm = null;
        if (userLat != null && userLng != null && shop.getLatitude() != null && shop.getLongitude() != null) {
            distanceKm = GeoUtils.calculateDistanceKm(userLat, userLng, shop.getLatitude(), shop.getLongitude());
            if (distanceKm != null && distanceKm > effectiveRadius) continue; // Exclude out-of-range shops
        }

        // Step 5: Compute distance-based delivery fee and total cost
        BigDecimal deliveryFee = GeoUtils.computeDeliveryFee(
                distanceKm, shop.getBaseDeliveryFee(), shop.getFreeDeliveryThreshold(), listing.getSellingPrice());

        offer.setDeliveryFee(deliveryFee);
        offer.setEstimatedTotalCost(listing.getSellingPrice().add(deliveryFee));
        offers.add(offer);
    }

    // Step 6: Identify highlights
    lowestPriceOffer.setLowestProductPrice(true);
    lowestTotalCostOffer.setLowestTotalCost(true);
    nearestOffer.setNearestShop(true);
    bestOffer.setBestOverallOffer(true);

    // Step 7: Sort by user preference (LOWEST_PRICE, LOWEST_TOTAL_COST, NEAREST)
    ...
}
```

---

### 3.4 Multi-Seller Checkout & Compensation: `OrderService.java`
File: [`order-service/src/main/java/com/apnadda/order/service/OrderService.java`](file:///c:/backend/apnadda/order-service/src/main/java/com/apnadda/order/service/OrderService.java)

#### Method: `checkout(...)` (Lines 48–172)
1. **Live Cart Revalidation (Lines 50–55):** Calls `cartClient.getCart(bearerToken)`. Recomputes all prices and seller grouping on the fly.
2. **Delivery Address Lookup (Lines 57–62):** Calls `userClient.getAddressById(bearerToken, request.getAddressId())`.
3. **Pre-condition Validation (Lines 65–74):** Verifies that every seller group meets its `minOrderAmount` and that every item is in stock.
4. **Two-Phase Inventory Reservation with Rollback (Lines 76–96):**
   ```java
   List<Map.Entry<Long, Integer>> reservedListings = new ArrayList<>();
   try {
       for (CartSellerGroupDto group : cart.getSellerGroups()) {
           for (CartItemDto item : group.getItems()) {
               ApiResponse<Boolean> reserveResp = inventoryClient.reserveStock(bearerToken, item.getListingId(), item.getQuantity());
               if (reserveResp == null || !Boolean.TRUE.equals(reserveResp.getData())) {
                   throw new BadRequestException("Stock reservation failed for item: " + item.getProductName());
               }
               reservedListings.add(new AbstractMap.SimpleEntry<>(item.getListingId(), item.getQuantity()));
           }
       }
   } catch (Exception e) {
       // Compensation / Rollback
       for (Map.Entry<Long, Integer> entry : reservedListings) {
           try {
               inventoryClient.releaseStock(bearerToken, entry.getKey(), entry.getValue());
           } catch (Exception ignored) {}
       }
       throw new BadRequestException("Checkout aborted: " + e.getMessage());
   }
   ```
5. **Persistence of Immutable Price Snapshots (Lines 119–156):** Constructs `Order`, partitions into `FulfillmentGroup` entities, and copies unit prices into `OrderItem.unitPriceSnapshot`.
6. **Stock Commit & Cart Clear (Lines 159–170):** Calls `inventoryClient.commitStock(...)` for each reserved item and `cartClient.clearCart(...)`.

---

### 3.5 Geodesic Math & Delivery Fees: `GeoUtils.java`
File: [`common-library/src/main/java/com/apnadda/common/geo/GeoUtils.java`](file:///c:/backend/apnadda/common-library/src/main/java/com/apnadda/common/geo/GeoUtils.java)

```java
public static Double calculateDistanceKm(Double lat1, Double lon1, Double lat2, Double lon2) {
    if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;

    double latDistance = Math.toRadians(lat2 - lat1);
    double lonDistance = Math.toRadians(lon2 - lon1);

    double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
            + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
            * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);

    double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    double distance = 6371.0 * c; // Earth radius in km

    return BigDecimal.valueOf(distance).setScale(2, RoundingMode.HALF_UP).doubleValue();
}
```
**Delivery Fee Formula:**
- If total item price $\ge$ `freeDeliveryThreshold`, delivery fee is ₹0.00.
- If distance $\le$ 3.0 km, base delivery fee applies (default: ₹30.00).
- Beyond 3.0 km, adds ₹10.00 per additional kilometer:
  $$\text{Extra Fee} = \lceil\text{distance} - 3.0\rceil \times ₹10.00$$

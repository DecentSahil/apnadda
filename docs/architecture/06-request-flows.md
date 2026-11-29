# ApnaDDA — End-to-End Request Flows & Sequence Diagrams

This document illustrates the 10 core execution workflows of the ApnaDDA platform. Each diagram references the exact classes, methods, and communication paths in the codebase.

---

## Workflow A: Customer Login

```mermaid
sequenceDiagram
    autonumber
    actor Customer as 🧑 Customer Browser
    participant Gateway as API Gateway (8080)
    participant AuthCtrl as AuthController
    participant AuthSvc as AuthService
    participant UserRepo as UserRepository
    participant JwtUtil as JwtUtils
    participant DB as PostgreSQL (apnadda_auth)

    Customer->>Gateway: POST /api/v1/auth/login<br/>{email, password}
    Gateway->>Gateway: CorrelationIdFilter generates X-Correlation-Id
    Gateway->>AuthCtrl: Forward to lb://auth-service
    AuthCtrl->>AuthSvc: login(LoginRequest)
    AuthSvc->>UserRepo: findByEmail(email.toLowerCase().trim())
    UserRepo->>DB: SELECT * FROM users WHERE email = ?
    DB-->>UserRepo: Return User Entity
    UserRepo-->>AuthSvc: Optional<User>

    alt Password Matches & Active
        AuthSvc->>AuthSvc: passwordEncoder.matches(raw, hash)
        AuthSvc->>JwtUtil: generateToken(userId, email, role)
        JwtUtil-->>AuthSvc: Signed JWT string (24-hr expiry)
        AuthSvc-->>AuthCtrl: AuthResponse(token, userDto)
        AuthCtrl-->>Gateway: 200 OK + ApiResponse.success(data)
        Gateway-->>Customer: 200 OK (JWT stored in localStorage)
    else Invalid Password or Inactive
        AuthSvc-->>AuthCtrl: throw UnauthorizedException("Invalid email or password")
        AuthCtrl-->>Customer: 401 UNAUTHORIZED + ApiResponse.error(...)
    end
```

---

## Workflow B: Seller Registration & Shop Verification

```mermaid
sequenceDiagram
    autonumber
    actor Seller as 🏪 Shopkeeper
    actor Admin as 🛡️ Administrator
    participant Gateway as API Gateway
    participant AuthSvc as auth-service
    participant SellerCtrl as SellerController
    participant SellerSvc as SellerService
    participant AdminSvc as AdminService
    participant DB_Seller as PostgreSQL (apnadda_seller)

    Seller->>Gateway: POST /api/v1/auth/register (Role: SELLER)
    Gateway->>AuthSvc: register(RegisterRequest)
    AuthSvc-->>Seller: 201 CREATED + JWT (ROLE_SELLER)

    Seller->>Gateway: POST /api/v1/sellers/shop<br/>(Bearer JWT, ShopDto: name, address, lat/lng, radius)
    Gateway->>SellerCtrl: createOrUpdateShop()
    SellerCtrl->>SellerSvc: createOrUpdateMyShop()
    SellerSvc->>DB_Seller: INSERT INTO shops (status = 'PROFILE_INCOMPLETE')
    DB_Seller-->>SellerSvc: Shop Entity Created

    Seller->>Gateway: POST /api/v1/sellers/shop/me/submit-verification
    Gateway->>SellerCtrl: submitForVerification()
    SellerCtrl->>SellerSvc: submitForVerification()
    SellerSvc->>DB_Seller: UPDATE shops SET status = 'PENDING_VERIFICATION'
    DB_Seller-->>Seller: 200 OK (Awaiting Admin Approval)

    Admin->>Gateway: PATCH /api/v1/admin/sellers/{shopId}/approve (Bearer ADMIN JWT)
    Gateway->>AdminSvc: approveSeller(adminId, shopId)
    AdminSvc->>SellerSvc: adminApproveShop(shopId) [via Feign]
    SellerSvc->>DB_Seller: UPDATE shops SET status = 'ACTIVE'
    AdminSvc->>AdminSvc: Save AuditLog('SELLER_APPROVED')
    AdminSvc-->>Admin: 200 OK (Shop is now public)
```

---

## Workflow C: Product Browsing

```mermaid
sequenceDiagram
    autonumber
    actor User as 🧑 Customer / Visitor
    participant Gateway as API Gateway
    participant CatalogCtrl as CatalogController
    participant CatalogSvc as CatalogService
    participant CatalogRepo as CanonicalProductRepository
    participant DB as PostgreSQL (apnadda_catalog)

    User->>Gateway: GET /api/v1/catalog/products?query=atta&category=Atta,%20Flours%20&%20Sooji&page=0&size=20
    Gateway->>CatalogCtrl: Forward request
    CatalogCtrl->>CatalogSvc: searchProducts(query, category, brand, page, size)
    CatalogSvc->>CatalogRepo: searchProducts(name, category, brand, PageRequest)
    CatalogRepo->>DB: SELECT * FROM canonical_products WHERE active = true AND ... LIMIT 20 OFFSET 0
    DB-->>CatalogRepo: Page<CanonicalProduct>
    CatalogRepo-->>CatalogSvc: Entities list + total count
    CatalogSvc-->>CatalogCtrl: PageResponse<CanonicalProductDto>
    CatalogCtrl-->>Gateway: 200 OK + ApiResponse.success(pageResponse)
    Gateway-->>User: 200 OK (Render product cards)
```

---

## Workflow D: Nearby-Shop Discovery

```mermaid
sequenceDiagram
    autonumber
    actor User as 🧑 Customer
    participant Gateway as API Gateway
    participant DiscoveryCtrl as DiscoveryController
    participant SellerClient as SellerClient (Feign)
    participant SellerCtrl as SellerController
    participant SellerSvc as SellerService
    participant Geo as GeoUtils (Haversine)
    participant DB_Seller as PostgreSQL (apnadda_seller)

    User->>Gateway: GET /api/v1/discovery/nearby-shops?lat=28.632&lng=77.218&radiusKm=7.0
    Gateway->>DiscoveryCtrl: getNearbyShops()
    DiscoveryCtrl->>SellerClient: getShops(category, postalCode, lat, lng, radiusKm)
    SellerClient->>SellerCtrl: Forward over internal network
    SellerCtrl->>SellerSvc: getPublicShops(category, postalCode, lat, lng, radiusKm)
    SellerSvc->>DB_Seller: SELECT * FROM shops WHERE status IN ('ACTIVE', 'APPROVED')
    DB_Seller-->>SellerSvc: All active shops

    loop For each shop in database
        SellerSvc->>Geo: calculateDistanceKm(userLat, userLng, shopLat, shopLng)
        Geo-->>SellerSvc: distance in km
        Note over SellerSvc: Keep shop if distance <= shop.deliveryRadiusKm
    end

    SellerSvc-->>SellerCtrl: Filtered List<ShopDto>
    SellerCtrl-->>DiscoveryCtrl: ApiResponse<List<ShopDto>>
    DiscoveryCtrl-->>Gateway-->>User: 200 OK (List of nearby Kirana & Grocery stores)
```

---

## Workflow E: Multi-Seller Price Comparison Engine

```mermaid
sequenceDiagram
    autonumber
    actor User as 🧑 Customer
    participant Gateway as API Gateway
    participant DiscCtrl as DiscoveryController
    participant CompSvc as ComparisonEngineService
    participant CatClient as CatalogClient
    participant InvClient as InventoryClient
    participant SellerClient as SellerClient
    participant Geo as GeoUtils

    User->>Gateway: GET /api/v1/discovery/compare/1?lat=28.632&lng=77.218&radiusKm=10.0&sortBy=LOWEST_PRICE
    Gateway->>DiscCtrl: compareProduct(1, lat, lng, ...)
    DiscCtrl->>CompSvc: compareOffers(canonicalId=1, userLat, userLng, ...)

    CompSvc->>CatClient: getProductById(1) [catalog-service]
    CatClient-->>CompSvc: CanonicalProductDto (Aashirvaad Atta 5 kg)

    CompSvc->>InvClient: getProductListings(1) [inventory-service]
    InvClient-->>CompSvc: List of SellerListingDto (from Shop 1, Shop 2, Shop 4)

    CompSvc->>SellerClient: getShops(...) [seller-service]
    SellerClient-->>CompSvc: List of ShopDto

    loop For each seller listing
        CompSvc->>Geo: calculateDistanceKm(userLat, userLng, shopLat, shopLng)
        Geo-->>CompSvc: distanceKm
        Note over CompSvc: Exclude if distanceKm > effectiveRadius
        CompSvc->>Geo: computeDeliveryFee(distanceKm, baseFee, freeThreshold, itemPrice)
        Geo-->>CompSvc: deliveryFee
        CompSvc->>CompSvc: estimatedTotalCost = productPrice + deliveryFee
    end

    Note over CompSvc: Compute ranking tags:<br/>• Lowest Product Price = true<br/>• Lowest Total Cost = true<br/>• Nearest Shop = true<br/>• Best Overall Offer = true

    CompSvc-->>DiscCtrl: PriceComparisonResultDto
    DiscCtrl-->>Gateway-->>User: 200 OK (Render side-by-side comparison cards)
```

---

## Workflow F: Add to Cart

```mermaid
sequenceDiagram
    autonumber
    actor Customer as 🧑 Customer
    participant Gateway as API Gateway
    participant CartCtrl as CartController
    participant CartSvc as CartService
    participant InvClient as InventoryClient
    participant CartRepo as CartItemRepository
    participant DB as PostgreSQL (apnadda_cart)

    Customer->>Gateway: POST /api/v1/cart/items?listingId=10&quantity=2 (Bearer JWT)
    Gateway->>CartCtrl: addItem(principal, listingId=10, quantity=2)
    CartCtrl->>CartSvc: addItem(userId, listingId, quantity)
    
    CartSvc->>InvClient: getListingById(10) [inventory-service]
    InvClient-->>CartSvc: SellerListingDto (verifies listing exists)

    CartSvc->>CartRepo: findByUserIdAndListingId(userId, 10)
    CartRepo->>DB: SELECT * FROM cart_items WHERE user_id = ? AND listing_id = ?

    alt Item already in cart
        DB-->>CartRepo: Existing CartItem(qty=1)
        CartSvc->>CartSvc: cartItem.setQuantity(1 + 2 = 3)
    else New Item
        DB-->>CartRepo: Optional.empty
        CartSvc->>CartSvc: new CartItem(userId, listingId=10, qty=2)
    end

    CartSvc->>CartRepo: save(cartItem)
    CartRepo->>DB: INSERT/UPDATE cart_items
    DB-->>CartRepo: Saved CartItem
    CartSvc-->>CartCtrl: CartItem
    CartCtrl-->>Gateway-->>Customer: 201 CREATED (Item added)
```

---

## Workflow G: Checkout & Two-Phase Stock Reservation

```mermaid
sequenceDiagram
    autonumber
    actor Customer as 🧑 Customer
    participant Gateway as API Gateway
    participant OrderCtrl as OrderController
    participant OrderSvc as OrderService
    participant CartClient as CartClient
    participant UserClient as UserClient
    participant InvClient as InventoryClient
    participant OrderRepo as OrderRepository
    participant DB_Order as PostgreSQL (apnadda_order)

    Customer->>Gateway: POST /api/v1/orders/checkout<br/>{addressId: 1, paymentMethod: "CASH_ON_DELIVERY"}
    Gateway->>OrderCtrl: checkout(principal, bearerToken, request)
    OrderCtrl->>OrderSvc: checkout(userId, email, request, bearerToken)

    %% Step 1: Revalidate
    OrderSvc->>CartClient: getCart(bearerToken) [cart-service]
    CartClient-->>OrderSvc: CartSummaryDto (live prices & multi-seller groups)

    %% Step 2: Address
    OrderSvc->>UserClient: getAddressById(bearerToken, 1) [user-service]
    UserClient-->>OrderSvc: AddressDto

    %% Step 3: Stock Reservation
    critical Two-Phase Inventory Lock
        loop For each item in each seller group
            OrderSvc->>InvClient: reserveStock(bearerToken, listingId, qty) [inventory-service]
            Note over InvClient: SELECT FOR UPDATE on seller_listings<br/>reservedQuantity += qty
            InvClient-->>OrderSvc: boolean (true)
        end
    option Reservation Fails
        loop For previously reserved items
            OrderSvc->>InvClient: releaseStock(bearerToken, listingId, qty)
        end
        OrderSvc-->>OrderCtrl: throw BadRequestException("Checkout aborted")
    end

    %% Step 4: Persist Order & Groups
    OrderSvc->>OrderSvc: Build Order & FulfillmentGroup entities<br/>Snapshot unit prices into OrderItem
    OrderSvc->>OrderRepo: save(order)
    OrderRepo->>DB_Order: INSERT INTO orders, fulfillment_groups, order_items
    DB_Order-->>OrderRepo: Persisted Order (ORD-20261027...)

    %% Step 5: Commit Stock & Clear Cart
    loop For each item
        OrderSvc->>InvClient: commitStock(bearerToken, listingId, qty)
        Note over InvClient: stockQuantity -= qty<br/>reservedQuantity -= qty
    end
    OrderSvc->>CartClient: clearCart(bearerToken)

    OrderSvc-->>OrderCtrl: OrderDto
    OrderCtrl-->>Gateway-->>Customer: 201 CREATED (Order placed successfully)
```

---

## Workflow H: Payment Processing (Simulated Mode)

```mermaid
sequenceDiagram
    autonumber
    actor Client as 🧑 Frontend / Order Flow
    participant Gateway as API Gateway
    participant PayCtrl as PaymentController
    participant PaySvc as PaymentService
    participant DB as PostgreSQL (apnadda_payment)

    Client->>Gateway: POST /api/v1/payments/initiate?orderId=5&amount=520.00&paymentMethod=ONLINE_SIMULATED
    Gateway->>PayCtrl: initiatePayment()
    PayCtrl->>PaySvc: initiatePayment(5, 520.00, ONLINE_SIMULATED)
    PaySvc->>DB: INSERT INTO payment_transactions<br/>(status='PENDING', ref='TXN-A1B2C3D4E5F6')
    DB-->>PaySvc: Saved PaymentTransaction
    PaySvc-->>PayCtrl-->>Client: 200 OK + PaymentDto(ref='TXN-A1B2C3D4E5F6')

    Note over Client: In development mode, trigger simulated confirmation:
    Client->>Gateway: POST /api/v1/payments/TXN-A1B2C3D4E5F6/simulate-confirm?success=true
    Gateway->>PayCtrl: simulateConfirm()
    PayCtrl->>PaySvc: simulateConfirm('TXN-A1B2C3D4E5F6', true)
    PaySvc->>DB: UPDATE payment_transactions SET status='COMPLETED'
    DB-->>PaySvc: Updated Entity
    PaySvc-->>Client: 200 OK ("Simulated payment completed")
```

---

## Workflow I: Seller Updates Inventory & Impact on Comparison

```mermaid
sequenceDiagram
    autonumber
    actor Seller as 🏪 Shopkeeper
    participant Gateway as API Gateway
    participant InvCtrl as InventoryController
    participant InvSvc as InventoryService
    participant InvRepo as SellerListingRepository
    participant DB as PostgreSQL (apnadda_inventory)
    actor Buyer as 🧑 Customer

    Seller->>Gateway: PUT /api/v1/inventory/listings/12?shopId=2<br/>{sellingPrice: 190.00, mrp: 210.00} (Bearer SELLER JWT)
    Gateway->>InvCtrl: updateListing(id=12, dto, shopId=2)
    InvCtrl->>InvSvc: updateListing(12, dto, 2)
    InvSvc->>InvRepo: findById(12)
    InvRepo->>DB: SELECT * FROM seller_listings WHERE id = 12
    DB-->>InvRepo: SellerListing

    Note over InvSvc: Verify listing.shopId == 2
    InvSvc->>InvSvc: listing.setSellingPrice(190.00)
    InvSvc->>InvRepo: save(listing)
    InvRepo->>DB: UPDATE seller_listings SET selling_price = 190.00
    DB-->>Seller: 200 OK (Price updated)

    Note over Buyer: 10 seconds later, Buyer opens compare page:
    Buyer->>Gateway: GET /api/v1/discovery/compare/1?lat=28.64&lng=77.19
    Gateway->>InvCtrl: getProductListings(1)
    InvCtrl->>DB: SELECT * FROM seller_listings WHERE canonical_product_id = 1
    DB-->>Buyer: Returns fresh sellingPrice = 190.00.<br/>Comparison engine instantly computes new rank!
```

---

## Workflow J: Notifications & Admin Audit Logs

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Administrator
    participant Gateway as API Gateway
    participant AdminCtrl as AdminController
    participant AdminSvc as AdminService
    participant SellerClient as SellerAdminClient
    participant AuditRepo as AuditLogRepository
    participant DB_Admin as PostgreSQL (apnadda_admin)

    Admin->>Gateway: PATCH /api/v1/admin/sellers/4/reject?reason=Shop%20address%20not%20found (Bearer ADMIN JWT)
    Gateway->>AdminCtrl: rejectSeller(principal, 4, reason)
    AdminCtrl->>AdminSvc: rejectSeller(adminId, adminEmail, 4, reason)
    
    AdminSvc->>SellerClient: rejectShop(4, reason) [seller-service]
    SellerClient-->>AdminSvc: ShopDto(status='REJECTED')

    AdminSvc->>AuditRepo: save(new AuditLog(adminId, email, 'SELLER_REJECTED', 'Shop', '4', reason))
    AuditRepo->>DB_Admin: INSERT INTO audit_logs (admin_id, action, target_type, target_id, details)
    DB_Admin-->>AdminSvc: Saved AuditLog

    AdminSvc-->>AdminCtrl: ShopDto
    AdminCtrl-->>Gateway-->>Admin: 200 OK ("Seller rejected")
```

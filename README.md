# ApnaDda — Hyperlocal Multi-Vendor Marketplace & Real-Time Price Comparison Engine

ApnaDda is a production-oriented microservices platform designed for Indian neighborhood commerce. It bridges physical local shopkeepers (Kirana, dairy, staples, and fresh goods) directly with nearby customers through geographical proximity, live inventory management, and multi-seller price comparisons.

---

## 1. Key Business Differentiators

1. **Standardized Canonical Product Catalog vs Seller Listings:**
   - **Canonical Product:** Standardized identity of a manufactured consumer item (e.g., *Aashirvaad Superior MP Sharbati Atta 5 kg*, *Fortune Sunlite Sunflower Oil 1 L*, *Amul Butter 500 g*).
   - **Seller Listing:** A specific physical shop's offer for that canonical item, carrying its own selling price, discount, available stock, and delivery parameters.
2. **Multi-Offer Price & Total Cost Comparison:**
   - When multiple nearby shops sell the identical canonical item, ApnaDda calculates and distinctly highlights:
     - **Lowest Product Price** (cheapest item price on shelf)
     - **Lowest Estimated Total Cost** (including distance-based delivery fees and free-delivery thresholds)
     - **Nearest Store** (minimal physical distance)
     - **Best Eligible Offer** (meeting seller minimum order amounts and available stock)
3. **Structured Seller Onboarding Lifecycle:**
   - `REGISTERED` → `PROFILE_INCOMPLETE` → `PENDING_VERIFICATION` → `APPROVED` → `ACTIVE`
   - Prevents unverified shops from publishing public listings or accepting orders until administrative compliance checks pass.
4. **Multi-Seller Cart & Fulfillment Groups:**
   - Customers can add items from multiple neighborhood stores into a single cart.
   - At checkout, orders are partitioned into distinct seller fulfillment groups with independent status lifecycles (`CONFIRMED` → `PROCESSING` → `SHIPPED` → `DELIVERED`).
5. **Real-time Stock Reservation & Concurrency Protection:**
   - Pessimistic locking on inventory reservations prevents overselling during high-demand rushes.

---

## 2. Microservices Architecture & Port Mapping

| Service Name | Port | Description & Responsibilities |
|---|---|---|
| **api-gateway** | `8080` | Spring Cloud Gateway, CORS, correlation IDs (`X-Correlation-Id`), route routing |
| **service-registry** | `8761` | Netflix Eureka Service Registry & Service Discovery |
| **auth-service** | `8081` | Authentication, BCrypt password hashing, JWT token lifecycle, RBAC |
| **user-service** | `8082` | Customer profiles, multiple delivery addresses with GPS coordinates & PINs |
| **seller-service** | `8083` | Seller onboarding states, shop details, operating hours, delivery radius |
| **catalog-service** | `8084` | Canonical standardized product catalog, brands, categories, package sizes |
| **inventory-service** | `8085` | Seller-specific listings, pricing, stock control, pessimistic lock reservations |
| **discovery-comparison-service** | `8086` | Hyperlocal discovery, Haversine distance, multi-shop price comparison engine |
| **cart-service** | `8087` | Multi-seller cart, seller item grouping, price & stock revalidation |
| **order-service** | `8088` | Checkout orchestration, immutable price snapshots, seller fulfillment groups |
| **payment-service** | `8089` | Payment boundary, Cash on Delivery (COD), simulated gateway in dev mode |
| **notification-service** | `8090` | In-app alerts, order notifications, audit messages |
| **admin-service** | `8091` | Seller approval queue, shop activation/suspension, catalog moderation, audit logs |
| **frontend** | `3000` | React + Vite + TypeScript modern responsive marketplace UI |
| **PostgreSQL** | `5432` | Multi-database server hosting dedicated schemas for each domain service |
| **Redis** | `6379` | High-speed cache and ephemeral session data |

---

## 3. Technology Stack

- **Backend:** Java 21, Spring Boot 3.3.4, Spring Cloud 2023.0.3, Spring Data JPA, Hibernate, PostgreSQL, Flyway / JPA DDL, Spring Cloud OpenFeign, Spring Security 6 with JJWT 0.12.6, Spring Cloud Gateway, Eureka.
- **Frontend:** React 18, TypeScript, Vite, React Router 6, Lucide Icons, Vanilla CSS with custom design system.
- **Infrastructure:** Docker, Docker Compose, Nginx.

---

## 4. End-to-End User Journey

1. **Seller Registration:**
   - Register as `SELLER` on `/register`.
   - On `/seller/dashboard`, fill in shop address, contact, operating hours, and delivery radius.
   - Click *Submit for Verification* (`PENDING_VERIFICATION`).
2. **Admin Verification:**
   - Admin logs into `/admin/dashboard` (default: `admin@example.test` / `Admin@123`).
   - Approves the shop in the *Seller Approval Queue*, moving status to `ACTIVE`.
3. **Inventory Listing:**
   - Approved seller searches canonical catalog (e.g., *Aashirvaad Atta 5 kg*) and publishes a listing specifying MRP, selling price, and stock quantity.
   - A second local store lists the same item at a different price or delivery fee.
4. **Customer Discovery & Price Comparison:**
   - Customer opens `/` and selects their PIN code or location.
   - Searching for "atta" displays canonical item cards showing *"Lowest price from ₹X"* and *"X nearby shops"*.
   - Clicking *Compare Offers* reveals side-by-side shop cards prominently tagged with:
     - 🟢 **Lowest Product Price**
     - 🟡 **Lowest Final Total Cost** (including calculated delivery fees)
     - 🔵 **Nearest Shop**
5. **Checkout & Fulfillment:**
   - Customer adds preferred offer to cart and proceeds to `/checkout`.
   - Stock is reserved with concurrency locking.
   - Seller views incoming package in *Seller Hub* and updates fulfillment: `CONFIRMED` → `PROCESSING` → `SHIPPED` → `DELIVERED`.

---

## 5. Local Setup & Execution Guide

### Prerequisites
- Java 21 JDK installed
- Apache Maven 3.9+
- Node.js v20+ and npm
- Docker and Docker Compose

### Option A: Run Full Stack with Docker Compose
```bash
# 1. Copy environment example
cp .env.example .env

# 2. Build backend artifacts
mvn clean package -DskipTests

# 3. Launch entire infrastructure and microservices stack
docker compose up --build -d

# 4. Access the web app
# Frontend: http://localhost:3000
# API Gateway: http://localhost:8080
# Service Registry: http://localhost:8761
```

### Option B: Local Developer Run
```bash
# Build the shared common library and backend services
mvn clean install -DskipTests

# Run Frontend locally
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:3000 (proxies /api to http://localhost:8080)
```

---

## 6. Seed Data & Default Admin Credentials

- **Default Administrator:** `admin@example.test` / `Admin@123`
- Can also be ensured at any time via:
  ```bash
  curl -X POST http://localhost:8080/api/v1/auth/seed-admin
  ```
- **Pre-seeded Canonical Products:**
  - Aashirvaad Superior MP Sharbati Atta 5 kg
  - Aashirvaad Superior MP Atta 10 kg
  - Fortune Sunlite Refined Sunflower Oil 1 L
  - Amul Salted Butter 500 g
  - Tata Salt Vacuum Evaporated Iodised Salt 1 kg
  - India Gate Basmati Rice Feast Rozzana 5 kg
  - Maggi 2-Minute Masala Instant Noodles 420 g
  - Surf Excel Quick Wash Detergent Powder 2 kg

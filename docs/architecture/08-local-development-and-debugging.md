# ApnaDDA — Local Development, Startup & Debugging Guide

This guide explains how to start, seed, verify, and debug the entire ApnaDDA microservices ecosystem on your local workstation.

---

## 1. System Requirements & Port Allocation

### Prerequisites
- **JDK 21** (e.g., Eclipse Temurin 21 or OpenJDK 21)
- **Apache Maven 3.9+**
- **Node.js v20+** & **npm**
- **Docker Desktop** & **Docker Compose v2+**

### Service Port Map

| Component | Port | Health Check URL / UI | Purpose |
|---|---|---|---|
| **PostgreSQL 16** | `5432` | `pg_isready -U postgres` | Database server hosting all 10 schemas |
| **Redis 7** | `6379` | `redis-cli ping` | In-memory cache & session store |
| **service-registry** | `8761` | `http://localhost:8761` | Eureka Web Dashboard |
| **api-gateway** | `8080` | `http://localhost:8080/actuator/health` | Central Ingress & Reverse Proxy |
| **auth-service** | `8081` | `http://localhost:8081/actuator/health` | Authentication & User Registration |
| **user-service** | `8082` | `http://localhost:8082/actuator/health` | Customer Profiles & Addresses |
| **seller-service** | `8083` | `http://localhost:8083/actuator/health` | Shop Management & Onboarding |
| **catalog-service** | `8084` | `http://localhost:8084/actuator/health` | Canonical Products Master Catalog |
| **inventory-service** | `8085` | `http://localhost:8085/actuator/health` | Shop Listings, Stock & Reservations |
| **discovery-comparison-service** | `8086` | `http://localhost:8086/actuator/health` | Geodesic Math & Price Comparison Engine |
| **cart-service** | `8087` | `http://localhost:8087/actuator/health` | Shopping Cart & Seller Grouping |
| **order-service** | `8088` | `http://localhost:8088/actuator/health` | Checkout & Fulfillment Groups |
| **payment-service** | `8089` | `http://localhost:8089/actuator/health` | Payment Ledger & SimGateway |
| **notification-service** | `8090` | `http://localhost:8090/actuator/health` | In-App Alerts & Notification Store |
| **admin-service** | `8091` | `http://localhost:8091/actuator/health` | Verification Queue & Audit Logs |
| **frontend (React)** | `3000` | `http://localhost:3000` | Customer & Seller Web Marketplace UI |

---

## 2. Recommended Service Startup Order

Due to inter-service dependencies, start services in this sequence:

```mermaid
flowchart TD
    Step1["Step 1: PostgreSQL (5432) & Redis (6379)<br/>Run docker-compose with init-db.sql"] --> Step2
    Step2["Step 2: service-registry (8761)<br/>Must boot first so other services can register"] --> Step3
    Step3["Step 3: Core Domain Services (8081-8085)<br/>auth, user, seller, catalog, inventory"] --> Step4
    Step4["Step 4: Aggregator Services (8086-8088)<br/>discovery-comparison, cart, order"] --> Step5
    Step5["Step 5: Operational Services (8089-8091)<br/>payment, notification, admin"] --> Step6
    Step6["Step 6: api-gateway (8080)<br/>Discovers downstream services from Eureka"] --> Step7
    Step7["Step 7: frontend (3000)<br/>React Vite development server"]
```

---

## 3. Running Locally (Step-by-Step)

### Option A: Full Stack via Docker Compose
From the project root (`C:\backend\apnadda`):
```bash
# 1. Ensure .env exists
cp .env.example .env

# 2. Build Java artifacts
mvn clean package -DskipTests

# 3. Spin up all containers
docker compose up -d

# 4. Check container statuses
docker compose ps
```

### Option B: Hybrid (Docker for Databases + Maven Local)
This is the fastest method for daily backend debugging:

1. **Start Databases in Docker:**
   ```bash
   docker compose up -d postgres redis
   ```
2. **Build the Shared Library First:**
   ```bash
   cd common-library
   mvn clean install
   cd ..
   ```
3. **Start Eureka Registry:**
   ```bash
   cd service-registry
   mvn spring-boot:run
   ```
4. **Open Eureka Dashboard:** Navigate to `http://localhost:8761` to confirm it is running.
5. **Start Required Microservices:** Run `mvn spring-boot:run` inside each service directory.
6. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 4. Seeding Test Data & Accounts

ApnaDDA comes with comprehensive, production-realistic test data covering FMCG items, real Delhi geocodes, and pre-configured user personas.

### Pre-Configured Test Accounts

| Persona | Email | Password | Role | Description |
|---|---|---|---|---|
| **Super Admin** | `admin@example.test` | `Admin@123` | `ADMIN` | Can approve shops, view metrics, and inspect audit logs. |
| **Seller 1** | `seller1@apnadda.local` | `Password@123` | `SELLER` | Owns *Aggarwal Provisions* in Connaught Place (`110001`). |
| **Seller 2** | `seller2@apnadda.local` | `Password@123` | `SELLER` | Owns *Sharma Kirana* in Karol Bagh (`110005`). |
| **Seller 3** | `seller3@apnadda.local` | `Password@123` | `SELLER` | Owns *Delhi Fresh Dairy* in Paharganj (`110055`). |
| **Pending Seller** | `seller_pending@apnadda.local` | `Password@123` | `SELLER` | Owns *Singh Traders* (`PENDING_VERIFICATION`). |
| **Customer 1** | `customer1@apnadda.local` | `Password@123` | `CUSTOMER` | Rohan Mehta, Connaught Place (`110001`). |
| **Customer 2** | `customer2@apnadda.local` | `Password@123` | `CUSTOMER` | Priya Sharma, Karol Bagh (`110005`). |

### How to Seed Data
- **SQL Master Script:** The repository includes [`docker/seed-all.sql`](file:///c:/backend/apnadda/docker/seed-all.sql). You can execute it directly against PostgreSQL:
  ```bash
  docker exec -i apnadda-postgres psql -U postgres < docker/seed-all.sql
  ```
- **Node.js Seeding Script:** Alternatively, run the automated API-driven seeder:
  ```bash
  node scripts/seed-marketplace.mjs
  ```

---

## 5. Verification & Debugging Techniques

### 5.1 Checking the Eureka Dashboard
Open `http://localhost:8761`. Look at the **Instances currently registered with Eureka** table. You should see all active services:
- `AUTH-SERVICE` (1)
- `USER-SERVICE` (1)
- `SELLER-SERVICE` (1)
- `CATALOG-SERVICE` (1)
- `INVENTORY-SERVICE` (1)
- `DISCOVERY-COMPARISON-SERVICE` (1)
- `CART-SERVICE` (1)
- `ORDER-SERVICE` (1)
- `PAYMENT-SERVICE` (1)
- `NOTIFICATION-SERVICE` (1)
- `ADMIN-SERVICE` (1)
- `API-GATEWAY` (1)

If a service is missing from this list, downstream Feign calls to `lb://<service-name>` will fail with `UnknownHostException` or `503 Service Unavailable`.

### 5.2 Tracing Requests with Correlation IDs
Every request traversing the API Gateway is assigned an `X-Correlation-Id` header.
- In browser developer tools (Network tab), look for the response header:
  ```http
  X-Correlation-Id: a3f8b091-64d2-4e92-91f1-321481bdf902
  ```
- You can grep logs across microservices using this UUID to trace the entire lifecycle of a distributed request.

### 5.3 Common Startup Pitfalls
1. **Port Conflicts (`BindException: Address already in use`):**
   - Ensure other local servers are not using port 8080 (standard Tomcat) or 5432 (local Postgres).
2. **Missing `common-library` in Local Maven Cache:**
   - If a service fails to compile with `Cannot resolve symbol 'com.apnadda.common'`, run `mvn clean install` inside `C:\backend\apnadda\common-library` first.
3. **Database Connection Refused:**
   - Ensure Docker's `postgres` container is healthy before launching Spring Boot services.

# ApnaDDA — Architecture & Codebase Guide: Start Here

Welcome to the comprehensive architecture documentation for **ApnaDDA**, a production-grade, hyperlocal multi-vendor marketplace backend built with **Java 21**, **Spring Boot 3.3.4**, and **Spring Cloud 2023.0.3**.

---

## 1. What is ApnaDDA?

ApnaDDA is an e-commerce platform specifically designed for Indian neighborhood commerce. It connects physical local shopkeepers (Kirana stores, dairies, supermarkets, and specialty merchants) directly with nearby consumers within a specific geographic delivery radius.

Unlike traditional e-commerce platforms (e.g., Amazon or Flipkart) where shipping takes days from central regional warehouses, ApnaDDA models **real-time local neighborhood inventory**, calculates **geodesic distances using GPS coordinates**, and features a **multi-seller real-time price comparison engine**. 

---

## 2. Recommended Reading Order

Whether you are learning backend development and microservices for the first time or reviewing the system as an engineer, follow this recommended sequence:

| Step | Document | Purpose & Focus |
|---|---|---|
| **1** | [00-START-HERE.md](file:///c:/backend/apnadda/docs/architecture/00-START-HERE.md) | **(Current Document)** System summary, map of services, and reading guide. |
| **2** | [01-system-overview.md](file:///c:/backend/apnadda/docs/architecture/01-system-overview.md) | Business rationale, user personas, high-level system diagram, and core user journeys. |
| **3** | [02-microservices-catalog.md](file:///c:/backend/apnadda/docs/architecture/02-microservices-catalog.md) | Catalog of all 14 discovered modules, their ports, boundaries, and dependencies. |
| **4** | [03-service-internals.md](file:///c:/backend/apnadda/docs/architecture/03-service-internals.md) | Code-level deep dive into Controllers, Services, Repositories, Entities, and Feign Clients. |
| **5** | [04-database-architecture.md](file:///c:/backend/apnadda/docs/architecture/04-database-architecture.md) | Database-per-service pattern, tables, indexes, entity relationships, and cross-service IDs. |
| **6** | [05-api-reference.md](file:///c:/backend/apnadda/docs/architecture/05-api-reference.md) | Complete inventory of REST endpoints, HTTP methods, RBAC roles, and payloads. |
| **7** | [06-request-flows.md](file:///c:/backend/apnadda/docs/architecture/06-request-flows.md) | End-to-end Mermaid sequence diagrams for Workflows A through J. |
| **8** | [07-security-and-communication.md](file:///c:/backend/apnadda/docs/architecture/07-security-and-communication.md) | Spring Security 6, JWT propagation, Eureka service discovery, and Feign HTTP calls. |
| **9** | [08-local-development-and-debugging.md](file:///c:/backend/apnadda/docs/architecture/08-local-development-and-debugging.md) | How to run the system, ports, database seeding, Docker Compose, and log verification. |
| **10** | [09-architecture-assessment.md](file:///c:/backend/apnadda/docs/architecture/09-architecture-assessment.md) | Honest assessment of implemented features, gaps, bottlenecks, and prioritized improvements. |

---

## 3. High-Level Summary of Discovered Services

The ApnaDDA backend consists of **14 Maven modules** and a modern **React + Vite** frontend:

```
apnadda (Parent Maven Project)
├── common-library               (Shared JAR: DTOs, Enums, Security, Exceptions, Geo math)
├── service-registry             (Port 8761: Netflix Eureka Discovery Server)
├── api-gateway                  (Port 8080: Spring Cloud Gateway with Correlation IDs)
├── auth-service                 (Port 8081: User Authentication, BCrypt, JWT Tokens)
├── user-service                 (Port 8082: Customer Profiles & Geocoded Delivery Addresses)
├── seller-service               (Port 8083: Shop Profiles, Delivery Radius, Operating Hours)
├── catalog-service              (Port 8084: Standardized Canonical FMCG Product Catalog)
├── inventory-service            (Port 8085: Seller Listings, Stock, Pessimistic Locking)
├── discovery-comparison-service (Port 8086: Stateless Haversine & Price Comparison Engine)
├── cart-service                 (Port 8087: Multi-Seller Cart & Live Revalidation)
├── order-service                (Port 8088: Checkout, Stock Reservation & Fulfillment Groups)
├── payment-service              (Port 8089: Payment Transactions & Dev Simulator)
├── notification-service         (Port 8090: In-App User & Seller Alerts)
├── admin-service                (Port 8091: Seller Verification Queue & Audit Logs)
└── frontend                     (Port 3000: React 18, TypeScript, Vite SPA)
```

---

## 4. Key Architectural Insights at a Glance

1. **Standardized Catalog vs. Seller Listings Separation:**
   A manufactured FMCG good (e.g., *Aashirvaad Atta 5 kg*) exists once in `catalog-service`. Individual shopkeepers in `inventory-service` link their store to this canonical ID, attaching their own selling price, discount, and stock.
2. **Stateless Comparison Engine:**
   `discovery-comparison-service` has **no database**. It aggregates live data across `catalog-service`, `seller-service`, and `inventory-service` using Feign clients and computes the cheapest price, nearest store, and lowest total cost on the fly.
3. **Pessimistic Locking Concurrency:**
   During checkout, `order-service` reserves stock via `inventory-service` using `@Lock(LockModeType.PESSIMISTIC_WRITE)`, preventing race conditions and double-selling during order spikes.
4. **Decentralized JWT Validation:**
   The `api-gateway` routes incoming requests by service name (`lb://<service>`), while JWT token parsing and role checking (`ROLE_CUSTOMER`, `ROLE_SELLER`, `ROLE_ADMIN`) execute inside each individual service via `JwtAuthenticationFilter` provided by `common-library`.
5. **Multi-Seller Fulfillment Partitioning:**
   When a buyer orders items from 3 different neighborhood stores in a single checkout, the cart items are automatically partitioned into 3 distinct `FulfillmentGroup` entities, each tracked independently through its delivery lifecycle.

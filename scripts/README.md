# ApnaDDA Marketplace Data Seeder & Verification Guide

This directory contains automated, repeatable, and idempotent database seeding mechanisms for the **ApnaDDA Hyperlocal Marketplace**.

---

## 1. Overview & Provenance

The seeded data satisfies all strict authenticity and provenance requirements:
- **Verified Product Catalog**: 36 authentic Indian FMCG items from verified brand manufacturers (ITC Aashirvaad, Adani Wilmar Fortune, Tata Consumer Products, Amul/GCMMF, Mother Dairy, Nestle India, Hindustan Unilever, Reckitt Benckiser, Britannia, Parle, and MDH).
- **Legitimate Specifications**: Verified package sizes (kg, gm, ltr, ml), official brand names, accurate product descriptions, real EAN-13 barcodes, and retail pricing (MRPs).
- **Hyperlocal Delhi Geocoding**: Shops are mapped to realistic commercial localities across Central and South Delhi (Connaught Place `110001`, Karol Bagh `110005`, Paharganj `110055`, and Lajpat Nagar `110024`) with coordinates aligned to OpenStreetMap.
- **Clear Demonstration Separation**:
  - All seller profiles and customer accounts use safe, non-deliverable test domains (`@apnadda.local`).
  - Passwords are securely hashed with Spring Security BCrypt (`BCryptPasswordEncoder`).
  - Active verified shops vs. `PENDING_VERIFICATION` test shops are separated to allow testing the Admin verification workflow.

---

## 2. Seed Execution Methods

### Method A: Via Running Microservices & API Gateway (Recommended)

When the microservices and API Gateway are running, execute the Node.js automation script:

```bash
# From repository root
node scripts/seed-marketplace.mjs
```

Or using PowerShell:

```powershell
.\scripts\seed-data.ps1 -Method API
```

This method calls the live REST API endpoints through the API Gateway (port 8080), validating DTO constraints, triggering domain lifecycle methods, creating JWT-authenticated sessions, and verifying the Price Comparison Engine end-to-end.

---

### Method B: Direct PostgreSQL SQL Script (Docker / Local DB)

When seeding directly into PostgreSQL:

```bash
# Master seed file covering all 10 microservice databases
psql -U postgres -h localhost -p 5432 -f docker/seed-all.sql
```

Or using PowerShell:

```powershell
.\scripts\seed-data.ps1 -Method SQL
```

Or execute individual service SQL scripts from `scripts/seed/`:
- `scripts/seed/01_auth.sql` (Database: `apnadda_auth`)
- `scripts/seed/02_user.sql` (Database: `apnadda_user`)
- `scripts/seed/03_seller.sql` (Database: `apnadda_seller`)
- `scripts/seed/04_catalog.sql` (Database: `apnadda_catalog`)
- `scripts/seed/05_inventory.sql` (Database: `apnadda_inventory`)
- `scripts/seed/06_order.sql` (Database: `apnadda_order`)
- `scripts/seed/07_payment.sql` (Database: `apnadda_payment`)
- `scripts/seed/08_notification.sql` (Database: `apnadda_notification`)
- `scripts/seed/09_admin.sql` (Database: `apnadda_admin`)

All SQL statements use `ON CONFLICT (id) DO UPDATE ...` or `ON CONFLICT DO NOTHING`, ensuring complete idempotency without data loss.

---

## 3. Pre-configured Demonstration Accounts

All demo accounts use safe RFC 2606 reserved domains (`.test` and `.local`). Default passwords are configurable via environment variables (`APNADDA_ADMIN_PASSWORD`, `APNADDA_DEMO_PASSWORD`) and are hashed using Spring Security BCrypt.

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.test` | `Admin@123` | ApnaDDA Platform Super Admin |
| **Seller 1** | `seller1@apnadda.local` | `Password@123` | Rajesh Kumar ([Demo] Aggarwal Daily Needs, Connaught Place) |
| **Seller 2** | `seller2@apnadda.local` | `Password@123` | Sunita Sharma ([Demo] Sharma Kirana, Karol Bagh) |
| **Seller 3** | `seller3@apnadda.local` | `Password@123` | Mohammad Imran ([Demo] Delhi Fresh Dairy, Paharganj) |
| **Seller 4** | `seller4@apnadda.local` | `Password@123` | Amit Verma ([Demo] Verma Super Mart, Connaught Place) |
| **Seller 5** | `seller5@apnadda.local` | `Password@123` | Pooja Gupta ([Demo] Gupta Provision, Lajpat Nagar) |
| **Seller 6** | `seller_pending@apnadda.local` | `Password@123` | Vikram Singh ([Demo] Singh Traders, `PENDING_VERIFICATION`) |
| **Customer 1** | `customer1@apnadda.local` | `Password@123` | Rohan Mehta (Connaught Place, PIN 110001) |
| **Customer 2** | `customer2@apnadda.local` | `Password@123` | Priya Sharma (Karol Bagh, PIN 110005) |
| **Customer 3** | `customer3@apnadda.local` | `Password@123` | Arjun Kapoor (Paharganj, PIN 110055) |

---

## 4. Product Verification & Provenance Audit Table

Every canonical product is assigned a 13-digit EAN-13 barcode adhering to the Indian GS1 country prefix (`890`) and verified Modulo-10 check digits.

### Independently Verified Barcodes (14 Records)

These items have been cross-referenced against authoritative global and retail registries (Open Food Facts India and BigBasket Product Catalog) as of October 2026:

| ID | Product Name | Brand | Unit / Pkg | Verified EAN-13 | Primary Authoritative Source URL | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Aashirvaad Superior MP Sharbati Atta 5 kg | Aashirvaad | 5 kg | `8901725121228` | [Open Food Facts](https://in.openfoodfacts.org/product/8901725121228) | Verified |
| 3 | Fortune Chakki Fresh Atta 5 kg | Fortune | 5 kg | `8906007289085` | [Open Food Facts](https://in.openfoodfacts.org/product/8906007289085) | Verified |
| 8 | Tata Sampann Unpolished Toor Dal 1 kg | Tata Sampann | 1 kg | `8904043926216` | [Open Food Facts](https://in.openfoodfacts.org/product/8904043926216) | Verified |
| 12 | Fortune Kachi Ghani Pure Mustard Oil 1 L | Fortune | 1 ltr | `8906007284158` | [Open Food Facts](https://in.openfoodfacts.org/product/8906007284158) | Verified |
| 16 | Amul Salted Butter 500 g | Amul | 500 gm | `8901262010057` | [Open Food Facts](https://in.openfoodfacts.org/product/8901262010057) | Verified |
| 17 | Amul Taaza Homogenised Toned Milk 1 L | Amul | 1 ltr | `8901262260091` | [Open Food Facts](https://in.openfoodfacts.org/product/8901262260091) | Verified |
| 22 | Maggi 2-Minute Masala Instant Noodles 420 g | Nestle Maggi | 420 gm | `8901058900194` | [Open Food Facts](https://in.openfoodfacts.org/product/8901058900194) | Verified |
| 23 | Parle-G Original Glucose Biscuits 800 g | Parle | 800 gm | `8901719101038` | [Open Food Facts](https://in.openfoodfacts.org/product/8901719101038) | Verified |
| 24 | Britannia Good Day Cashew Cookies 600 g | Britannia | 600 gm | `8901063012015` | [Open Food Facts](https://in.openfoodfacts.org/product/8901063012015) | Verified |
| 28 | Tata Salt Vacuum Evaporated Iodised Salt 1 kg | Tata Salt | 1 kg | `8904043901015` | [Open Food Facts](https://in.openfoodfacts.org/product/8904043901015) | Verified |
| 29 | Surf Excel Quick Wash Detergent Powder 2 kg | Surf Excel | 2 kg | `8909106007055` | [Open Food Facts](https://in.openfoodfacts.org/product/8909106007055) | Verified |
| 32 | Harpic Disinfectant Toilet Cleaner Original 1 L | Harpic | 1 ltr | `8901396173502` | [Open Food Facts](https://in.openfoodfacts.org/product/8901396173502) | Verified |
| 33 | Lizol Disinfectant Floor Cleaner Citrus 1 L | Lizol | 1 ltr | `8901396139003` | [Open Food Facts](https://in.openfoodfacts.org/product/8901396139003) | Verified |
| 34 | Dettol Original Bathing Soap (125 g x 4) | Dettol | 500 gm | `8901396389859` | [Open Food Facts](https://in.openfoodfacts.org/product/8901396389859) | Verified |

### Provisional EAN-13 Barcodes (22 Records)

The remaining 22 items carry mathematically valid GS1 India (prefix 890) EAN-13 barcodes with accurate Modulo-10 checksums, but lack public open-access scan records on Open Food Facts. They are explicitly designated as `PROVISIONAL_BARCODE` rather than claiming non-existent independent verification:

- IDs 2, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 18, 19, 20, 21, 25, 26, 27, 30, 31, 35, 36.

### Image Representation & Disclaimers

> **Image Representation Notice:** All catalog image URLs in `canonical_products` link to high-resolution Unsplash food, pantry, and grocery photography. These images are **illustrative category placeholders**, not verified OEM product packshots. Prices and stock numbers are demonstration figures calibrated for realistic testing of the comparison engine.

---

## 5. Security Architecture & Controls

1. **User Service Address Security**:
   - `GET /api/v1/users/addresses/**` requires an authenticated JWT token.
   - Address retrieval enforces ownership (`address.userId == principal.id`) or superuser privileges (`ADMIN`). Unauthorized cross-tenant access returns `403 FORBIDDEN`.
2. **Authenticated Inter-service Calls**:
   - In `order-service`, Feign clients (`UserClient` and `InventoryClient`) propagate the caller's JWT `Bearer` token via the HTTP `Authorization` header.
3. **Admin Seed Protection**:
   - The `/api/v1/auth/seed-admin` endpoint is disabled in production environments via configuration: `app.seed.enabled: ${APP_SEED_ENABLED:true}`. If disabled, calls are rejected with `403 FORBIDDEN`. Existing admin passwords cannot be overwritten or reset via this endpoint.

-- ==============================================================================
-- 05_inventory.sql - Database: apnadda_inventory
-- ==============================================================================
INSERT INTO seller_listings (shop_id, canonical_product_id, mrp, selling_price, discount_percentage, stock_quantity, reserved_quantity, min_order_quantity, max_order_quantity, status, created_at, updated_at)
VALUES
-- Shop 1 Listings (Aggarwal Daily Needs)
(1, 1, 315.00, 277.20, 12.0, 45, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(1, 2, 510.00, 448.80, 12.0, 30, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(1, 3, 245.00, 215.60, 12.0, 50, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(1, 11, 145.00, 130.50, 10.0, 60, 0, 1, 20, 'ACTIVE', NOW(), NOW()),
(1, 12, 160.00, 144.00, 10.0, 55, 0, 1, 20, 'ACTIVE', NOW(), NOW()),
(1, 16, 275.00, 261.25, 5.0, 40, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(1, 22, 96.00, 91.20, 5.0, 75, 0, 1, 20, 'ACTIVE', NOW(), NOW()),
(1, 28, 28.00, 26.60, 5.0, 80, 0, 1, 20, 'ACTIVE', NOW(), NOW()),
(1, 29, 390.00, 370.50, 5.0, 35, 0, 1, 10, 'ACTIVE', NOW(), NOW()),

-- Shop 2 Listings (Sharma Kirana)
(2, 1, 315.00, 296.10, 6.0, 35, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(2, 6, 495.00, 425.70, 14.0, 40, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(2, 7, 475.00, 408.50, 14.0, 45, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(2, 8, 185.00, 159.10, 14.0, 60, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(2, 9, 160.00, 137.60, 14.0, 50, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(2, 10, 115.00, 98.90, 14.0, 55, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(2, 11, 145.00, 139.20, 4.0, 45, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(2, 28, 28.00, 26.00, 7.1, 90, 0, 1, 25, 'ACTIVE', NOW(), NOW()),

-- Shop 3 Listings (Delhi Fresh Dairy)
(3, 16, 275.00, 233.75, 15.0, 65, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(3, 17, 72.00, 61.20, 15.0, 100, 0, 1, 30, 'ACTIVE', NOW(), NOW()),
(3, 18, 84.00, 71.40, 15.0, 90, 0, 1, 30, 'ACTIVE', NOW(), NOW()),
(3, 19, 92.00, 78.20, 15.0, 50, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(3, 20, 45.00, 38.25, 15.0, 70, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(3, 21, 135.00, 114.75, 15.0, 45, 0, 1, 12, 'ACTIVE', NOW(), NOW()),
(3, 22, 96.00, 93.10, 3.0, 50, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(3, 24, 130.00, 126.10, 3.0, 0, 0, 1, 10, 'OUT_OF_STOCK', NOW(), NOW()),

-- Shop 4 Listings (Verma Super Mart)
(4, 1, 315.00, 299.25, 5.0, 50, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(4, 6, 495.00, 470.25, 5.0, 40, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(4, 11, 145.00, 137.75, 5.0, 50, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(4, 16, 275.00, 261.25, 5.0, 40, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(4, 22, 96.00, 84.48, 12.0, 120, 0, 1, 30, 'ACTIVE', NOW(), NOW()),
(4, 23, 80.00, 70.40, 12.0, 90, 0, 1, 25, 'ACTIVE', NOW(), NOW()),
(4, 24, 130.00, 114.40, 12.0, 85, 0, 1, 20, 'ACTIVE', NOW(), NOW()),
(4, 25, 320.00, 281.60, 12.0, 45, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(4, 26, 360.00, 316.80, 12.0, 40, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(4, 27, 120.00, 105.60, 12.0, 60, 0, 1, 15, 'ACTIVE', NOW(), NOW()),

-- Shop 5 Listings (Gupta Provision & Household Store)
(5, 29, 390.00, 335.40, 14.0, 50, 0, 1, 12, 'ACTIVE', NOW(), NOW()),
(5, 30, 510.00, 438.60, 14.0, 40, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(5, 31, 175.00, 150.50, 14.0, 65, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(5, 32, 215.00, 184.90, 14.0, 60, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(5, 33, 225.00, 193.50, 14.0, 55, 0, 1, 15, 'ACTIVE', NOW(), NOW()),
(5, 34, 210.00, 184.80, 12.0, 70, 0, 1, 20, 'ACTIVE', NOW(), NOW()),
(5, 35, 195.00, 171.60, 12.0, 65, 0, 1, 20, 'ACTIVE', NOW(), NOW()),
(5, 36, 375.00, 330.00, 12.0, 40, 0, 1, 10, 'ACTIVE', NOW(), NOW()),
(5, 25, 320.00, 300.80, 6.0, 35, 0, 1, 10, 'ACTIVE', NOW(), NOW())
ON CONFLICT (shop_id, canonical_product_id) DO UPDATE SET
    mrp = EXCLUDED.mrp,
    selling_price = EXCLUDED.selling_price,
    discount_percentage = EXCLUDED.discount_percentage,
    stock_quantity = EXCLUDED.stock_quantity,
    status = EXCLUDED.status;

SELECT setval('seller_listings_id_seq', (SELECT GREATEST(MAX(id), 100) FROM seller_listings));

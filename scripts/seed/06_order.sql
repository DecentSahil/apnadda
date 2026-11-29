-- ==============================================================================
-- 06_order.sql - Database: apnadda_order
-- ==============================================================================
INSERT INTO orders (id, order_number, customer_user_id, customer_name, customer_phone, delivery_address_id, address_snapshot, overall_status, payment_method, payment_status, total_items_amount, total_delivery_amount, grand_total, created_at, updated_at)
VALUES
(1, 'ORD-2026-1001', 8, 'Rohan Mehta', '9871100111', 1, 'Flat 4B, Regal Chambers, Connaught Circus, Connaught Place, New Delhi 110001', 'CONFIRMED', 'ONLINE_SIMULATED', 'COMPLETED', 407.70, 30.00, 437.70, NOW() - INTERVAL '2 hours', NOW()),
(2, 'ORD-2026-1002', 9, 'Priya Sharma', '9871100222', 2, 'House 12/A, Arya Samaj Road, Karol Bagh, New Delhi 110005', 'DELIVERED', 'CASH_ON_DELIVERY', 'COMPLETED', 294.95, 20.00, 314.95, NOW() - INTERVAL '1 day', NOW()),
(3, 'ORD-2026-1003', 8, 'Rohan Mehta', '9871100111', 1, 'Flat 4B, Regal Chambers, Connaught Circus, Connaught Place, New Delhi 110001', 'PENDING', 'ONLINE_SIMULATED', 'PENDING', 584.80, 0.00, 584.80, NOW() - INTERVAL '15 minutes', NOW())
ON CONFLICT (order_number) DO UPDATE SET
    overall_status = EXCLUDED.overall_status,
    payment_status = EXCLUDED.payment_status;

INSERT INTO order_fulfillment_groups (id, order_id, shop_id, shop_name, shop_contact_phone, fulfillment_type, status, subtotal, delivery_fee, group_total, estimated_delivery_time, created_at, updated_at)
VALUES
(1, 1, 1, 'Aggarwal Daily Needs & Provisions', '9810011001', 'DELIVERY', 'CONFIRMED', 407.70, 30.00, 437.70, NOW() + INTERVAL '45 minutes', NOW() - INTERVAL '2 hours', NOW()),
(2, 2, 3, 'Delhi Fresh Dairy & Organic Corner', '9810033003', 'DELIVERY', 'DELIVERED', 294.95, 20.00, 314.95, NOW() - INTERVAL '23 hours', NOW() - INTERVAL '1 day', NOW()),
(3, 3, 2, 'Sharma Kirana & General Store', '9810022002', 'DELIVERY', 'PENDING', 584.80, 0.00, 584.80, NOW() + INTERVAL '2 hours', NOW() - INTERVAL '15 minutes', NOW())
ON CONFLICT (id) DO UPDATE SET
    status = EXCLUDED.status;

INSERT INTO order_items (id, fulfillment_group_id, listing_id, canonical_product_id, product_name, brand, unit, package_size, unit_price_snapshot, quantity, item_subtotal)
VALUES
(1, 1, 1, 1, 'Aashirvaad Superior MP Sharbati Atta 5 kg', 'Aashirvaad', 'kg', 5.0, 277.20, 1, 277.20),
(2, 1, 4, 11, 'Fortune Sunlite Refined Sunflower Oil 1 L', 'Fortune', 'ltr', 1.0, 130.50, 1, 130.50),
(3, 2, 14, 16, 'Amul Salted Butter 500 g', 'Amul', 'gm', 500.0, 233.75, 1, 233.75),
(4, 2, 15, 17, 'Amul Taaza Homogenised Toned Milk 1 L', 'Amul', 'ltr', 1.0, 61.20, 1, 61.20),
(5, 3, 10, 6, 'India Gate Basmati Rice Feast Rozzana 5 kg', 'India Gate', 'kg', 5.0, 425.70, 1, 425.70),
(6, 3, 12, 8, 'Tata Sampann Unpolished Toor Dal 1 kg', 'Tata Sampann', 'kg', 1.0, 159.10, 1, 159.10)
ON CONFLICT (id) DO UPDATE SET
    unit_price_snapshot = EXCLUDED.unit_price_snapshot,
    item_subtotal = EXCLUDED.item_subtotal;

SELECT setval('orders_id_seq', (SELECT GREATEST(MAX(id), 10) FROM orders));
SELECT setval('order_fulfillment_groups_id_seq', (SELECT GREATEST(MAX(id), 10) FROM order_fulfillment_groups));
SELECT setval('order_items_id_seq', (SELECT GREATEST(MAX(id), 10) FROM order_items));

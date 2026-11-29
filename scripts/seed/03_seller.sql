-- ==============================================================================
-- 03_seller.sql - Database: apnadda_seller
-- ==============================================================================
INSERT INTO shops (id, seller_user_id, shop_name, description, shop_category, contact_phone, contact_email, address_line, locality, city, state, postal_code, latitude, longitude, delivery_radius_km, status, min_order_amount, base_delivery_fee, free_delivery_threshold, delivery_available, pickup_available, opening_time, closing_time, open_today, created_at, updated_at)
VALUES
(1, 2, '[Demo] Aggarwal Daily Needs & Provisions', '[Development Demo Store] Simulated neighborhood store for testing discovery & price comparison in Connaught Place.', 'Grocery', '9810011001', 'aggarwal.cp@apnadda.local', '14, Shankar Market, Outer Circle, Connaught Place', 'Connaught Place', 'New Delhi', 'Delhi', '110001', 28.6315, 77.2205, 6.0, 'ACTIVE', 100.00, 30.00, 499.00, true, true, '08:00', '21:30', true, NOW(), NOW()),
(2, 3, '[Demo] Sharma Kirana & General Store', '[Development Demo Store] Simulated neighborhood kirana for testing local delivery radius in Karol Bagh.', 'Kirana', '9810022002', 'sharma.kb@apnadda.local', '88, Pusa Road, Near Metro Pillar 112, Karol Bagh', 'Karol Bagh', 'New Delhi', 'Delhi', '110005', 28.6448, 77.1895, 7.0, 'ACTIVE', 150.00, 25.00, 399.00, true, true, '07:30', '22:00', true, NOW(), NOW()),
(3, 4, '[Demo] Delhi Fresh Dairy & Organic Corner', '[Development Demo Store] Simulated dairy outlet for testing morning delivery and perishable inventory in Paharganj.', 'Dairy', '9810033003', 'delhifresh@apnadda.local', '42, Main Bazaar Road, Paharganj', 'Paharganj', 'New Delhi', 'Delhi', '110055', 28.6402, 77.2132, 5.0, 'ACTIVE', 50.00, 20.00, 299.00, true, true, '06:30', '22:30', true, NOW(), NOW()),
(4, 5, '[Demo] Verma Super Mart', '[Development Demo Store] Simulated central supermarket for testing multi-category inventory in Connaught Place.', 'Grocery', '9810044004', 'vermamart@apnadda.local', '22, Block E, Inner Circle, Connaught Place', 'Connaught Place', 'New Delhi', 'Delhi', '110001', 28.6328, 77.2197, 8.0, 'ACTIVE', 200.00, 35.00, 599.00, true, true, '09:00', '21:00', true, NOW(), NOW()),
(5, 6, '[Demo] Gupta Provision & Household Store', '[Development Demo Store] Simulated household goods store for testing South Delhi coverage in Lajpat Nagar.', 'Grocery', '9810055005', 'guptaprovision@apnadda.local', 'C-45, Central Market, Lajpat Nagar II', 'Lajpat Nagar', 'New Delhi', 'Delhi', '110024', 28.5685, 77.2435, 10.0, 'ACTIVE', 250.00, 40.00, 699.00, true, true, '08:30', '21:30', true, NOW(), NOW()),
(6, 7, '[Demo] Singh Traders Wholesale & Retail', '[Development Demo Store] Simulated applicant store for testing Admin verification and onboarding workflows.', 'Kirana', '9810066006', 'singhtraders@apnadda.local', '104, Old Rajinder Nagar Market', 'Rajinder Nagar', 'New Delhi', 'Delhi', '110060', 28.6385, 77.1812, 5.0, 'PENDING_VERIFICATION', 300.00, 40.00, 800.00, true, true, '09:00', '20:00', true, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
    shop_name = EXCLUDED.shop_name,
    status = EXCLUDED.status,
    latitude = EXCLUDED.latitude,
    longitude = EXCLUDED.longitude,
    delivery_radius_km = EXCLUDED.delivery_radius_km;

DELETE FROM shop_serviceable_pin_codes WHERE shop_id IN (1, 2, 3, 4, 5, 6);
INSERT INTO shop_serviceable_pin_codes (shop_id, postal_code) VALUES
(1, '110001'), (1, '110002'), (1, '110005'), (1, '110055'),
(2, '110005'), (2, '110001'), (2, '110008'), (2, '110055'),
(3, '110055'), (3, '110001'), (3, '110002'), (3, '110006'),
(4, '110001'), (4, '110002'), (4, '110003'), (4, '110055'),
(5, '110024'), (5, '110049'), (5, '110001'), (5, '110003'),
(6, '110060'), (6, '110005');

SELECT setval('shops_id_seq', (SELECT GREATEST(MAX(id), 10) FROM shops));

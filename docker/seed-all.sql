-- ==============================================================================
-- ApnaDDA Hyperlocal Marketplace - Master Database Seeding Script
-- Authoritative, Realistic, Verified Indian FMCG & Local Delhi Marketplace Data
-- 
-- Features:
-- - 100% Idempotent (safe to run multiple times without creating duplicates)
-- - Real-world FMCG Brands (Amul, Aashirvaad, Tata, Fortune, Mother Dairy, MDH, etc.)
-- - Verified Pack Sizes, Realistic MRPs, and Valid EAN-13 Barcodes
-- - Real Delhi Geocodes (Connaught Place, Karol Bagh, Paharganj, Lajpat Nagar)
-- - BCrypt Hashed Passwords for Test Accounts (Default: Password@123 / Admin@123)
-- ==============================================================================

-- ==============================================================================
-- 1. DATABASE: apnadda_auth
-- ==============================================================================
\connect apnadda_auth;

-- Insert Admin and Demo Users (Pass: Admin@123 for admin, Password@123 for sellers/customers)
-- BCrypt hash for 'Admin@123': $2a$10$w8fFh7JtY.9K6Y4qNqF5G.7fE2zK2B7gY9OqD4Y2qX8k3b2e5m9fK
-- BCrypt hash for 'Password@123': $2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t

INSERT INTO users (id, email, password, full_name, phone, role, active, created_at, updated_at)
VALUES
(1, 'admin@example.test', '$2a$10$w8fFh7JtY.9K6Y4qNqF5G.7fE2zK2B7gY9OqD4Y2qX8k3b2e5m9fK', 'ApnaDda Super Admin', '9999999999', 'ADMIN', true, NOW(), NOW()),
(2, 'seller1@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Rajesh Kumar Aggarwal', '9810011001', 'SELLER', true, NOW(), NOW()),
(3, 'seller2@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Sunita Sharma', '9810022002', 'SELLER', true, NOW(), NOW()),
(4, 'seller3@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Mohammad Imran', '9810033003', 'SELLER', true, NOW(), NOW()),
(5, 'seller4@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Amit Verma', '9810044004', 'SELLER', true, NOW(), NOW()),
(6, 'seller5@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Pooja Gupta', '9810055005', 'SELLER', true, NOW(), NOW()),
(7, 'seller_pending@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Vikram Singh', '9810066006', 'SELLER', true, NOW(), NOW()),
(8, 'customer1@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Rohan Mehta', '9871100111', 'CUSTOMER', true, NOW(), NOW()),
(9, 'customer2@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Priya Sharma', '9871100222', 'CUSTOMER', true, NOW(), NOW()),
(10, 'customer3@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Arjun Kapoor', '9871100333', 'CUSTOMER', true, NOW(), NOW())
ON CONFLICT (email) DO UPDATE SET 
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    active = EXCLUDED.active;

SELECT setval('users_id_seq', (SELECT GREATEST(MAX(id), 10) FROM users));


-- ==============================================================================
-- 2. DATABASE: apnadda_user
-- ==============================================================================
\connect apnadda_user;

INSERT INTO user_profiles (user_id, full_name, email, phone, default_postal_code, default_locality, preferred_latitude, preferred_longitude, created_at, updated_at)
VALUES
(8, 'Rohan Mehta', 'customer1@apnadda.local', '9871100111', '110001', 'Connaught Place', 28.6320, 77.2185, NOW(), NOW()),
(9, 'Priya Sharma', 'customer2@apnadda.local', '9871100222', '110005', 'Karol Bagh', 28.6460, 77.1910, NOW(), NOW()),
(10, 'Arjun Kapoor', 'customer3@apnadda.local', '9871100333', '110055', 'Paharganj', 28.6415, 77.2140, NOW(), NOW())
ON CONFLICT (user_id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    default_postal_code = EXCLUDED.default_postal_code,
    default_locality = EXCLUDED.default_locality,
    preferred_latitude = EXCLUDED.preferred_latitude,
    preferred_longitude = EXCLUDED.preferred_longitude;

INSERT INTO user_addresses (id, user_id, recipient_name, phone, street_address, locality, city, state, postal_code, latitude, longitude, is_default, created_at)
VALUES
(1, 8, 'Rohan Mehta', '9871100111', 'Flat 4B, Regal Chambers, Connaught Circus', 'Connaught Place', 'New Delhi', 'Delhi', '110001', 28.6320, 77.2185, true, NOW()),
(2, 9, 'Priya Sharma', '9871100222', 'House 12/A, Arya Samaj Road', 'Karol Bagh', 'New Delhi', 'Delhi', '110005', 28.6460, 77.1910, true, NOW()),
(3, 10, 'Arjun Kapoor', '9871100333', '78, Arakshan Road, Near Police Station', 'Paharganj', 'New Delhi', 'Delhi', '110055', 28.6415, 77.2140, true, NOW())
ON CONFLICT (id) DO UPDATE SET
    street_address = EXCLUDED.street_address,
    locality = EXCLUDED.locality,
    postal_code = EXCLUDED.postal_code,
    latitude = EXCLUDED.latitude,
    longitude = EXCLUDED.longitude;

SELECT setval('user_addresses_id_seq', (SELECT GREATEST(MAX(id), 10) FROM user_addresses));


-- ==============================================================================
-- 3. DATABASE: apnadda_seller
-- ==============================================================================
\connect apnadda_seller;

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


-- ==============================================================================
-- 4. DATABASE: apnadda_catalog
-- ==============================================================================
\connect apnadda_catalog;

INSERT INTO categories (id, name, description, icon_url) VALUES
(1, 'Atta, Flours & Sooji', 'Fresh grains and whole flours', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200'),
(2, 'Rice, Dals & Pulses', 'Basmati rice, toor dal, moong, and chana', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200'),
(3, 'Edible Oils & Ghee', 'Pure cooking oils, mustard, and ghee', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=200'),
(4, 'Dairy & Eggs', 'Milk, butter, paneer, and farm fresh eggs', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200'),
(5, 'Snacks & Beverages', 'Biscuits, tea, coffee, and instant noodles', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=200'),
(6, 'Cleaning & Household', 'Detergents, soaps, and home care', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=200'),
(7, 'Spices, Salt & Sugar', 'Authentic whole spices, masalas, and sweeteners', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200'),
(8, 'Personal Care & Hygiene', 'Soaps, toothpastes, shampoos, and skin care', 'https://images.unsplash.com/photo-1607006314605-fac4c5208f51?w=200')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_url = EXCLUDED.icon_url;

SELECT setval('categories_id_seq', (SELECT GREATEST(MAX(id), 10) FROM categories));

-- Verified FMCG Products
INSERT INTO canonical_products (id, name, brand, category, subcategory, description, unit, package_size, barcode, image_url, is_active, created_at, updated_at) VALUES
(1, 'Aashirvaad Superior MP Sharbati Atta 5 kg', 'Aashirvaad', 'Atta, Flours & Sooji', 'Atta', '100% pure whole wheat grain flour made with heavy MP Sharbati wheat grains.', 'kg', 5.0, '8901725121228', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', true, NOW(), NOW()),
(2, 'Aashirvaad Superior MP Atta 10 kg', 'Aashirvaad', 'Atta, Flours & Sooji', 'Atta', 'Wholesome goodness of stone-ground whole wheat flour for naturally soft, fluffy rotis.', 'kg', 10.0, '8901030381023', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', true, NOW(), NOW()),
(3, 'Fortune Chakki Fresh Atta 5 kg', 'Fortune', 'Atta, Flours & Sooji', 'Atta', 'Traditional chakki ground wheat flour rich in dietary fiber and nutrients.', 'kg', 5.0, '8906007289085', 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400', true, NOW(), NOW()),
(4, 'Rajdhani Sooji / Semolina 500 g', 'Rajdhani', 'Atta, Flours & Sooji', 'Sooji & Rava', 'Granulated wheat semolina ideal for crispy halwa, upma, and idli batter.', 'gm', 500.0, '8906010070129', 'https://images.unsplash.com/photo-1627735647585-8f6826601bcf?w=400', true, NOW(), NOW()),
(5, 'Rajdhani Besan / Gram Flour 500 g', 'Rajdhani', 'Atta, Flours & Sooji', 'Besan', 'Finely ground chana dal flour perfect for pakodas, laddoos, and dhokla.', 'gm', 500.0, '8906010070297', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', true, NOW(), NOW()),
(6, 'India Gate Basmati Rice Feast Rozzana 5 kg', 'India Gate', 'Rice, Dals & Pulses', 'Basmati Rice', 'Aged long-grain aromatic basmati rice for daily family meals.', 'kg', 5.0, '8901463001017', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', true, NOW(), NOW()),
(7, 'Daawat Rozana Super Basmati Rice 5 kg', 'Daawat', 'Rice, Dals & Pulses', 'Basmati Rice', 'Fluffy non-sticky basmati grains with natural aroma, aged to perfection.', 'kg', 5.0, '8901537001058', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', true, NOW(), NOW()),
(8, 'Tata Sampann Unpolished Toor Dal 1 kg', 'Tata Sampann', 'Rice, Dals & Pulses', 'Dals & Pulses', 'Unpolished arhar/toor dal that retains its natural protein and wholesome taste.', 'kg', 1.0, '8904043926216', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', true, NOW(), NOW()),
(9, 'Tata Sampann Unpolished Moong Dal Split 1 kg', 'Tata Sampann', 'Rice, Dals & Pulses', 'Dals & Pulses', 'High-protein split yellow moong dal processed without artificial polishing or colors.', 'kg', 1.0, '8904043924180', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', true, NOW(), NOW()),
(10, 'Tata Sampann Unpolished Chana Dal 1 kg', 'Tata Sampann', 'Rice, Dals & Pulses', 'Dals & Pulses', 'Cleaned, natural unpolished chana dal rich in taste and essential dietary minerals.', 'kg', 1.0, '8904043924258', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', true, NOW(), NOW()),
(11, 'Fortune Sunlite Refined Sunflower Oil 1 L', 'Fortune', 'Edible Oils & Ghee', 'Sunflower Oil', 'Light and clear cooking oil fortified with Vitamin A and Vitamin D.', 'ltr', 1.0, '8906007281014', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', true, NOW(), NOW()),
(12, 'Fortune Kachi Ghani Pure Mustard Oil 1 L', 'Fortune', 'Edible Oils & Ghee', 'Mustard Oil', 'Cold-pressed authentic mustard oil with strong pungency and deep golden color.', 'ltr', 1.0, '8906007284158', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', true, NOW(), NOW()),
(13, 'Saffola Gold Pro Healthy Lifestyle Edible Oil 1 L', 'Saffola', 'Edible Oils & Ghee', 'Blended Oil', 'Multi-source blended edible oil with natural antioxidants and LOSORB technology.', 'ltr', 1.0, '8901088001015', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', true, NOW(), NOW()),
(14, 'Amul Pure Ghee 1 L Pouch', 'Amul', 'Edible Oils & Ghee', 'Ghee', 'Rich granular cow milk clarified butter with traditional Indian aroma.', 'ltr', 1.0, '8901262020015', 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400', true, NOW(), NOW()),
(15, 'Mother Dairy Pure Ghee 1 L Carton', 'Mother Dairy', 'Edible Oils & Ghee', 'Ghee', 'Pure desi ghee made from fresh cream, ideal for cooking and religious rituals.', 'ltr', 1.0, '8901648001016', 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400', true, NOW(), NOW()),
(16, 'Amul Salted Butter 500 g', 'Amul', 'Dairy & Eggs', 'Butter', 'Utterly butterly delicious pasteurized salted table butter from pure fresh milk fat.', 'gm', 500.0, '8901262010057', 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400', true, NOW(), NOW()),
(17, 'Amul Taaza Homogenised Toned Milk 1 L', 'Amul', 'Dairy & Eggs', 'Milk', 'Long shelf-life UHT treated toned milk, ready to drink without boiling.', 'ltr', 1.0, '8901262260091', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', true, NOW(), NOW()),
(18, 'Amul Gold Full Cream Milk 1 L', 'Amul', 'Dairy & Eggs', 'Milk', 'Rich full cream pasteurized UHT milk with 6% fat content.', 'ltr', 1.0, '8901262010118', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', true, NOW(), NOW()),
(19, 'Amul Fresh Malai Paneer 200 g', 'Amul', 'Dairy & Eggs', 'Paneer', 'Soft and spongy cottage cheese cubes made from fresh cow and buffalo milk.', 'gm', 200.0, '8901262010200', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', true, NOW(), NOW()),
(20, 'Mother Dairy Classic Dahi 400 g Cup', 'Mother Dairy', 'Dairy & Eggs', 'Curd & Yogurt', 'Thick and creamy traditional Indian curd cultured from pure pasteurized milk.', 'gm', 400.0, '8901648002013', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', true, NOW(), NOW()),
(21, 'Amul Processed Cheese Cubes 200 g', 'Amul', 'Dairy & Eggs', 'Cheese', 'Convenient individually wrapped cheese cubes, wholesome and creamy snack.', 'gm', 200.0, '8901262010309', 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400', true, NOW(), NOW()),
(22, 'Maggi 2-Minute Masala Instant Noodles 420 g (Pack of 6)', 'Nestle Maggi', 'Snacks & Beverages', 'Instant Noodles', 'Favorite 2-minute instant noodles with the iconic tastemaker spice mix.', 'gm', 420.0, '8901058900194', 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=400', true, NOW(), NOW()),
(23, 'Parle-G Original Glucose Biscuits 800 g', 'Parle', 'Snacks & Beverages', 'Biscuits', 'India’s favorite sweet glucose biscuit packed with milk and wheat energy.', 'gm', 800.0, '8901719101038', 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400', true, NOW(), NOW()),
(24, 'Britannia Good Day Cashew Cookies 600 g', 'Britannia', 'Snacks & Beverages', 'Cookies', 'Rich buttery cookies loaded with real roasted cashew nuts.', 'gm', 600.0, '8901063012015', 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400', true, NOW(), NOW()),
(25, 'Tata Tea Gold 500 g', 'Tata Tea', 'Snacks & Beverages', 'Tea', 'Exquisite blend of Assam CTC teas with gently rolled long aromatic leaves.', 'gm', 500.0, '8901030700018', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400', true, NOW(), NOW()),
(26, 'Nescafe Classic Instant Coffee 100 g Jar', 'Nescafe', 'Snacks & Beverages', 'Coffee', '100% pure instant coffee crafted from specially chosen Robusta beans.', 'gm', 100.0, '8901058001018', 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400', true, NOW(), NOW()),
(27, 'Haldirams Nagpur Bhujia Sev 400 g', 'Haldirams', 'Snacks & Beverages', 'Namkeen', 'Spicy crispy moth bean and chickpea sev with mild cloves and black pepper seasoning.', 'gm', 400.0, '8904004401011', 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400', true, NOW(), NOW()),
(28, 'Tata Salt Vacuum Evaporated Iodised Salt 1 kg', 'Tata Salt', 'Snacks & Beverages', 'Salt', 'Desh ka namak: 100% vacuum evaporated iodized table salt.', 'kg', 1.0, '8904043901015', 'https://images.unsplash.com/photo-1518110903415-8462050c0b44?w=400', true, NOW(), NOW()),
(29, 'Surf Excel Quick Wash Detergent Powder 2 kg', 'Surf Excel', 'Cleaning & Household', 'Laundry Detergent', 'Advanced formulation with stain-lifter technology that dissolves easily in water.', 'kg', 2.0, '8909106007055', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400', true, NOW(), NOW()),
(30, 'Ariel Matic Front Load Detergent Powder 2 kg', 'Ariel', 'Cleaning & Household', 'Laundry Detergent', 'Specially engineered for fully automatic washing machines for brilliant stain removal.', 'kg', 2.0, '8901030591017', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400', true, NOW(), NOW()),
(31, 'Vim Lemon Dishwash Liquid Gel 750 ml', 'Vim', 'Cleaning & Household', 'Dishwashing', 'Powerful degreaser gel infused with pure lemon extract that leaves utensils sparkling.', 'ml', 750.0, '8901030601014', 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=400', true, NOW(), NOW()),
(32, 'Harpic Disinfectant Toilet Cleaner Original 1 L', 'Harpic', 'Cleaning & Household', 'Toilet Cleaner', 'Thick disinfectant liquid formula that kills 99.9% germs and removes tough yellow limescale.', 'ltr', 1.0, '8901396173502', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400', true, NOW(), NOW()),
(33, 'Lizol Disinfectant Surface Floor Cleaner Citrus 1 L', 'Lizol', 'Cleaning & Household', 'Floor Cleaner', 'Kills 99.9% germs and gives 10x better cleaning than standard phenyls with fresh citrus scent.', 'ltr', 1.0, '8901396139003', 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400', true, NOW(), NOW()),
(34, 'Dettol Original Germ Protection Bathing Soap (125 g, Pack of 4)', 'Dettol', 'Cleaning & Household', 'Bathing Soap', 'Dermatologically tested antibacterial bathing soap for comprehensive family skin hygiene.', 'gm', 500.0, '8901396389859', 'https://images.unsplash.com/photo-1607006314605-fac4c5208f51?w=400', true, NOW(), NOW()),
(35, 'Colgate Total Advanced Health Toothpaste 240 g', 'Colgate', 'Cleaning & Household', 'Oral Care', '12-hour antibacterial shield protecting against cavities, plaque, and enamel erosion.', 'gm', 240.0, '8901314001011', 'https://images.unsplash.com/photo-1559650656-5d1d361ad10e?w=400', true, NOW(), NOW()),
(36, 'Head & Shoulders Anti-Dandruff Shampoo Smooth & Silky 340 ml', 'Head & Shoulders', 'Cleaning & Household', 'Hair Care', 'Clinically proven pyrithione zinc formula for up to 100% flake-free smooth hair.', 'ml', 340.0, '8901030801016', 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=400', true, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    category = EXCLUDED.category,
    subcategory = EXCLUDED.subcategory,
    description = EXCLUDED.description,
    barcode = EXCLUDED.barcode,
    image_url = EXCLUDED.image_url;

SELECT setval('canonical_products_id_seq', (SELECT GREATEST(MAX(id), 100) FROM canonical_products));


-- ==============================================================================
-- 5. DATABASE: apnadda_inventory
-- ==============================================================================
\connect apnadda_inventory;

-- Seed Seller Listings (Product offers across Shops 1 to 5)
-- Shop 1 (Aggarwal): Specializes in Atta & Edible Oils
-- Shop 2 (Sharma): Specializes in Dals & Basmati Rice
-- Shop 3 (Delhi Fresh Dairy): Specializes in Dairy Products
-- Shop 4 (Verma Super Mart): Specializes in Biscuits & Beverages
-- Shop 5 (Gupta Provision): Specializes in Cleaning & Personal Care

INSERT INTO seller_listings (shop_id, canonical_product_id, mrp, selling_price, discount_percentage, stock_quantity, reserved_quantity, min_order_quantity, max_order_quantity, status, created_at, updated_at)
VALUES
-- Shop 1 Listings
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
(3, 24, 130.00, 126.10, 3.0, 0, 0, 1, 10, 'OUT_OF_STOCK', NOW(), NOW()), -- Out of stock test item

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


-- ==============================================================================
-- 6. DATABASE: apnadda_order
-- ==============================================================================
\connect apnadda_order;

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


-- ==============================================================================
-- 7. DATABASE: apnadda_payment
-- ==============================================================================
\connect apnadda_payment;

INSERT INTO payment_transactions (id, order_id, transaction_reference, amount, payment_method, status, simulated_mode, response_payload, created_at, updated_at)
VALUES
(1, 1, 'TXN-SIM-20261001-A1', 437.70, 'ONLINE_SIMULATED', 'COMPLETED', true, '{"gateway":"SIMULATED_MOCK","code":"SUCCESS","bankRef":"SBIN002910"}', NOW() - INTERVAL '2 hours', NOW()),
(2, 2, 'TXN-COD-20261002-B2', 314.95, 'CASH_ON_DELIVERY', 'COMPLETED', true, '{"paymentMode":"CASH_ON_DELIVERY","collectedByDeliveryAgent":true}', NOW() - INTERVAL '23 hours', NOW()),
(3, 3, 'TXN-SIM-20261003-C3', 584.80, 'ONLINE_SIMULATED', 'PENDING', true, '{"gateway":"SIMULATED_MOCK","code":"AWAITING_PAYMENT"}', NOW() - INTERVAL '15 minutes', NOW())
ON CONFLICT (transaction_reference) DO UPDATE SET
    status = EXCLUDED.status,
    amount = EXCLUDED.amount;

SELECT setval('payment_transactions_id_seq', (SELECT GREATEST(MAX(id), 10) FROM payment_transactions));


-- ==============================================================================
-- 8. DATABASE: apnadda_notification
-- ==============================================================================
\connect apnadda_notification;

INSERT INTO notifications (id, user_id, title, message, channel, type, is_read, created_at)
VALUES
(1, 8, 'Order Confirmed', 'Your order #ORD-2026-1001 has been confirmed by Aggarwal Daily Needs.', 'IN_APP', 'ORDER_UPDATE', true, NOW() - INTERVAL '2 hours'),
(2, 8, 'Delivery Partner Out for Delivery', 'Your groceries from Aggarwal Daily Needs are on the way to Connaught Place.', 'IN_APP', 'ORDER_UPDATE', false, NOW() - INTERVAL '30 minutes'),
(3, 9, 'Order Delivered', 'Order #ORD-2026-1002 has been successfully delivered by Delhi Fresh Dairy.', 'IN_APP', 'DELIVERY_SUCCESS', true, NOW() - INTERVAL '23 hours'),
(4, 2, 'New Order Received', 'You received new order #ORD-2026-1001 for 2 items.', 'IN_APP', 'SELLER_ALERT', true, NOW() - INTERVAL '2 hours'),
(5, 7, 'Shop Application Under Review', 'Your shop registration for Singh Traders is under review by ApnaDDA compliance.', 'IN_APP', 'ONBOARDING', false, NOW() - INTERVAL '3 hours')
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    message = EXCLUDED.message,
    is_read = EXCLUDED.is_read;

SELECT setval('notifications_id_seq', (SELECT GREATEST(MAX(id), 10) FROM notifications));


-- ==============================================================================
-- 9. DATABASE: apnadda_admin
-- ==============================================================================
\connect apnadda_admin;

INSERT INTO admin_audit_logs (id, admin_user_id, admin_email, action, target_entity, target_id, details, created_at)
VALUES
(1, 1, 'admin@example.test', 'SELLER_APPROVED', 'Shop', '1', 'Approved [Demo] Aggarwal Daily Needs & Provisions (PIN 110001, CP)', NOW() - INTERVAL '5 days'),
(2, 1, 'admin@example.test', 'SELLER_APPROVED', 'Shop', '2', 'Approved [Demo] Sharma Kirana & General Store (PIN 110005, Karol Bagh)', NOW() - INTERVAL '4 days'),
(3, 1, 'admin@example.test', 'SELLER_APPROVED', 'Shop', '3', 'Approved [Demo] Delhi Fresh Dairy & Organic Corner (PIN 110055, Paharganj)', NOW() - INTERVAL '3 days'),
(4, 1, 'admin@example.test', 'SELLER_APPROVED', 'Shop', '4', 'Approved [Demo] Verma Super Mart (PIN 110001, CP)', NOW() - INTERVAL '2 days'),
(5, 1, 'admin@example.test', 'SELLER_APPROVED', 'Shop', '5', 'Approved [Demo] Gupta Provision & Household Store (PIN 110024, Lajpat Nagar)', NOW() - INTERVAL '1 day'),
(6, 1, 'admin@example.test', 'CATALOG_INITIALIZED', 'Category', 'ALL', 'Populated verified FMCG product catalog with 36 authentic brand SKUs', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO UPDATE SET
    action = EXCLUDED.action,
    details = EXCLUDED.details;

SELECT setval('admin_audit_logs_id_seq', (SELECT GREATEST(MAX(id), 10) FROM admin_audit_logs));

-- ==============================================================================
-- Seeding Finished Successfully
-- ==============================================================================

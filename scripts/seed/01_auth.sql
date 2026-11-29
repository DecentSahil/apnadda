-- ==============================================================================
-- 01_auth.sql - Database: apnadda_auth
-- ==============================================================================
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

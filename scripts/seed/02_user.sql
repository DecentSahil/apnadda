-- ==============================================================================
-- 02_user.sql - Database: apnadda_user
-- ==============================================================================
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

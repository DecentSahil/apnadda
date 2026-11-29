-- ==============================================================================
-- 09_admin.sql - Database: apnadda_admin
-- ==============================================================================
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

-- ==============================================================================
-- 08_notification.sql - Database: apnadda_notification
-- ==============================================================================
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

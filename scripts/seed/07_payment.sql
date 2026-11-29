-- ==============================================================================
-- 07_payment.sql - Database: apnadda_payment
-- ==============================================================================
INSERT INTO payment_transactions (id, order_id, transaction_reference, amount, payment_method, status, simulated_mode, response_payload, created_at, updated_at)
VALUES
(1, 1, 'TXN-SIM-20261001-A1', 437.70, 'ONLINE_SIMULATED', 'COMPLETED', true, '{"gateway":"SIMULATED_MOCK","code":"SUCCESS","bankRef":"SBIN002910"}', NOW() - INTERVAL '2 hours', NOW()),
(2, 2, 'TXN-COD-20261002-B2', 314.95, 'CASH_ON_DELIVERY', 'COMPLETED', true, '{"paymentMode":"CASH_ON_DELIVERY","collectedByDeliveryAgent":true}', NOW() - INTERVAL '23 hours', NOW()),
(3, 3, 'TXN-SIM-20261003-C3', 584.80, 'ONLINE_SIMULATED', 'PENDING', true, '{"gateway":"SIMULATED_MOCK","code":"AWAITING_PAYMENT"}', NOW() - INTERVAL '15 minutes', NOW())
ON CONFLICT (transaction_reference) DO UPDATE SET
    status = EXCLUDED.status,
    amount = EXCLUDED.amount;

SELECT setval('payment_transactions_id_seq', (SELECT GREATEST(MAX(id), 10) FROM payment_transactions));

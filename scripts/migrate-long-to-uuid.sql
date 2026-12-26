-- ==============================================================================
-- Idempotent Migration: Convert BIGINT (Long) IDs & Foreign Keys to UUID
-- Across all 10 ApnaDda PostgreSQL databases using deterministic md5() UUIDs
-- so cross-service references remain 100% consistent.
-- ==============================================================================

-- 1. apnadda_auth
\connect apnadda_auth;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE users ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE users ALTER COLUMN id TYPE uuid USING md5('apnadda:user:' || id::text)::uuid;
        ALTER TABLE users ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
END $$;

-- 2. apnadda_user
\connect apnadda_user;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_profiles' AND column_name='user_id' AND data_type='bigint') THEN
        ALTER TABLE user_profiles ALTER COLUMN user_id TYPE uuid USING md5('apnadda:user:' || user_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_addresses' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE user_addresses ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE user_addresses ALTER COLUMN id TYPE uuid USING md5('apnadda:address:' || id::text)::uuid;
        ALTER TABLE user_addresses ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='user_addresses' AND column_name='user_id' AND data_type='bigint') THEN
        ALTER TABLE user_addresses ALTER COLUMN user_id TYPE uuid USING md5('apnadda:user:' || user_id::text)::uuid;
    END IF;
END $$;

-- 3. apnadda_seller
\connect apnadda_seller;
DO $$
DECLARE
    fk_name text;
BEGIN
    FOR fk_name IN
        SELECT conname FROM pg_constraint WHERE contype = 'f' AND conrelid = 'shop_serviceable_pin_codes'::regclass
    LOOP
        EXECUTE format('ALTER TABLE shop_serviceable_pin_codes DROP CONSTRAINT %I', fk_name);
    END LOOP;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='shops' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE shops ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE shops ALTER COLUMN id TYPE uuid USING md5('apnadda:shop:' || id::text)::uuid;
        ALTER TABLE shops ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='shops' AND column_name='seller_user_id' AND data_type='bigint') THEN
        ALTER TABLE shops ALTER COLUMN seller_user_id TYPE uuid USING md5('apnadda:user:' || seller_user_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='shop_serviceable_pin_codes' AND column_name='shop_id' AND data_type='bigint') THEN
        ALTER TABLE shop_serviceable_pin_codes ALTER COLUMN shop_id TYPE uuid USING md5('apnadda:shop:' || shop_id::text)::uuid;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND conrelid = 'shop_serviceable_pin_codes'::regclass) THEN
        ALTER TABLE shop_serviceable_pin_codes ADD CONSTRAINT fk_shop_serviceable_pin_codes_shop FOREIGN KEY (shop_id) REFERENCES shops(id);
    END IF;
END $$;

-- 4. apnadda_catalog
\connect apnadda_catalog;
DO $$
DECLARE
    fk_name text;
BEGIN
    FOR fk_name IN
        SELECT conname FROM pg_constraint WHERE contype = 'f' AND conrelid = 'product_variants'::regclass
    LOOP
        EXECUTE format('ALTER TABLE product_variants DROP CONSTRAINT %I', fk_name);
    END LOOP;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='categories' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE categories ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE categories ALTER COLUMN id TYPE uuid USING md5('apnadda:category:' || id::text)::uuid;
        ALTER TABLE categories ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='canonical_products' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE canonical_products ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE canonical_products ALTER COLUMN id TYPE uuid USING md5('apnadda:product:' || id::text)::uuid;
        ALTER TABLE canonical_products ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='product_variants' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE product_variants ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE product_variants ALTER COLUMN id TYPE uuid USING md5('apnadda:variant:' || id::text)::uuid;
        ALTER TABLE product_variants ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='product_variants' AND column_name='canonical_product_id' AND data_type='bigint') THEN
        ALTER TABLE product_variants ALTER COLUMN canonical_product_id TYPE uuid USING md5('apnadda:product:' || canonical_product_id::text)::uuid;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND conrelid = 'product_variants'::regclass) THEN
        ALTER TABLE product_variants ADD CONSTRAINT fk_product_variants_canonical_product FOREIGN KEY (canonical_product_id) REFERENCES canonical_products(id);
    END IF;
END $$;

-- 5. apnadda_inventory
\connect apnadda_inventory;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='seller_listings' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE seller_listings ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE seller_listings ALTER COLUMN id TYPE uuid USING md5('apnadda:listing:' || id::text)::uuid;
        ALTER TABLE seller_listings ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='seller_listings' AND column_name='shop_id' AND data_type='bigint') THEN
        ALTER TABLE seller_listings ALTER COLUMN shop_id TYPE uuid USING md5('apnadda:shop:' || shop_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='seller_listings' AND column_name='canonical_product_id' AND data_type='bigint') THEN
        ALTER TABLE seller_listings ALTER COLUMN canonical_product_id TYPE uuid USING md5('apnadda:product:' || canonical_product_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='seller_listings' AND column_name='variant_id' AND data_type='bigint') THEN
        ALTER TABLE seller_listings ALTER COLUMN variant_id TYPE uuid USING CASE WHEN variant_id IS NULL THEN NULL ELSE md5('apnadda:variant:' || variant_id::text)::uuid END;
    END IF;
END $$;

-- 6. apnadda_cart
\connect apnadda_cart;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='cart_items' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE cart_items ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE cart_items ALTER COLUMN id TYPE uuid USING md5('apnadda:cart_item:' || id::text)::uuid;
        ALTER TABLE cart_items ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='cart_items' AND column_name='user_id' AND data_type='bigint') THEN
        ALTER TABLE cart_items ALTER COLUMN user_id TYPE uuid USING md5('apnadda:user:' || user_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='cart_items' AND column_name='listing_id' AND data_type='bigint') THEN
        ALTER TABLE cart_items ALTER COLUMN listing_id TYPE uuid USING md5('apnadda:listing:' || listing_id::text)::uuid;
    END IF;
END $$;

-- 7. apnadda_order
\connect apnadda_order;
DO $$
DECLARE
    fk_name text;
BEGIN
    FOR fk_name IN
        SELECT conname FROM pg_constraint WHERE contype = 'f' AND conrelid = 'order_items'::regclass
    LOOP
        EXECUTE format('ALTER TABLE order_items DROP CONSTRAINT %I', fk_name);
    END LOOP;
    FOR fk_name IN
        SELECT conname FROM pg_constraint WHERE contype = 'f' AND conrelid = 'order_fulfillment_groups'::regclass
    LOOP
        EXECUTE format('ALTER TABLE order_fulfillment_groups DROP CONSTRAINT %I', fk_name);
    END LOOP;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='orders' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE orders ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE orders ALTER COLUMN id TYPE uuid USING md5('apnadda:order:' || id::text)::uuid;
        ALTER TABLE orders ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='orders' AND column_name='customer_user_id' AND data_type='bigint') THEN
        ALTER TABLE orders ALTER COLUMN customer_user_id TYPE uuid USING md5('apnadda:user:' || customer_user_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='orders' AND column_name='delivery_address_id' AND data_type='bigint') THEN
        ALTER TABLE orders ALTER COLUMN delivery_address_id TYPE uuid USING CASE WHEN delivery_address_id IS NULL THEN NULL ELSE md5('apnadda:address:' || delivery_address_id::text)::uuid END;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_fulfillment_groups' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE order_fulfillment_groups ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE order_fulfillment_groups ALTER COLUMN id TYPE uuid USING md5('apnadda:fulfillment_group:' || id::text)::uuid;
        ALTER TABLE order_fulfillment_groups ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_fulfillment_groups' AND column_name='order_id' AND data_type='bigint') THEN
        ALTER TABLE order_fulfillment_groups ALTER COLUMN order_id TYPE uuid USING md5('apnadda:order:' || order_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_fulfillment_groups' AND column_name='shop_id' AND data_type='bigint') THEN
        ALTER TABLE order_fulfillment_groups ALTER COLUMN shop_id TYPE uuid USING md5('apnadda:shop:' || shop_id::text)::uuid;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_items' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE order_items ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE order_items ALTER COLUMN id TYPE uuid USING md5('apnadda:order_item:' || id::text)::uuid;
        ALTER TABLE order_items ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_items' AND column_name='fulfillment_group_id' AND data_type='bigint') THEN
        ALTER TABLE order_items ALTER COLUMN fulfillment_group_id TYPE uuid USING md5('apnadda:fulfillment_group:' || fulfillment_group_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_items' AND column_name='listing_id' AND data_type='bigint') THEN
        ALTER TABLE order_items ALTER COLUMN listing_id TYPE uuid USING md5('apnadda:listing:' || listing_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_items' AND column_name='canonical_product_id' AND data_type='bigint') THEN
        ALTER TABLE order_items ALTER COLUMN canonical_product_id TYPE uuid USING md5('apnadda:product:' || canonical_product_id::text)::uuid;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='order_items' AND column_name='variant_id' AND data_type='bigint') THEN
        ALTER TABLE order_items ALTER COLUMN variant_id TYPE uuid USING CASE WHEN variant_id IS NULL THEN NULL ELSE md5('apnadda:variant:' || variant_id::text)::uuid END;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND conrelid = 'order_fulfillment_groups'::regclass) THEN
        ALTER TABLE order_fulfillment_groups ADD CONSTRAINT fk_fulfillment_groups_order FOREIGN KEY (order_id) REFERENCES orders(id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND conrelid = 'order_items'::regclass) THEN
        ALTER TABLE order_items ADD CONSTRAINT fk_order_items_fulfillment_group FOREIGN KEY (fulfillment_group_id) REFERENCES order_fulfillment_groups(id);
    END IF;
END $$;

-- 8. apnadda_payment
\connect apnadda_payment;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='payment_transactions' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE payment_transactions ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE payment_transactions ALTER COLUMN id TYPE uuid USING md5('apnadda:payment:' || id::text)::uuid;
        ALTER TABLE payment_transactions ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='payment_transactions' AND column_name='order_id' AND data_type='bigint') THEN
        ALTER TABLE payment_transactions ALTER COLUMN order_id TYPE uuid USING md5('apnadda:order:' || order_id::text)::uuid;
    END IF;
END $$;

-- 9. apnadda_notification
\connect apnadda_notification;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='notifications' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE notifications ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE notifications ALTER COLUMN id TYPE uuid USING md5('apnadda:notification:' || id::text)::uuid;
        ALTER TABLE notifications ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='notifications' AND column_name='user_id' AND data_type='bigint') THEN
        ALTER TABLE notifications ALTER COLUMN user_id TYPE uuid USING md5('apnadda:user:' || user_id::text)::uuid;
    END IF;
END $$;

-- 10. apnadda_admin
\connect apnadda_admin;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='admin_audit_logs' AND column_name='id' AND data_type='bigint') THEN
        ALTER TABLE admin_audit_logs ALTER COLUMN id DROP IDENTITY IF EXISTS;
        ALTER TABLE admin_audit_logs ALTER COLUMN id TYPE uuid USING md5('apnadda:audit_log:' || id::text)::uuid;
        ALTER TABLE admin_audit_logs ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='admin_audit_logs' AND column_name='admin_user_id' AND data_type='bigint') THEN
        ALTER TABLE admin_audit_logs ALTER COLUMN admin_user_id TYPE uuid USING md5('apnadda:user:' || admin_user_id::text)::uuid;
    END IF;
    UPDATE admin_audit_logs
    SET target_id = md5('apnadda:shop:' || target_id)::uuid::text
    WHERE target_entity = 'Shop' AND target_id ~ '^[0-9]+$';
END $$;

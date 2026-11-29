import { execFileSync } from 'child_process';

function psql(db, sql) {
  return execFileSync(
    'C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe',
    ['-U', 'postgres', '-h', 'localhost', '-p', '5432', '-d', db, '-c', sql],
    { env: { ...process.env, PGPASSWORD: '1234' } }
  ).toString();
}

console.log('--- Adding Patna demo sellers and shops ---');

// 1. Auth Service: create sellers
const seller1Exists = psql('apnadda_auth', "SELECT COUNT(*) FROM users WHERE email = 'seller_patna1@apnadda.local';");
if (seller1Exists.includes('0')) {
  psql('apnadda_auth', `
    INSERT INTO users (email, password, full_name, phone, role, active, created_at, updated_at)
    VALUES 
    ('seller_patna1@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Sunil Kumar Sinha', '9835011001', 'SELLER', true, NOW(), NOW()),
    ('seller_patna2@apnadda.local', '$2a$10$7EzZl9sFv8UaLq9jN1iH8uXFqO3g1iH1v2k3l4m5n6o7p8q9r0s1t', 'Praveen Yadav', '9835022002', 'SELLER', true, NOW(), NOW());
  `);
}

const user1IdRaw = psql('apnadda_auth', "SELECT id FROM users WHERE email = 'seller_patna1@apnadda.local';");
const user2IdRaw = psql('apnadda_auth', "SELECT id FROM users WHERE email = 'seller_patna2@apnadda.local';");
const user1Id = Number(user1IdRaw.trim().split('\n')[2]);
const user2Id = Number(user2IdRaw.trim().split('\n')[2]);

console.log(`Patna seller IDs in auth: ${user1Id}, ${user2Id}`);

// 2. Seller Service: create shops
const shop1Exists = psql('apnadda_seller', "SELECT COUNT(*) FROM shops WHERE shop_name LIKE '%Patna Central%';");
let shop7Id, shop8Id;

if (shop1Exists.includes('0')) {
  psql('apnadda_seller', `
    INSERT INTO shops (seller_user_id, shop_name, description, shop_category, contact_phone, contact_email, address_line, locality, city, state, postal_code, latitude, longitude, delivery_radius_km, min_order_amount, base_delivery_fee, free_delivery_threshold, delivery_available, pickup_available, opening_time, closing_time, open_today, status, created_at, updated_at)
    VALUES
    (${user1Id}, '[Demo] Patna Central Daily Mart', '[Development Demonstration Store] Serving Fraser Road, Dak Bungalow, and Patna Junction with fresh groceries, dairy, and household essentials.', 'Grocery', '9835011001', 'patnamart@apnadda.local', '12, Fraser Road, Near Patna Junction', 'Fraser Road', 'Patna', 'Bihar', '800001', 25.6093, 85.1376, 12.0, 100.0, 30.0, 499.0, true, true, '08:00', '22:00', true, 'ACTIVE', NOW(), NOW()),
    (${user2Id}, '[Demo] Magadh Kirana & Provisions', '[Development Demonstration Store] Kankarbagh neighborhood store with unpolished grains, pure mustard oil, spices, and cleaning supplies.', 'Kirana', '9835022002', 'magadhkirana@apnadda.local', '45, Kankarbagh Main Road, Near Old Bypass', 'Kankarbagh', 'Patna', 'Bihar', '800020', 25.5941, 85.1580, 10.0, 120.0, 25.0, 399.0, true, true, '07:30', '21:30', true, 'ACTIVE', NOW(), NOW());
  `);
}

const shop7Raw = psql('apnadda_seller', "SELECT id FROM shops WHERE shop_name LIKE '%Patna Central%';");
const shop8Raw = psql('apnadda_seller', "SELECT id FROM shops WHERE shop_name LIKE '%Magadh Kirana%';");
shop7Id = Number(shop7Raw.trim().split('\n')[2]);
shop8Id = Number(shop8Raw.trim().split('\n')[2]);
console.log(`Patna shop IDs: ${shop7Id}, ${shop8Id}`);

// Add serviceable postal codes
psql('apnadda_seller', `
  DELETE FROM shop_serviceable_pin_codes WHERE shop_id IN (${shop7Id}, ${shop8Id});
  INSERT INTO shop_serviceable_pin_codes (shop_id, postal_code) VALUES
  (${shop7Id}, '800001'),
  (${shop7Id}, '800004'),
  (${shop7Id}, '800020'),
  (${shop8Id}, '800020'),
  (${shop8Id}, '800001');

  -- Also make Shop 4 (Verma Super Mart) deliver to 800001 as regional test
  DELETE FROM shop_serviceable_pin_codes WHERE shop_id = 4 AND postal_code = '800001';
  INSERT INTO shop_serviceable_pin_codes (shop_id, postal_code) VALUES (4, '800001');
`);
console.log('Serviceable PIN codes configured for Patna shops.');

// 3. Inventory Service: seed listings for all 36 canonical products
console.log('--- Step 3: Seeding listings for Patna shops ---');
const canonRaw = psql('apnadda_catalog', 'SELECT id, mrp FROM (VALUES (1,315.0),(2,510.0),(3,245.0),(4,40.0),(5,68.0),(6,495.0),(7,475.0),(8,185.0),(9,160.0),(10,115.0),(11,145.0),(12,160.0),(13,180.0),(14,620.0),(15,635.0),(16,275.0),(17,72.0),(18,84.0),(19,92.0),(20,45.0),(21,135.0),(22,96.0),(23,80.0),(24,130.0),(25,320.0),(26,360.0),(27,120.0),(28,28.0),(29,390.0),(30,510.0),(31,175.0),(32,215.0),(33,225.0),(34,210.0),(35,195.0),(36,375.0)) AS t(id, mrp);');

const mrpMap = {
  1: 315.0, 2: 510.0, 3: 245.0, 4: 40.0, 5: 68.0, 6: 495.0, 7: 475.0, 8: 185.0, 9: 160.0, 10: 115.0,
  11: 145.0, 12: 160.0, 13: 180.0, 14: 620.0, 15: 635.0, 16: 275.0, 17: 72.0, 18: 84.0, 19: 92.0, 20: 45.0,
  21: 135.0, 22: 96.0, 23: 80.0, 24: 130.0, 25: 320.0, 26: 360.0, 27: 120.0, 28: 28.0, 29: 390.0, 30: 510.0,
  31: 175.0, 32: 215.0, 33: 225.0, 34: 210.0, 35: 195.0, 36: 375.0
};

for (const shopId of [shop7Id, shop8Id]) {
  const discountRate = shopId === shop7Id ? 0.08 : 0.06;
  for (let prodId = 1; prodId <= 36; prodId++) {
    const mrp = mrpMap[prodId] || 100.0;
    const sellingPrice = Math.round((mrp * (1.0 - discountRate)) * 100) / 100;
    const stockQuantity = 35 + ((prodId * 7) % 30);

    psql('apnadda_inventory', `
      INSERT INTO seller_listings (shop_id, canonical_product_id, mrp, selling_price, stock_quantity, reserved_quantity, min_order_quantity, max_order_quantity, status, created_at, updated_at)
      VALUES (${shopId}, ${prodId}, ${mrp}, ${sellingPrice}, ${stockQuantity}, 0, 1, 15, 'ACTIVE', NOW(), NOW())
      ON CONFLICT (shop_id, canonical_product_id) DO UPDATE SET
        selling_price = EXCLUDED.selling_price,
        stock_quantity = EXCLUDED.stock_quantity;
    `);
  }
  console.log(`Created 36 listings for Patna shop ${shopId}.`);
}

const finalCount = psql('apnadda_inventory', 'SELECT shop_id, count(*) FROM seller_listings GROUP BY shop_id ORDER BY shop_id;');
console.log('Final seller listings per shop:');
console.log(finalCount);

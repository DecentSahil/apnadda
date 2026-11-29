import { execFileSync } from 'child_process';

function psql(db, sql) {
  return execFileSync(
    'C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe',
    ['-U', 'postgres', '-h', 'localhost', '-p', '5432', '-d', db, '-c', sql],
    { env: { ...process.env, PGPASSWORD: '1234' } }
  ).toString();
}

console.log('--- Step 1: Mapping duplicate canonical product IDs ---');

// Build mapping of dup_id -> canonical_id (1..36)
const mappingRaw = psql('apnadda_catalog', `
  SELECT d.id as dup_id, c.id as canonical_id 
  FROM canonical_products d 
  JOIN canonical_products c 
    ON (d.name = c.name OR (d.name LIKE 'Haldiram%' AND c.name LIKE 'Haldiram%'))
   AND c.id <= 36 
  WHERE d.id > 36;
`);

const lines = mappingRaw.trim().split('\n').slice(2, -1);
const idMap = new Map();
for (const line of lines) {
  const parts = line.split('|').map(s => s.trim());
  if (parts.length === 2 && parts[0] && parts[1]) {
    idMap.set(Number(parts[0]), Number(parts[1]));
  }
}
console.log(`Found ${idMap.size} duplicate product mappings.`);

// Update seller_listings in apnadda_inventory safely:
// For each listing with a duplicate canonical_product_id:
// If a listing for (shop_id, target_canonical_id) already exists, delete the duplicate listing!
// Otherwise, update canonical_product_id to the target_canonical_id!
console.log('--- Step 2: Remapping and deduplicating seller_listings ---');
for (const [dupId, canonId] of idMap.entries()) {
  // Delete duplicates where target already exists
  psql('apnadda_inventory', `
    DELETE FROM seller_listings dup
    WHERE dup.canonical_product_id = ${dupId}
      AND EXISTS (
        SELECT 1 FROM seller_listings target 
        WHERE target.shop_id = dup.shop_id 
          AND target.canonical_product_id = ${canonId}
      );
  `);

  // For remaining, update to canonId
  psql('apnadda_inventory', `
    UPDATE seller_listings 
    SET canonical_product_id = ${canonId} 
    WHERE canonical_product_id = ${dupId};
  `);
}

// Check coverage in seller_listings
const listingCount = psql('apnadda_inventory', 'SELECT shop_id, count(*), min(canonical_product_id), max(canonical_product_id) FROM seller_listings GROUP BY shop_id ORDER BY shop_id;');
console.log('Seller listings per shop:');
console.log(listingCount);

// Step 3: Update order_items canonical_product_id
console.log('--- Step 3: Updating order_items canonical_product_id ---');
for (const [dupId, canonId] of idMap.entries()) {
  psql('apnadda_order', `
    UPDATE order_items 
    SET canonical_product_id = ${canonId} 
    WHERE canonical_product_id = ${dupId};
  `);
}
console.log('Order items canonical product IDs updated.');

// Step 4: Delete duplicate canonical_products in apnadda_catalog
console.log('--- Step 4: Deleting duplicate canonical products (id > 36) ---');
psql('apnadda_catalog', 'DELETE FROM canonical_products WHERE id > 36;');
psql('apnadda_catalog', "SELECT setval('canonical_products_id_seq', (SELECT MAX(id) FROM canonical_products));");

const prodCount = psql('apnadda_catalog', 'SELECT COUNT(*), COUNT(DISTINCT name), COUNT(DISTINCT barcode) FROM canonical_products;');
console.log('Canonical products count after cleanup:');
console.log(prodCount);

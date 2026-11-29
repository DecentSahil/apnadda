/**
 * ApnaDDA Security and Data Consistency Audit Test Suite
 */

const GATEWAY_URL = 'http://localhost:8080/api/v1';

async function testSuite() {
  console.log('========================================================');
  console.log('🧪 Running ApnaDDA Security & Data Verification Tests');
  console.log('========================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, testName, details = '') {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  ✅ [PASS] ${testName}`);
    } else {
      console.error(`  ❌ [FAIL] ${testName} - ${details}`);
    }
  }

  // -----------------------------------------------------------
  // Test 1: Address Endpoint Protection (Unauthenticated)
  // -----------------------------------------------------------
  console.log('1. Testing Unauthenticated Access to Customer Address...');
  try {
    const res = await fetch(`${GATEWAY_URL}/users/addresses/10`, {
      headers: { 'Content-Type': 'application/json' }
    });
    assert(
      res.status === 401 || res.status === 403,
      'Unauthenticated address request rejected',
      `Expected 401 or 403, got ${res.status}`
    );
  } catch (e) {
    assert(false, 'Unauthenticated address request rejected', e.message);
  }

  // -----------------------------------------------------------
  // Test 2: Authenticate Customers
  // -----------------------------------------------------------
  console.log('\n2. Authenticating Demo Customers...');
  let cust1Token = null;
  let cust2Token = null;
  let cust1AddressId = null;

  try {
    const login1 = await fetch(`${GATEWAY_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer1@apnadda.local', password: 'Password@123' })
    });
    const data1 = await login1.json();
    cust1Token = data1.data?.token;
    assert(!!cust1Token, 'Customer 1 authentication successful');

    const addrs1 = await fetch(`${GATEWAY_URL}/users/addresses`, {
      headers: { 'Authorization': `Bearer ${cust1Token}` }
    });
    const addrData1 = await addrs1.json();
    if (addrData1.data && addrData1.data.length > 0) {
      cust1AddressId = addrData1.data[0].id;
    }
    assert(!!cust1AddressId, `Customer 1 retrieved own address (ID: ${cust1AddressId})`);

    const login2 = await fetch(`${GATEWAY_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer2@apnadda.local', password: 'Password@123' })
    });
    const data2 = await login2.json();
    cust2Token = data2.data?.token;
    assert(!!cust2Token, 'Customer 2 authentication successful');
  } catch (e) {
    assert(false, 'Customer authentication', e.message);
  }

  // -----------------------------------------------------------
  // Test 3: Cross-Tenant Address Access (Unauthorized)
  // -----------------------------------------------------------
  console.log('\n3. Testing Cross-Tenant Authorization (Customer 2 -> Customer 1 address)...');
  try {
    const res = await fetch(`${GATEWAY_URL}/users/addresses/${cust1AddressId}`, {
      headers: { 'Authorization': `Bearer ${cust2Token}` }
    });
    assert(
      res.status === 403,
      'Customer 2 accessing Customer 1 address returns 403 Forbidden',
      `Expected 403 Forbidden, got ${res.status}`
    );
  } catch (e) {
    assert(false, 'Cross-tenant access rejected', e.message);
  }

  // -----------------------------------------------------------
  // Test 4: Authorized Owner Address Access
  // -----------------------------------------------------------
  console.log('\n4. Testing Legitimate Owner Address Access (Customer 1 -> Customer 1 address)...');
  try {
    const res = await fetch(`${GATEWAY_URL}/users/addresses/${cust1AddressId}`, {
      headers: { 'Authorization': `Bearer ${cust1Token}` }
    });
    const body = await res.json();
    assert(
      res.status === 200 && body.data?.id === cust1AddressId,
      'Customer 1 accessing own address returns 200 OK with correct record',
      `Status: ${res.status}, body: ${JSON.stringify(body)}`
    );
  } catch (e) {
    assert(false, 'Owner access allowed', e.message);
  }

  // -----------------------------------------------------------
  // Test 5: Admin Authentication with Reserved Domain
  // -----------------------------------------------------------
  console.log('\n5. Testing Admin Authentication (admin@example.test)...');
  let adminToken = null;
  try {
    const res = await fetch(`${GATEWAY_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.test', password: 'Admin@123' })
    });
    const body = await res.json();
    adminToken = body.data?.token;
    assert(
      res.status === 200 && !!adminToken,
      'Admin logged in with admin@example.test',
      `Status: ${res.status}`
    );
  } catch (e) {
    assert(false, 'Admin authentication', e.message);
  }

  // -----------------------------------------------------------
  // Test 6: Old Admin Email Invalidation
  // -----------------------------------------------------------
  console.log('\n6. Testing Invalidation of Old Admin Email (admin@apnadda.com)...');
  try {
    const res = await fetch(`${GATEWAY_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@apnadda.com', password: 'Admin@123' })
    });
    assert(
      res.status === 401 || res.status === 400 || res.status === 404,
      'Old admin@apnadda.com account rejected on login',
      `Expected rejection, got status: ${res.status}`
    );
  } catch (e) {
    assert(false, 'Old admin email rejected', e.message);
  }

  // -----------------------------------------------------------
  // Test 7: Admin Privileged Address Access (Support / Audit)
  // -----------------------------------------------------------
  console.log('\n7. Testing Admin Access to User Address (Support/Operations)...');
  try {
    const res = await fetch(`${GATEWAY_URL}/users/addresses/${cust1AddressId}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    const body = await res.json();
    assert(
      res.status === 200 && body.data?.id === cust1AddressId,
      'Admin with ROLE_ADMIN permitted to view address',
      `Status: ${res.status}`
    );
  } catch (e) {
    assert(false, 'Admin address access', e.message);
  }

  // -----------------------------------------------------------
  // Test 8: Hyperlocal Discovery & Demo Shop Prefix Verification
  // -----------------------------------------------------------
  console.log('\n8. Testing Hyperlocal Discovery & [Demo] Shop Demarcation...');
  try {
    const res = await fetch(
      `${GATEWAY_URL}/discovery/nearby-shops?lat=28.6315&lng=77.2205&postalCode=110001&radiusKm=10.0`
    );
    const body = await res.json();
    const shops = body.data || [];
    assert(shops.length > 0, `Nearby shops found in CP area: ${shops.length}`);
    
    const allDemoTagged = shops.every(s => s.shopName.startsWith('[Demo]'));
    assert(allDemoTagged, 'All returned development shops carry [Demo] prefix in shopName');
  } catch (e) {
    assert(false, 'Nearby shops verification', e.message);
  }

  // -----------------------------------------------------------
  // Test 9: Catalog Categories & Canonical Products Integrity
  // -----------------------------------------------------------
  console.log('\n9. Testing Canonical Catalog Integrity...');
  try {
    const catRes = await fetch(`${GATEWAY_URL}/catalog/categories`);
    const catBody = await catRes.json();
    assert(catBody.data && catBody.data.length >= 8, `Categories found: ${catBody.data?.length || 0} (>= 8)`);

    const prod1Res = await fetch(`${GATEWAY_URL}/catalog/products/1`);
    const prod1Body = await prod1Res.json();
    assert(
      prod1Body.data?.barcode === '8901725121228',
      `Product 1 has verified EAN-13 barcode: ${prod1Body.data?.barcode}`
    );
  } catch (e) {
    assert(false, 'Catalog integrity', e.message);
  }

  // -----------------------------------------------------------
  // Summary
  // -----------------------------------------------------------
  console.log('\n========================================================');
  console.log(`🏁 Test Results: ${passedTests}/${totalTests} Passed (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('========================================================\n');

  if (passedTests < totalTests) {
    process.exit(1);
  }
}

testSuite().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});

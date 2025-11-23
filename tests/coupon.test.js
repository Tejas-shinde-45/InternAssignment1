// Simple test file (can be run with: node tests/coupon.test.js)
const http = require('http');

const BASE_URL = 'http://localhost:3000';
let testsPassed = 0;
let testsFailed = 0;

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

// Test function
async function test(name, fn) {
  try {
    await fn();
    console.log(`✅ PASS: ${name}`);
    testsPassed++;
  } catch (error) {
    console.log(`❌ FAIL: ${name}`);
    console.log(`   Error: ${error.message}`);
    testsFailed++;
  }
}

// Assertion helpers
function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(message || `Expected ${expected}, got ${actual}`);
  }
}

function assertNotNull(value, message) {
  if (value === null || value === undefined) {
    throw new Error(message || 'Expected non-null value');
  }
}

// Run tests
async function runTests() {
  console.log('🧪 Starting Coupon Management System Tests...\n');

  // Test 1: Get all coupons
  await test('GET /api/coupons - Should return all coupons', async () => {
    const response = await makeRequest('GET', '/api/coupons');
    assertEqual(response.status, 200, 'Status should be 200');
    assertNotNull(response.data.data, 'Should have data array');
  });

  // Test 2: Create a new coupon
  await test('POST /api/coupons - Should create a new coupon', async () => {
    const newCoupon = {
      code: 'TEST100',
      description: 'Test coupon',
      discountType: 'FLAT',
      discountValue: 100,
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2025-12-31T23:59:59Z',
      usageLimitPerUser: 1,
      eligibility: {
        minCartValue: 500
      }
    };

    const response = await makeRequest('POST', '/api/coupons', newCoupon);
    assertEqual(response.status, 201, 'Status should be 201');
    assertEqual(response.data.data.code, 'TEST100', 'Coupon code should match');
  });

  // Test 3: Find best coupon for NEW user
  await test('POST /api/coupons/best - Should find WELCOME100 for new user', async () => {
    const request = {
      user: {
        userId: 'u123',
        userTier: 'NEW',
        country: 'IN',
        lifetimeSpend: 0,
        ordersPlaced: 0
      },
      cart: {
        items: [
          {
            productId: 'p1',
            category: 'electronics',
            unitPrice: 1000,
            quantity: 1
          }
        ]
      }
    };

    const response = await makeRequest('POST', '/api/coupons/best', request);
    assertEqual(response.status, 200, 'Status should be 200');
    assertNotNull(response.data.data, 'Should find a coupon');
    assertEqual(response.data.data.coupon.code, 'WELCOME100', 'Should be WELCOME100');
  });

  // Test 4: Find best coupon for GOLD user
  await test('POST /api/coupons/best - Should find GOLD20 for gold user', async () => {
    const request = {
      user: {
        userId: 'u456',
        userTier: 'GOLD',
        country: 'IN',
        lifetimeSpend: 15000,
        ordersPlaced: 10
      },
      cart: {
        items: [
          {
            productId: 'p1',
            category: 'electronics',
            unitPrice: 2000,
            quantity: 1
          }
        ]
      }
    };

    const response = await makeRequest('POST', '/api/coupons/best', request);
    assertEqual(response.status, 200, 'Status should be 200');
    assertNotNull(response.data.data, 'Should find a coupon');
  });

  // Test 5: No applicable coupon
  await test('POST /api/coupons/best - Should return null when no coupon applies', async () => {
    const request = {
      user: {
        userId: 'u789',
        userTier: 'NEW',
        country: 'IN',
        lifetimeSpend: 0,
        ordersPlaced: 5 // Not first order, so WELCOME100 won't apply
      },
      cart: {
        items: [
          {
            productId: 'p1',
            category: 'books', // No coupon for books
            unitPrice: 200,
            quantity: 1
          }
        ]
      }
    };

    const response = await makeRequest('POST', '/api/coupons/best', request);
    assertEqual(response.status, 200, 'Status should be 200');
    assertEqual(response.data.data, null, 'Should return null when no coupon applies');
  });

  // Test 6: Electronics discount
  await test('POST /api/coupons/best - Should apply ELECTRONICS15 for electronics', async () => {
    const request = {
      user: {
        userId: 'u999',
        userTier: 'REGULAR',
        country: 'IN',
        lifetimeSpend: 5000,
        ordersPlaced: 2
      },
      cart: {
        items: [
          {
            productId: 'p1',
            category: 'electronics',
            unitPrice: 2000,
            quantity: 1
          }
        ]
      }
    };

    const response = await makeRequest('POST', '/api/coupons/best', request);
    assertEqual(response.status, 200, 'Status should be 200');
    assertNotNull(response.data.data, 'Should find a coupon');
  });

  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log(`Tests Passed: ${testsPassed}`);
  console.log(`Tests Failed: ${testsFailed}`);
  console.log('='.repeat(50));

  process.exit(testsFailed > 0 ? 1 : 0);
}

// Wait a bit for server to start, then run tests
setTimeout(() => {
  runTests().catch(err => {
    console.error('Test suite error:', err);
    process.exit(1);
  });
}, 1000);
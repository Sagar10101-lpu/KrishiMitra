/**
 * End-to-End API Integration Smoke Test for KrishiMitra
 * Tests MongoDB connectivity, Auth/JWT, Mandi Prices, Trends, Best Time to Sell,
 * Nearby Mandis, Saved Data CRUD, Admin Role Guards, and Python ML integration.
 */
const assert = require('assert');
const http = require('http');
const { app } = require('../server');
const { connectDatabase, disconnectDatabase } = require('../config/db');
const { seedDatabase } = require('./seedData');

function requestJson(baseUrl, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl + path);
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: data ? JSON.parse(data) : null });
          } catch (e) {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  let server;
  try {
    await connectDatabase();
    await seedDatabase({ force: true });

    server = app.listen(0);
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}/api`;

    // 1. Health check
    const health = await requestJson(baseUrl, 'GET', '/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.body.status, 'ok');
    console.log('[PASS] GET /api/health (ML available:', health.body.mlService?.available, ')');

    // 2. Register new farmer
    const uniqueEmail = `testfarmer_${Date.now()}@krishimitra.in`;
    const reg = await requestJson(baseUrl, 'POST', '/auth/register', {
      fullName: 'Test Farmer',
      email: uniqueEmail,
      mobileNumber: '9876501234',
      password: 'Password@123',
      state: 'Maharashtra',
      district: 'Nashik',
      village: 'Niphad',
    });
    assert.strictEqual(reg.status, 201);
    assert.ok(reg.body.token);
    const farmerToken = reg.body.token;
    console.log('[PASS] POST /api/auth/register');

    // 3. Login seeded farmer & admin
    const loginFarmer = await requestJson(baseUrl, 'POST', '/auth/login', {
      email: 'farmer@krishimitra.in',
      password: 'Farmer@123',
    });
    assert.strictEqual(loginFarmer.status, 200);

    const loginAdmin = await requestJson(baseUrl, 'POST', '/auth/login', {
      email: 'admin@krishimitra.in',
      password: 'Admin@123',
    });
    assert.strictEqual(loginAdmin.status, 200);
    const adminToken = loginAdmin.body.token;
    console.log('[PASS] POST /api/auth/login (Farmer & Admin)');

    // 4. Protected route guard
    const unauth = await requestJson(baseUrl, 'GET', '/users/dashboard-summary');
    assert.strictEqual(unauth.status, 401);
    const dash = await requestJson(baseUrl, 'GET', '/users/dashboard-summary', null, farmerToken);
    assert.strictEqual(dash.status, 200);
    console.log('[PASS] Protected /api/users/dashboard-summary');

    // 5. Mandi prices & filters
    const filters = await requestJson(baseUrl, 'GET', '/mandi/filters');
    assert.strictEqual(filters.status, 200);
    assert.ok(filters.body.states.length > 0);
    const prices = await requestJson(baseUrl, 'GET', '/mandi/prices?search=Wheat&sort=price_desc');
    assert.strictEqual(prices.status, 200);
    assert.ok(prices.body.records.length > 0);
    assert.ok(prices.body.dataSource);
    console.log('[PASS] GET /api/mandi/prices & /filters');

    // 6. Historical trends
    const trends = await requestJson(baseUrl, 'GET', '/prices/trends?commodity=Wheat&range=3m');
    assert.strictEqual(trends.status, 200);
    assert.ok(trends.body.series.length > 10);
    console.log('[PASS] GET /api/prices/trends');

    // 7. Nearby mandis
    const nearby = await requestJson(baseUrl, 'GET', '/nearby-mandis?state=Punjab&district=Ludhiana&pinCode=141401&crop=Wheat');
    assert.strictEqual(nearby.status, 200);
    assert.ok(nearby.body.mandis.length > 0);
    assert.ok(nearby.body.mandis[0].distanceKm !== null);
    console.log('[PASS] GET /api/nearby-mandis');

    // 8. Saved crops CRUD
    const saveCrop = await requestJson(
      baseUrl,
      'POST',
      '/saved/crops',
      { cropName: 'Soybean', suitabilityScore: 88, expectedSeason: 'Kharif' },
      farmerToken
    );
    assert.strictEqual(saveCrop.status, 201);
    const savedList = await requestJson(baseUrl, 'GET', '/saved/crops', null, farmerToken);
    assert.strictEqual(savedList.status, 200);
    assert.ok(savedList.body.savedCrops.some((c) => c.cropName === 'Soybean'));
    const delCrop = await requestJson(
      baseUrl,
      'DELETE',
      `/saved/crops/${saveCrop.body.savedCrop._id}`,
      null,
      farmerToken
    );
    assert.strictEqual(delCrop.status, 200);
    console.log('[PASS] Saved Crops CRUD');

    // 9. Admin authorization check
    const farmerAdminAttempt = await requestJson(baseUrl, 'GET', '/admin/stats', null, farmerToken);
    assert.strictEqual(farmerAdminAttempt.status, 403);
    const adminStats = await requestJson(baseUrl, 'GET', '/admin/stats', null, adminToken);
    assert.strictEqual(adminStats.status, 200);
    console.log('[PASS] Admin role authorization');

    // 10. ML Service dependent endpoints (if ML service is running)
    if (health.body.mlService?.available) {
      const rec = await requestJson(
        baseUrl,
        'POST',
        '/recommendations',
        {
          state: 'Punjab',
          district: 'Ludhiana',
          soilType: 'Alluvial',
          season: 'Rabi',
          landArea: 4,
          ph: 6.8,
          nitrogen: 95,
          phosphorus: 50,
          potassium: 40,
          rainfall: 65,
          temperature: 18,
        },
        farmerToken
      );
      assert.strictEqual(rec.status, 201);
      assert.strictEqual(rec.body.recommendation.recommendations.length, 5);
      console.log('[PASS] POST /api/recommendations (Top 5 ML crops)');

      const predOk = await requestJson(
        baseUrl,
        'POST',
        '/predictions',
        {
          cropName: 'Wheat',
          state: 'Punjab',
          district: 'Ludhiana',
          mandiName: 'Khanna Grain Market',
          currentPrice: 2500,
        },
        farmerToken
      );
      assert.strictEqual(predOk.status, 201);
      assert.strictEqual(predOk.body.prediction.status, 'available');
      assert.strictEqual(predOk.body.prediction.forecastSeries.length, 30);
      console.log('[PASS] POST /api/predictions (30-day RF forecast)');

      const predInsufficient = await requestJson(
        baseUrl,
        'POST',
        '/predictions',
        {
          cropName: 'Jute',
          state: 'West Bengal',
          district: 'Bardhaman',
          mandiName: 'Bardhaman Regulated Market',
          currentPrice: 5200,
        },
        farmerToken
      );
      assert.strictEqual(predInsufficient.status, 201);
      assert.strictEqual(predInsufficient.body.prediction.status, 'insufficient_data');
      console.log('[PASS] POST /api/predictions (Insufficient data guard)');

      const bestSell = await requestJson(baseUrl, 'GET', '/prices/best-time-to-sell?commodity=Wheat');
      assert.strictEqual(bestSell.status, 200);
      assert.ok(bestSell.body.recommendedWindow);
      console.log('[PASS] GET /api/prices/best-time-to-sell');
    } else {
      console.warn('[WARN] ML Service was not running during smoke test; ML integration checks skipped.');
    }

    console.log('\nALL API SMOKE TESTS PASSED SUCCESSFULLY!');
  } finally {
    if (server) await new Promise((r) => server.close(r));
    await disconnectDatabase();
  }
}

runTests().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});

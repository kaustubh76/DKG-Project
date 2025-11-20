/**
 * Week 2 Features Test Script
 * Tests reputation integration and event monitoring endpoints
 */

import axios from 'axios';

const API_BASE = 'http://localhost:3000/api/v1';
const TEST_ADDRESS = '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD';

interface TestResult {
  name: string;
  passed: boolean;
  details?: any;
  error?: string;
}

const results: TestResult[] = [];

function logTest(name: string, passed: boolean, details?: any, error?: string) {
  results.push({ name, passed, details, error });
  const icon = passed ? '✅' : '❌';
  console.log(`\n${icon} ${name}`);
  if (details) {
    console.log('   Details:', JSON.stringify(details, null, 2));
  }
  if (error) {
    console.log('   Error:', error);
  }
}

async function runTests() {
  console.log('🧪 Week 2 Features Integration Test\n');
  console.log('='.repeat(60));

  // ===== Reputation Integration Tests =====
  console.log('\n📊 REPUTATION INTEGRATION TESTS\n');

  // Test 1: Calculate Reputation
  try {
    const response = await axios.post(`${API_BASE}/reputation/calculate`, {
      address: TEST_ADDRESS,
      syncToChain: false,
      includeBreakdown: true,
    });

    const passed =
      response.data.success &&
      response.data.data.address === TEST_ADDRESS &&
      typeof response.data.data.baseScore === 'number' &&
      typeof response.data.data.effectiveScore === 'number' &&
      response.data.data.effectiveScore >= response.data.data.baseScore;

    logTest('Calculate Reputation', passed, {
      baseScore: response.data.data.baseScore,
      effectiveScore: response.data.data.effectiveScore,
      tier: response.data.data.stakingTierName,
      multiplier: response.data.data.multiplier,
      boost: response.data.data.boost,
    });
  } catch (error: any) {
    logTest('Calculate Reputation', false, null, error.message);
  }

  // Test 2: Batch Calculate Reputation
  try {
    const testAddresses = [
      TEST_ADDRESS,
      '0x0000000000000000000000000000000000000001',
      '0x0000000000000000000000000000000000000002',
    ];

    const response = await axios.post(`${API_BASE}/reputation/batch`, {
      addresses: testAddresses,
      syncToChain: false,
      parallel: true,
    });

    const passed =
      response.data.success &&
      response.data.data.count === testAddresses.length &&
      Array.isArray(response.data.data.results);

    logTest('Batch Calculate Reputation', passed, {
      count: response.data.data.count,
      firstResult: response.data.data.results[0]?.address,
    });
  } catch (error: any) {
    logTest('Batch Calculate Reputation', false, null, error.message);
  }

  // Test 3: Simulate Reputation
  try {
    const response = await axios.post(`${API_BASE}/reputation/simulate`, {
      baseScore: 750,
      stakingTier: 2, // Silver
    });

    const passed =
      response.data.success &&
      response.data.data.baseScore === 750 &&
      response.data.data.tier === 'Silver' &&
      response.data.data.effectiveScore > 750;

    logTest('Simulate Reputation', passed, {
      baseScore: response.data.data.baseScore,
      tier: response.data.data.tier,
      multiplier: response.data.data.multiplier,
      effectiveScore: response.data.data.effectiveScore,
      boost: response.data.data.boost,
    });
  } catch (error: any) {
    logTest('Simulate Reputation', false, null, error.message);
  }

  // Test 4: Check Needs Update
  try {
    const response = await axios.get(
      `${API_BASE}/reputation/${TEST_ADDRESS}/needs-update?maxAge=86400`
    );

    const passed =
      response.data.success &&
      response.data.data.address === TEST_ADDRESS &&
      typeof response.data.data.needsUpdate === 'boolean';

    logTest('Check Needs Update', passed, {
      address: response.data.data.address,
      needsUpdate: response.data.data.needsUpdate,
      maxAgeSeconds: response.data.data.maxAgeSeconds,
    });
  } catch (error: any) {
    logTest('Check Needs Update', false, null, error.message);
  }

  // Test 5: Get Reputation Stats
  try {
    const response = await axios.get(`${API_BASE}/reputation/stats`);

    const passed =
      response.data.success &&
      typeof response.data.data.averageBaseScore === 'number' &&
      typeof response.data.data.averageEffectiveScore === 'number';

    logTest('Get Reputation Stats', passed, {
      averageBaseScore: response.data.data.averageBaseScore,
      averageEffectiveScore: response.data.data.averageEffectiveScore,
      averageBoost: response.data.data.averageBoost,
    });
  } catch (error: any) {
    logTest('Get Reputation Stats', false, null, error.message);
  }

  // ===== Event Monitoring Tests =====
  console.log('\n🎧 EVENT MONITORING TESTS\n');

  // Test 6: Get Event Status
  try {
    const response = await axios.get(`${API_BASE}/events/status`);

    const passed =
      response.data.success &&
      typeof response.data.data.isListening === 'boolean' &&
      response.data.data.stats;

    logTest('Get Event Status', passed, {
      isListening: response.data.data.isListening,
      stats: response.data.data.stats,
    });
  } catch (error: any) {
    logTest('Get Event Status', false, null, error.message);
  }

  // Test 7: Start Event Listener
  try {
    const response = await axios.post(`${API_BASE}/events/start`);

    const passed = response.data.success && response.data.data.isListening === true;

    logTest('Start Event Listener', passed, {
      isListening: response.data.data.isListening,
      message: response.data.message,
    });
  } catch (error: any) {
    logTest('Start Event Listener', false, null, error.message);
  }

  // Test 8: Get Event Stats
  try {
    const response = await axios.get(`${API_BASE}/events/stats`);

    const passed =
      response.data.success &&
      typeof response.data.data.isListening === 'boolean' &&
      typeof response.data.data.handlersCount === 'number' &&
      Array.isArray(response.data.data.eventTypes);

    logTest('Get Event Stats', passed, {
      isListening: response.data.data.isListening,
      handlersCount: response.data.data.handlersCount,
      eventTypes: response.data.data.eventTypes,
      totalEventsProcessed: response.data.data.totalEventsProcessed,
    });
  } catch (error: any) {
    logTest('Get Event Stats', false, null, error.message);
  }

  // Test 9: Get Recent Events
  try {
    const response = await axios.get(`${API_BASE}/events/recent?limit=10`);

    const passed =
      response.data.success &&
      typeof response.data.data.count === 'number' &&
      Array.isArray(response.data.data.events);

    logTest('Get Recent Events', passed, {
      count: response.data.data.count,
      eventsRetrieved: response.data.data.events.length,
    });
  } catch (error: any) {
    logTest('Get Recent Events', false, null, error.message);
  }

  // Test 10: Get Registered Handlers
  try {
    const response = await axios.get(`${API_BASE}/events/handlers`);

    const passed = response.data.success && response.data.data.handlers;

    logTest('Get Registered Handlers', passed, {
      handlers: response.data.data.handlers,
    });
  } catch (error: any) {
    logTest('Get Registered Handlers', false, null, error.message);
  }

  // Test 11: Register Custom Handler
  try {
    const response = await axios.post(`${API_BASE}/events/handler`, {
      eventType: 'Staked',
      handlerName: 'test-handler',
    });

    const passed =
      response.data.success &&
      response.data.data.eventType === 'Staked' &&
      response.data.data.handlerName === 'test-handler';

    logTest('Register Custom Handler', passed, {
      eventType: response.data.data.eventType,
      handlerName: response.data.data.handlerName,
      message: response.data.message,
    });
  } catch (error: any) {
    logTest('Register Custom Handler', false, null, error.message);
  }

  // ===== Summary =====
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 TEST SUMMARY\n');

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  const passRate = ((passedCount / totalCount) * 100).toFixed(1);

  console.log(`Total Tests: ${totalCount}`);
  console.log(`Passed: ${passedCount} ✅`);
  console.log(`Failed: ${totalCount - passedCount} ❌`);
  console.log(`Pass Rate: ${passRate}%`);

  if (passedCount === totalCount) {
    console.log('\n🎉 All tests passed! Week 2 features are working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the errors above.');
  }

  console.log('\n' + '='.repeat(60));
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});

/**
 * DKG Integration Test Script
 * Tests Knowledge Asset creation, retrieval, and querying
 */

import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1';

// Test addresses
const TEST_ADDRESSES = [
  '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD', // High reputation
  '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',  // Medium
  '0x1234567890123456789012345678901234567890', // Sybil
  '0xabcdefabcdefabcdefabcdefabcdefabcdef',     // New user
  '0x0000000000000000000000000000000000000001', // Test
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function runTests() {
  console.log('🧪 DKG Integration Test Suite\n');
  console.log('='.repeat(60));

  let passedTests = 0;
  let failedTests = 0;
  const uals: string[] = [];

  // Test 1: Check DKG service status
  console.log('\n📊 Test 1: DKG Service Status');
  try {
    const response = await axios.get(`${API_URL}/dkg/stats`);
    console.log('✅ DKG service is running');
    console.log(`   Mode: ${response.data.stats.mode}`);
    console.log(`   Enabled: ${response.data.stats.enabled}`);
    console.log(`   Total Assets: ${response.data.stats.totalAssets}`);
    passedTests++;
  } catch (error) {
    console.log('❌ DKG service status check failed');
    failedTests++;
  }

  // Test 2: Publish single reputation
  console.log('\n📝 Test 2: Publish Single Reputation');
  try {
    const testAddress = TEST_ADDRESSES[0];
    console.log(`   Publishing: ${testAddress}`);

    const response = await axios.post(`${API_URL}/dkg/publish`, {
      address: testAddress,
    });

    if (response.data.success && response.data.ual) {
      console.log('✅ Reputation published successfully');
      console.log(`   UAL: ${response.data.ual}`);
      console.log(`   Score: ${response.data.reputation.effectiveScore}`);
      uals.push(response.data.ual);
      passedTests++;
    } else {
      throw new Error('Invalid response');
    }
  } catch (error: any) {
    console.log('❌ Failed to publish reputation');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    failedTests++;
  }

  await sleep(500);

  // Test 3: Query by address
  console.log('\n🔍 Test 3: Query Reputation by Address');
  try {
    const testAddress = TEST_ADDRESSES[0];
    const response = await axios.get(`${API_URL}/dkg/query/${testAddress}`);

    if (response.data.success) {
      console.log('✅ Query successful');
      console.log(`   Found ${response.data.count} asset(s)`);
      if (response.data.count > 0) {
        console.log(`   Latest UAL: ${response.data.results[0].UAL}`);
      }
      passedTests++;
    } else {
      throw new Error('Query failed');
    }
  } catch (error: any) {
    console.log('❌ Query failed');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    failedTests++;
  }

  await sleep(500);

  // Test 4: Get specific asset
  if (uals.length > 0) {
    console.log('\n📦 Test 4: Get Asset by UAL');
    try {
      const ual = uals[0];
      // URL encode the UAL
      const encodedUAL = encodeURIComponent(ual);
      const response = await axios.get(`${API_URL}/dkg/asset/${encodedUAL}`);

      if (response.data.success && response.data.asset) {
        console.log('✅ Asset retrieved successfully');
        console.log(`   UAL: ${response.data.asset.UAL}`);
        console.log(`   Created: ${response.data.asset.createdAt}`);
        passedTests++;
      } else {
        throw new Error('Invalid response');
      }
    } catch (error: any) {
      console.log('❌ Failed to retrieve asset');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
      failedTests++;
    }

    await sleep(500);
  }

  // Test 5: Bulk publish
  console.log('\n📚 Test 5: Bulk Publish Reputations');
  try {
    const bulkAddresses = TEST_ADDRESSES.slice(1, 4); // 3 addresses
    console.log(`   Publishing ${bulkAddresses.length} addresses...`);

    const response = await axios.post(`${API_URL}/dkg/bulk-publish`, {
      addresses: bulkAddresses,
    });

    if (response.data.success) {
      console.log('✅ Bulk publish completed');
      console.log(`   Published: ${response.data.published}`);
      console.log(`   Failed: ${response.data.failed}`);

      // Store UALs
      response.data.results.forEach((result: any) => {
        uals.push(result.ual);
      });

      passedTests++;
    } else {
      throw new Error('Bulk publish failed');
    }
  } catch (error: any) {
    console.log('❌ Bulk publish failed');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    failedTests++;
  }

  await sleep(500);

  // Test 6: List all assets
  console.log('\n📋 Test 6: List All Assets');
  try {
    const response = await axios.get(`${API_URL}/dkg/assets`);

    if (response.data.success) {
      console.log('✅ Assets listed successfully');
      console.log(`   Total assets: ${response.data.count}`);
      passedTests++;
    } else {
      throw new Error('Failed to list assets');
    }
  } catch (error: any) {
    console.log('❌ Failed to list assets');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    failedTests++;
  }

  await sleep(500);

  // Test 7: SPARQL Query (if mock mode)
  console.log('\n🔎 Test 7: SPARQL Query Simulation');
  try {
    // In mock mode, we simulate SPARQL by querying by address
    const testAddress = TEST_ADDRESSES[1];
    const response = await axios.get(`${API_URL}/dkg/query/${testAddress}`);

    if (response.data.success) {
      console.log('✅ SPARQL-style query successful');
      console.log(`   Results: ${response.data.count}`);
      passedTests++;
    } else {
      throw new Error('Query failed');
    }
  } catch (error: any) {
    console.log('❌ SPARQL query failed');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    failedTests++;
  }

  // Test 8: Update asset (if we have UALs)
  if (uals.length > 0) {
    console.log('\n✏️  Test 8: Update Knowledge Asset');
    try {
      const ual = uals[0];
      const encodedUAL = encodeURIComponent(ual);

      const response = await axios.post(`${API_URL}/dkg/update/${encodedUAL}`, {
        effectiveScore: 750,
        sybilProbability: 3,
      });

      if (response.data.success) {
        console.log('✅ Asset updated successfully');
        console.log(`   Updated UAL: ${response.data.ual}`);
        passedTests++;
      } else {
        throw new Error('Update failed');
      }
    } catch (error: any) {
      console.log('❌ Asset update failed');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
      failedTests++;
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Test Summary:');
  console.log(`   ✅ Passed: ${passedTests}`);
  console.log(`   ❌ Failed: ${failedTests}`);
  console.log(`   📈 Success Rate: ${((passedTests / (passedTests + failedTests)) * 100).toFixed(1)}%`);

  if (uals.length > 0) {
    console.log('\n🎯 Generated Knowledge Assets:');
    uals.forEach((ual, index) => {
      console.log(`   ${index + 1}. ${ual}`);
    });
  }

  console.log('\n' + '='.repeat(60));

  if (failedTests === 0) {
    console.log('\n🎉 All tests passed! DKG integration is working perfectly.\n');
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.\n');
  }

  return { passedTests, failedTests, uals };
}

// Run tests
console.log('Starting DKG integration tests...');
console.log('Make sure the backend is running on http://localhost:3000\n');

runTests()
  .then(({ passedTests, failedTests, uals }) => {
    process.exit(failedTests > 0 ? 1 : 0);
  })
  .catch(error => {
    console.error('\n💥 Test suite crashed:', error.message);
    process.exit(1);
  });

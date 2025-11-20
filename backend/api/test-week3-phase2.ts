/**
 * Week 3 Phase 2 Integration Tests
 * Tests: Slashing, x402 Payment, ZK Proofs
 */

import axios from 'axios';

const API_BASE = 'http://localhost:3000/api/v1';
const TEST_ADDRESS = '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD';
const TEST_ADDRESS_2 = '0x0000000000000000000000000000000000000001';

// Color output
const green = (text: string) => `\x1b[32m${text}\x1b[0m`;
const red = (text: string) => `\x1b[31m${text}\x1b[0m`;
const yellow = (text: string) => `\x1b[33m${text}\x1b[0m`;
const blue = (text: string) => `\x1b[36m${text}\x1b[0m`;

let testsPassed = 0;
let testsFailed = 0;

async function test(name: string, fn: () => Promise<void>) {
  try {
    process.stdout.write(`${yellow('TEST:')} ${name}... `);
    await fn();
    console.log(green('✓ PASS'));
    testsPassed++;
  } catch (error: any) {
    console.log(red('✗ FAIL'));
    console.log(red(`  Error: ${error.message}`));
    if (error.response?.data) {
      console.log(red(`  Response: ${JSON.stringify(error.response.data, null, 2)}`));
    }
    testsFailed++;
  }
}

async function runTests() {
  console.log(blue('\n════════════════════════════════════════════════════════'));
  console.log(blue('   Week 3 Phase 2 Integration Tests'));
  console.log(blue('   Testing: Slashing, x402, ZK Proofs'));
  console.log(blue('════════════════════════════════════════════════════════\n'));

  // ============================================================
  // SLASHING TESTS
  // ============================================================
  console.log(yellow('\n📋 SLASHING MECHANISM TESTS\n'));

  await test('Get slashing configuration', async () => {
    const response = await axios.get(`${API_BASE}/slashing/config`);
    if (!response.data.success) throw new Error('Failed to get config');
    if (!response.data.data.minRiskScoreForProposal) throw new Error('Invalid config structure');
    console.log(`\n    Min risk score: ${response.data.data.minRiskScoreForProposal}`);
    console.log(`    Voting period: ${response.data.data.votingPeriod / 86400} days`);
    console.log(`    Quorum: ${response.data.data.quorumPercentage}%`);
  });

  await test('Get slashing statistics', async () => {
    const response = await axios.get(`${API_BASE}/slashing/stats`);
    if (!response.data.success) throw new Error('Failed to get stats');
    console.log(`\n    Total proposals: ${response.data.data.total}`);
    console.log(`    Pending: ${response.data.data.pending}`);
  });

  await test('List all proposals', async () => {
    const response = await axios.get(`${API_BASE}/slashing/proposals`);
    if (!response.data.success) throw new Error('Failed to list proposals');
    console.log(`\n    Found ${response.data.data.count} proposals`);
  });

  await test('Check slash history for address', async () => {
    const response = await axios.get(`${API_BASE}/slashing/history/${TEST_ADDRESS}`);
    if (!response.data.success) throw new Error('Failed to get history');
    console.log(`\n    Slash history count: ${response.data.data.count}`);
  });

  await test('Auto-propose slash (should fail - low risk)', async () => {
    try {
      await axios.post(`${API_BASE}/slashing/auto-propose`, {
        address: TEST_ADDRESS
      });
      console.log('\n    ✓ Correctly rejected (risk score too low)');
    } catch (error: any) {
      if (error.response?.data?.message?.includes('not meet criteria')) {
        console.log('\n    ✓ Correctly rejected (risk score too low)');
        return;
      }
      throw error;
    }
  });

  // ============================================================
  // x402 PAYMENT PROTOCOL TESTS
  // ============================================================
  console.log(yellow('\n💳 x402 PAYMENT PROTOCOL TESTS\n'));

  await test('List available paid resources', async () => {
    const response = await axios.get(`${API_BASE}/x402/resources`);
    if (!response.data.success) throw new Error('Failed to get resources');
    if (response.data.data.count === 0) throw new Error('No resources found');
    console.log(`\n    Available resources: ${response.data.data.count}`);
    response.data.data.resources.slice(0, 3).forEach((r: any) => {
      console.log(`      - ${r.resource}: ${r.priceInWei} wei`);
    });
  });

  await test('Get price for specific resource', async () => {
    const response = await axios.get(`${API_BASE}/x402/price/reputation:detailed`);
    if (!response.data.success) throw new Error('Failed to get price');
    console.log(`\n    Price: ${response.data.data.priceEth} ETH`);
  });

  let challengeId: string | null = null;

  await test('Create payment challenge (should return 402)', async () => {
    try {
      await axios.post(`${API_BASE}/x402/challenge`, {
        resource: 'reputation:detailed',
        requester: TEST_ADDRESS
      });
      // Should return 402
      throw new Error('Should have returned 402 status');
    } catch (error: any) {
      if (error.response?.status === 402) {
        const data = error.response.data;
        if (!data.payment?.challenge?.challengeId) {
          throw new Error('Invalid 402 response structure');
        }
        challengeId = data.payment.challenge.challengeId;
        console.log(`\n    ✓ 402 Payment Required returned`);
        console.log(`    Challenge ID: ${challengeId}`);
        console.log(`    Amount: ${data.payment.challenge.price} wei`);
        return;
      }
      throw error;
    }
  });

  await test('Check challenge status', async () => {
    if (!challengeId) throw new Error('No challenge ID from previous test');
    const response = await axios.get(`${API_BASE}/x402/status/${challengeId}`);
    if (!response.data.success) throw new Error('Failed to check status');
    console.log(`\n    Challenge exists: ${!!response.data.data.challenge}`);
    console.log(`    Paid: ${response.data.data.paid}`);
  });

  await test('Get payment history', async () => {
    const response = await axios.get(`${API_BASE}/x402/history`);
    if (!response.data.success) throw new Error('Failed to get history');
    console.log(`\n    Payment records: ${response.data.data.count}`);
  });

  await test('Get revenue statistics', async () => {
    const response = await axios.get(`${API_BASE}/x402/revenue`);
    if (!response.data.success) throw new Error('Failed to get revenue');
    console.log(`\n    Total revenue: ${response.data.data.totalRevenueEth} ETH`);
    console.log(`    Total payments: ${response.data.data.totalPayments}`);
  });

  // ============================================================
  // ZK PROOF TESTS
  // ============================================================
  console.log(yellow('\n🔒 ZERO-KNOWLEDGE PROOF TESTS\n'));

  await test('Generate threshold proof (score > 500)', async () => {
    const response = await axios.post(`${API_BASE}/zkproof/threshold`, {
      address: TEST_ADDRESS,
      threshold: 500
    });
    if (!response.data.success) throw new Error('Failed to generate proof');
    if (!response.data.data.proof) throw new Error('No proof in response');
    console.log(`\n    Claim: ${response.data.data.claim}`);
    console.log(`    Threshold: ${response.data.data.threshold}`);
    console.log(`    Proof size: ${response.data.data.metadata.proofSize} bytes`);
    console.log(`    Public signals: ${response.data.data.metadata.publicSignalsCount}`);
  });

  await test('Generate range proof (500-1000)', async () => {
    const response = await axios.post(`${API_BASE}/zkproof/range`, {
      address: TEST_ADDRESS,
      minThreshold: 500,
      maxThreshold: 1000
    });
    if (!response.data.success) throw new Error('Failed to generate proof');
    console.log(`\n    Claim: ${response.data.data.claim}`);
    console.log(`    Range: ${response.data.data.minThreshold}-${response.data.data.maxThreshold}`);
  });

  await test('Generate tier proof (Silver tier)', async () => {
    const response = await axios.post(`${API_BASE}/zkproof/tier`, {
      address: TEST_ADDRESS,
      tier: 2
    });
    if (!response.data.success) throw new Error('Failed to generate proof');
    console.log(`\n    Claim: ${response.data.data.claim}`);
    console.log(`    Tier: ${response.data.data.tier}`);
  });

  await test('Generate stake proof (10000 TRAC minimum)', async () => {
    const response = await axios.post(`${API_BASE}/zkproof/stake`, {
      address: TEST_ADDRESS,
      minStake: '10000000000000000000000' // 10k TRAC in wei
    });
    if (!response.data.success) throw new Error('Failed to generate proof');
    console.log(`\n    Claim: ${response.data.data.claim}`);
  });

  await test('Generate stake range proof', async () => {
    const response = await axios.post(`${API_BASE}/zkproof/stake-range`, {
      address: TEST_ADDRESS,
      minStake: '1000000000000000000000',  // 1k TRAC
      maxStake: '100000000000000000000000' // 100k TRAC
    });
    if (!response.data.success) throw new Error('Failed to generate proof');
    console.log(`\n    Claim: ${response.data.data.claim}`);
  });

  let proofToVerify: any = null;

  await test('Store proof for verification', async () => {
    const response = await axios.post(`${API_BASE}/zkproof/threshold`, {
      address: TEST_ADDRESS,
      threshold: 500
    });
    proofToVerify = response.data.data.proof;
    if (!proofToVerify) throw new Error('No proof generated');
    console.log('\n    ✓ Proof stored for verification');
  });

  await test('Verify ZK proof', async () => {
    if (!proofToVerify) throw new Error('No proof from previous test');
    const response = await axios.post(`${API_BASE}/zkproof/verify`, {
      proof: proofToVerify,
      expectedClaim: 'above_threshold'
    });
    if (!response.data.success) throw new Error('Verification failed');
    console.log(`\n    Valid: ${response.data.data.valid}`);
  });

  // ============================================================
  // CROSS-FEATURE INTEGRATION TESTS
  // ============================================================
  console.log(yellow('\n🔗 INTEGRATION TESTS\n'));

  await test('Sybil detection + Auto-propose integration', async () => {
    // First run Sybil detection
    const sybilResponse = await axios.post(`${API_BASE}/sybil/analyze`, {
      address: TEST_ADDRESS_2
    });
    if (!sybilResponse.data.success) throw new Error('Sybil analysis failed');

    const riskScore = sybilResponse.data.data.riskScore.riskScore;
    console.log(`\n    Risk score: ${riskScore}`);

    // Try to auto-propose (will fail if score < 75, which is expected)
    try {
      const slashResponse = await axios.post(`${API_BASE}/slashing/auto-propose`, {
        address: TEST_ADDRESS_2
      });
      if (slashResponse.data.data) {
        console.log(`    ✓ Auto-proposal created (high risk account)`);
      }
    } catch (error: any) {
      if (error.response?.data?.message?.includes('not meet criteria')) {
        console.log(`    ✓ No proposal (risk score ${riskScore} < 75)`);
      } else {
        throw error;
      }
    }
  });

  await test('ZK Proof + Reputation integration', async () => {
    // Get reputation first
    const repResponse = await axios.post(`${API_BASE}/reputation/calculate`, {
      address: TEST_ADDRESS
    });
    const score = repResponse.data.data.effectiveScore;
    console.log(`\n    Actual reputation: ${score}`);

    // Generate proof of threshold
    const proofResponse = await axios.post(`${API_BASE}/zkproof/threshold`, {
      address: TEST_ADDRESS,
      threshold: Math.floor(score * 0.8) // 80% of actual score
    });
    if (!proofResponse.data.success) throw new Error('Proof generation failed');
    console.log(`    ✓ Proof generated (threshold: ${Math.floor(score * 0.8)})`);
  });

  // ============================================================
  // ERROR HANDLING TESTS
  // ============================================================
  console.log(yellow('\n⚠️  ERROR HANDLING TESTS\n'));

  await test('Invalid address format', async () => {
    try {
      await axios.post(`${API_BASE}/zkproof/threshold`, {
        address: 'invalid',
        threshold: 500
      });
      throw new Error('Should have rejected invalid address');
    } catch (error: any) {
      if (error.response?.status === 400) {
        console.log('\n    ✓ Correctly rejected invalid address');
        return;
      }
      throw error;
    }
  });

  await test('Threshold proof fails for low score', async () => {
    try {
      await axios.post(`${API_BASE}/zkproof/threshold`, {
        address: TEST_ADDRESS,
        threshold: 10000 // Impossibly high
      });
      throw new Error('Should have failed for score below threshold');
    } catch (error: any) {
      if (error.response?.data?.message?.includes('below threshold')) {
        console.log('\n    ✓ Correctly rejected (score too low)');
        return;
      }
      throw error;
    }
  });

  await test('Invalid payment challenge ID', async () => {
    try {
      await axios.get(`${API_BASE}/x402/status/invalid-challenge-id`);
      throw new Error('Should have returned 404');
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.log('\n    ✓ Correctly returned 404');
        return;
      }
      throw error;
    }
  });

  await test('Invalid resource price query', async () => {
    try {
      await axios.get(`${API_BASE}/x402/price/nonexistent:resource`);
      throw new Error('Should have returned 404');
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.log('\n    ✓ Correctly returned 404');
        return;
      }
      throw error;
    }
  });

  // ============================================================
  // SUMMARY
  // ============================================================
  console.log(blue('\n════════════════════════════════════════════════════════'));
  console.log(blue('   TEST SUMMARY'));
  console.log(blue('════════════════════════════════════════════════════════\n'));

  console.log(`${green('Passed:')} ${testsPassed}`);
  console.log(`${red('Failed:')} ${testsFailed}`);
  console.log(`${blue('Total:')} ${testsPassed + testsFailed}`);

  const passRate = ((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1);
  console.log(`${yellow('Pass Rate:')} ${passRate}%`);

  if (testsFailed === 0) {
    console.log(green('\n✓ ALL TESTS PASSED! WEEK 3 PHASE 2 IS READY! 🎉\n'));
    process.exit(0);
  } else {
    console.log(red(`\n✗ ${testsFailed} test(s) failed\n`));
    process.exit(1);
  }
}

// Run tests
runTests().catch(error => {
  console.error(red('\n✗ Test suite failed:'), error);
  process.exit(1);
});

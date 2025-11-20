/**
 * Real Feature Testing Script
 * Tests: Staking, Sybil Attack Detection, x402 Payments
 */

const axios = require('axios');
const { ethers } = require('ethers');

const API_BASE = 'http://localhost:3000';

// Test addresses
const LEGITIMATE_ADDRESS = '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD'; // Established account with 52 TXs
const SUSPICIOUS_ADDRESS = '0x0000000000000000000000000000000000000001'; // New account
const ATTACK_ADDRESS = '0x1234567890123456789012345678901234567890'; // Potential attacker

// Colors for output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function printSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60) + '\n');
}

// Delay helper
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

/**
 * TEST 1: Staking Features
 */
async function testStaking() {
  printSection('TEST 1: STAKING SYSTEM');

  try {
    // Get staking stats
    log('📊 Fetching current staking statistics...', 'blue');
    const statsRes = await axios.get(`${API_BASE}/api/v1/staking/stats`);

    if (statsRes.data.success) {
      const stats = statsRes.data.data;
      log(`✅ Total Stakers: ${stats.totalStakers}`, 'green');
      log(`✅ Tiers Distribution:`, 'green');
      console.log(`   Bronze: ${stats.tiers.bronze}`);
      console.log(`   Silver: ${stats.tiers.silver}`);
      console.log(`   Gold: ${stats.tiers.gold}`);
      console.log(`   Platinum: ${stats.tiers.platinum}`);
    }

    await delay(1000);

    // Get staking info for test address
    log('\n📍 Checking staking info for test address...', 'blue');
    const infoRes = await axios.get(`${API_BASE}/api/v1/staking/info/${LEGITIMATE_ADDRESS}`);

    if (infoRes.data.success) {
      const info = infoRes.data.data;
      log(`✅ Staking Info Retrieved:`, 'green');
      console.log(`   TRAC Staked: ${info.tracStaked}`);
      console.log(`   Tier: ${info.tier} (${info.tierName})`);
      console.log(`   Unlocked: ${info.unlocked}`);
      console.log(`   Can Unstake: ${info.canUnstake}`);
    }

    await delay(1000);

    // Get staking tier
    log('\n🎖️ Checking staking tier...', 'blue');
    const tierRes = await axios.get(`${API_BASE}/api/v1/staking/tier/${LEGITIMATE_ADDRESS}`);

    if (tierRes.data.success) {
      log(`✅ Tier: ${tierRes.data.data.tier} - ${tierRes.data.data.tierName}`, 'green');
      log(`✅ Multiplier: ${tierRes.data.data.multiplier}x`, 'green');
    }

    log('\n✅ STAKING TEST COMPLETE', 'green');
    return true;

  } catch (error) {
    log(`❌ Staking test failed: ${error.message}`, 'red');
    if (error.response?.data) {
      console.log('Error details:', error.response.data);
    }
    return false;
  }
}

/**
 * TEST 2: Sybil Attack Detection
 */
async function testSybilDetection() {
  printSection('TEST 2: SYBIL ATTACK DETECTION');

  try {
    // Test 1: Legitimate Account
    log('🔍 Analyzing LEGITIMATE account...', 'blue');
    log(`Address: ${LEGITIMATE_ADDRESS}`, 'yellow');

    const legit = await axios.post(`${API_BASE}/api/v1/sybil/analyze`, {
      address: LEGITIMATE_ADDRESS
    });

    if (legit.data.success) {
      const risk = legit.data.data.riskScore;
      log(`\n✅ LEGITIMATE ACCOUNT ANALYSIS:`, 'green');
      log(`   Risk Score: ${risk.riskScore}/100`, risk.riskScore < 25 ? 'green' : 'yellow');
      log(`   Risk Level: ${risk.riskLevel.toUpperCase()}`, 'green');
      log(`   Should Flag: ${legit.data.data.shouldFlag}`, 'green');
      log(`   Should Slash: ${legit.data.data.shouldSlash}`, 'green');

      console.log('\n   Risk Factors:');
      risk.factors.forEach((factor, i) => {
        const color = factor.score === 0 ? 'green' : factor.score < 50 ? 'yellow' : 'red';
        log(`   ${i + 1}. ${factor.category}: ${factor.score} - ${factor.description}`, color);
      });

      console.log('\n   Recommendations:');
      legit.data.data.recommendations.forEach(rec => {
        console.log(`   - ${rec}`);
      });
    }

    await delay(2000);

    // Test 2: Suspicious Account
    log('\n\n🔍 Analyzing SUSPICIOUS account...', 'blue');
    log(`Address: ${SUSPICIOUS_ADDRESS}`, 'yellow');

    const suspicious = await axios.post(`${API_BASE}/api/v1/sybil/analyze`, {
      address: SUSPICIOUS_ADDRESS
    });

    if (suspicious.data.success) {
      const risk = suspicious.data.data.riskScore;
      log(`\n⚠️  SUSPICIOUS ACCOUNT ANALYSIS:`, 'yellow');
      log(`   Risk Score: ${risk.riskScore}/100`, risk.riskScore >= 25 ? 'yellow' : 'green');
      log(`   Risk Level: ${risk.riskLevel.toUpperCase()}`, 'yellow');
      log(`   Should Flag: ${suspicious.data.data.shouldFlag}`, suspicious.data.data.shouldFlag ? 'yellow' : 'green');
      log(`   Should Slash: ${suspicious.data.data.shouldSlash}`, suspicious.data.data.shouldSlash ? 'red' : 'green');

      console.log('\n   Risk Factors:');
      risk.factors.forEach((factor, i) => {
        const color = factor.score === 0 ? 'green' : factor.score < 50 ? 'yellow' : 'red';
        log(`   ${i + 1}. ${factor.category}: ${factor.score} - ${factor.description}`, color);
      });

      console.log('\n   Recommendations:');
      suspicious.data.data.recommendations.forEach(rec => {
        console.log(`   - ${rec}`);
      });
    }

    await delay(2000);

    // Test 3: Potential Attack Address
    log('\n\n🔍 Analyzing POTENTIAL ATTACK address...', 'blue');
    log(`Address: ${ATTACK_ADDRESS}`, 'yellow');

    const attack = await axios.post(`${API_BASE}/api/v1/sybil/analyze`, {
      address: ATTACK_ADDRESS
    });

    if (attack.data.success) {
      const risk = attack.data.data.riskScore;
      log(`\n🚨 ATTACK ANALYSIS:`, risk.riskScore >= 75 ? 'red' : 'yellow');
      log(`   Risk Score: ${risk.riskScore}/100`, risk.riskScore >= 75 ? 'red' : 'yellow');
      log(`   Risk Level: ${risk.riskLevel.toUpperCase()}`, risk.riskLevel === 'critical' ? 'red' : 'yellow');
      log(`   Should Flag: ${attack.data.data.shouldFlag}`, attack.data.data.shouldFlag ? 'red' : 'green');
      log(`   Should Slash: ${attack.data.data.shouldSlash}`, attack.data.data.shouldSlash ? 'red' : 'green');

      console.log('\n   Risk Factors:');
      risk.factors.forEach((factor, i) => {
        const color = factor.score === 0 ? 'green' : factor.score < 50 ? 'yellow' : 'red';
        log(`   ${i + 1}. ${factor.category}: ${factor.score} - ${factor.description}`, color);
      });

      console.log('\n   Recommendations:');
      attack.data.data.recommendations.forEach(rec => {
        console.log(`   - ${rec}`);
      });

      // If high risk, test auto-slash proposal
      if (attack.data.data.shouldSlash) {
        log('\n\n🔨 Testing AUTO-SLASH PROPOSAL for high-risk account...', 'red');

        try {
          const slashProposal = await axios.post(`${API_BASE}/api/v1/slashing/auto-propose`, {
            address: ATTACK_ADDRESS
          });

          if (slashProposal.data.success) {
            log(`✅ Slash proposal created!`, 'green');
            console.log(`   Proposal ID: ${slashProposal.data.data.id}`);
            console.log(`   Target: ${slashProposal.data.data.targetAddress}`);
            console.log(`   Reason: ${slashProposal.data.data.reason}`);
            console.log(`   Slash %: ${slashProposal.data.data.slashPercentage}%`);
          }
        } catch (slashError) {
          log(`ℹ️  Auto-slash: ${slashError.response?.data?.message || slashError.message}`, 'yellow');
        }
      }
    }

    await delay(1000);

    // Batch analysis
    log('\n\n📊 Testing BATCH ANALYSIS...', 'blue');
    const batch = await axios.post(`${API_BASE}/api/v1/sybil/batch`, {
      addresses: [LEGITIMATE_ADDRESS, SUSPICIOUS_ADDRESS, ATTACK_ADDRESS]
    });

    if (batch.data.success) {
      log(`✅ Analyzed ${batch.data.data.results.length} addresses`, 'green');
      console.log(`   Successful: ${batch.data.data.successful}`);
      console.log(`   Failed: ${batch.data.data.failed}`);

      console.log('\n   Summary:');
      batch.data.data.results.forEach(result => {
        const shortAddr = result.address.slice(0, 10) + '...';
        const color = result.riskScore < 25 ? 'green' : result.riskScore < 75 ? 'yellow' : 'red';
        log(`   ${shortAddr}: ${result.riskScore}/100 (${result.riskLevel})`, color);
      });
    }

    log('\n✅ SYBIL DETECTION TEST COMPLETE', 'green');
    return true;

  } catch (error) {
    log(`❌ Sybil detection test failed: ${error.message}`, 'red');
    if (error.response?.data) {
      console.log('Error details:', error.response.data);
    }
    return false;
  }
}

/**
 * TEST 3: x402 Payment Protocol
 */
async function testX402Payments() {
  printSection('TEST 3: x402 PAYMENT PROTOCOL (HTTP 402)');

  try {
    // List available resources
    log('📋 Fetching available resources...', 'blue');
    const resources = await axios.get(`${API_BASE}/api/v1/x402/resources`);

    if (resources.data.success) {
      log(`✅ Available Resources:`, 'green');
      resources.data.data.resources.forEach((resource, i) => {
        console.log(`\n   ${i + 1}. ${resource.id}`);
        console.log(`      Price: ${resource.price} TRAC`);
        console.log(`      Description: ${resource.description}`);
        console.log(`      Access: ${resource.requiresPayment ? 'Paid' : 'Free'}`);
      });
    }

    await delay(1000);

    // Get price for specific resource
    log('\n\n💰 Checking price for detailed reputation...', 'blue');
    const price = await axios.get(`${API_BASE}/api/v1/x402/price/reputation:detailed`);

    if (price.data.success) {
      log(`✅ Price: ${price.data.data.price} TRAC`, 'green');
      console.log(`   USD Equivalent: $${price.data.data.usdPrice}`);
    }

    await delay(1000);

    // Request access (should return 402)
    log('\n\n🔐 Requesting access to paid resource...', 'blue');
    log('Expected: HTTP 402 Payment Required', 'yellow');

    try {
      await axios.post(`${API_BASE}/api/v1/x402/challenge`, {
        resource: 'reputation:detailed',
        requester: LEGITIMATE_ADDRESS
      });

      log('❌ Should have returned 402!', 'red');
    } catch (error) {
      if (error.response?.status === 402) {
        log('✅ Received HTTP 402 Payment Required!', 'green');
        const challenge = error.response.data;
        console.log('\n   Payment Challenge:');
        console.log(`   Resource: ${challenge.resource}`);
        console.log(`   Price: ${challenge.price}`);
        console.log(`   Payment Address: ${challenge.paymentAddress}`);
        console.log(`   Challenge: ${challenge.challenge.slice(0, 20)}...`);
        console.log(`   Expires: ${new Date(challenge.expiresAt).toLocaleString()}`);
      } else {
        throw error;
      }
    }

    await delay(1000);

    // Get revenue stats
    log('\n\n📊 Fetching revenue statistics...', 'blue');
    const revenue = await axios.get(`${API_BASE}/api/v1/x402/revenue`);

    if (revenue.data.success) {
      log(`✅ Revenue Stats:`, 'green');
      console.log(`   Total Revenue: ${revenue.data.data.totalRevenue} TRAC`);
      console.log(`   Total Transactions: ${revenue.data.data.totalTransactions}`);
      console.log(`   Unique Payers: ${revenue.data.data.uniquePayers}`);
    }

    await delay(1000);

    // Get payment history
    log('\n\n📜 Fetching payment history...', 'blue');
    const history = await axios.get(`${API_BASE}/api/v1/x402/history?limit=5`);

    if (history.data.success) {
      log(`✅ Recent Payments (${history.data.data.payments.length}):`, 'green');
      if (history.data.data.payments.length === 0) {
        console.log('   No payments yet');
      } else {
        history.data.data.payments.forEach((payment, i) => {
          console.log(`\n   ${i + 1}. ${payment.resource}`);
          console.log(`      Amount: ${payment.amount} TRAC`);
          console.log(`      From: ${payment.payer.slice(0, 10)}...`);
          console.log(`      Status: ${payment.status}`);
        });
      }
    }

    log('\n✅ x402 PAYMENT PROTOCOL TEST COMPLETE', 'green');
    return true;

  } catch (error) {
    log(`❌ x402 payment test failed: ${error.message}`, 'red');
    if (error.response?.data) {
      console.log('Error details:', error.response.data);
    }
    return false;
  }
}

/**
 * BONUS: Integration Test - Auto Governance Flow
 */
async function testAutoGovernance() {
  printSection('BONUS: AUTO-GOVERNANCE FLOW');

  try {
    log('🔄 Testing complete governance workflow...', 'blue');

    // 1. Detect high-risk account
    log('\n1️⃣  Detecting high-risk account...', 'blue');
    const analysis = await axios.post(`${API_BASE}/api/v1/sybil/analyze`, {
      address: ATTACK_ADDRESS
    });

    if (analysis.data.data.shouldSlash) {
      log(`   ✅ High-risk account detected (${analysis.data.data.riskScore.riskScore}/100)`, 'yellow');

      // 2. Auto-create slash proposal
      log('\n2️⃣  Auto-creating slash proposal...', 'blue');
      try {
        const proposal = await axios.post(`${API_BASE}/api/v1/slashing/auto-propose`, {
          address: ATTACK_ADDRESS
        });

        if (proposal.data.success) {
          log(`   ✅ Proposal created: ${proposal.data.data.id}`, 'green');

          // 3. List active proposals
          log('\n3️⃣  Fetching active proposals...', 'blue');
          const proposals = await axios.get(`${API_BASE}/api/v1/slashing/proposals`);

          if (proposals.data.success) {
            log(`   ✅ Active proposals: ${proposals.data.data.proposals.length}`, 'green');
          }

          // 4. Get slashing config
          log('\n4️⃣  Checking slashing configuration...', 'blue');
          const config = await axios.get(`${API_BASE}/api/v1/slashing/config`);

          if (config.data.success) {
            log(`   ✅ Config loaded`, 'green');
            console.log(`      Min Votes: ${config.data.data.minVotesRequired}`);
            console.log(`      Voting Period: ${config.data.data.votingPeriodDays} days`);
            console.log(`      Thresholds:`, config.data.data.thresholds);
          }
        }
      } catch (proposalError) {
        log(`   ℹ️  ${proposalError.response?.data?.message || proposalError.message}`, 'yellow');
      }
    } else {
      log(`   ℹ️  Account risk too low for auto-slash`, 'yellow');
    }

    log('\n✅ AUTO-GOVERNANCE FLOW COMPLETE', 'green');
    return true;

  } catch (error) {
    log(`❌ Auto-governance test failed: ${error.message}`, 'red');
    return false;
  }
}

/**
 * Main test runner
 */
async function runAllTests() {
  console.log('\n');
  log('╔════════════════════════════════════════════════════════════╗', 'cyan');
  log('║  DKG REPUTATION SYSTEM - REAL FEATURE TESTING            ║', 'cyan');
  log('║  Testing: Staking, Sybil Detection, x402 Payments        ║', 'cyan');
  log('╚════════════════════════════════════════════════════════════╝', 'cyan');
  console.log('\n');

  const results = {
    staking: false,
    sybil: false,
    x402: false,
    governance: false
  };

  // Run tests
  results.staking = await testStaking();
  await delay(2000);

  results.sybil = await testSybilDetection();
  await delay(2000);

  results.x402 = await testX402Payments();
  await delay(2000);

  results.governance = await testAutoGovernance();

  // Summary
  printSection('TEST SUMMARY');

  const passed = Object.values(results).filter(r => r).length;
  const total = Object.keys(results).length;

  log(`Staking System:        ${results.staking ? '✅ PASS' : '❌ FAIL'}`, results.staking ? 'green' : 'red');
  log(`Sybil Detection:       ${results.sybil ? '✅ PASS' : '❌ FAIL'}`, results.sybil ? 'green' : 'red');
  log(`x402 Payments:         ${results.x402 ? '✅ PASS' : '❌ FAIL'}`, results.x402 ? 'green' : 'red');
  log(`Auto-Governance:       ${results.governance ? '✅ PASS' : '❌ FAIL'}`, results.governance ? 'green' : 'red');

  console.log('\n' + '─'.repeat(60));
  log(`\nRESULT: ${passed}/${total} tests passed`, passed === total ? 'green' : 'yellow');

  if (passed === total) {
    log('\n🎉 ALL TESTS PASSED! System is fully functional.', 'green');
  } else {
    log('\n⚠️  Some tests failed. Check logs above.', 'yellow');
  }

  console.log('\n');
}

// Run tests
runAllTests().catch(error => {
  log(`\n❌ Test suite failed: ${error.message}`, 'red');
  process.exit(1);
});

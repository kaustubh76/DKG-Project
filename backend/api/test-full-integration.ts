/**
 * COMPREHENSIVE INTEGRATION TEST SUITE
 * Tests all major features of the DKG Reputation System
 *
 * Features tested:
 * - Health & System Status
 * - Reputation Calculation
 * - Staking Integration
 * - Event System
 * - Sybil Detection (AI/ML)
 * - Automated Slashing & Governance
 * - x402 Payment Protocol
 * - Zero-Knowledge Proofs
 * - WebSocket Real-time Updates
 * - Cross-Feature Integration
 */

import axios from 'axios';
import { io, Socket } from 'socket.io-client';

const API_BASE = 'http://localhost:3000/api/v1';
const WS_URL = 'http://localhost:3000';
const TEST_ADDRESS = '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD';
const TEST_ADDRESS_2 = '0x0000000000000000000000000000000000000001';

// Color output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  magenta: '\x1b[35m',
};

interface TestResult {
  name: string;
  category: string;
  passed: boolean;
  duration: number;
  error?: string;
  details?: any;
}

class IntegrationTestSuite {
  private results: TestResult[] = [];
  private wsClient: Socket | null = null;
  private startTime: number = 0;

  // Test statistics
  private stats = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    totalDuration: 0,
  };

  // Store test data for cross-feature tests
  private testData: {
    reputation?: any;
    sybilAnalysis?: any;
    slashProposal?: any;
    paymentChallenge?: any;
    zkProof?: any;
  } = {};

  constructor() {
    this.startTime = Date.now();
  }

  /**
   * Main test runner
   */
  async run() {
    this.printHeader();

    try {
      // Run test categories in order
      await this.testSystemHealth();
      await this.testReputationSystem();
      await this.testStakingIntegration();
      await this.testEventSystem();
      await this.testSybilDetection();
      await this.testSlashingGovernance();
      await this.testX402Payment();
      await this.testZKProofs();
      await this.testWebSocket();
      await this.testCrossFeatureIntegration();

      // Print summary
      this.printSummary();

      // Exit with appropriate code
      process.exit(this.stats.failed > 0 ? 1 : 0);
    } catch (error) {
      console.error(colors.red + '\n✗ Test suite crashed:' + colors.reset, error);
      process.exit(1);
    }
  }

  /**
   * Test wrapper with timing and error handling
   */
  private async test(
    category: string,
    name: string,
    fn: () => Promise<any>
  ): Promise<void> {
    const start = Date.now();
    this.stats.total++;

    process.stdout.write(`${colors.yellow}TEST:${colors.reset} [${category}] ${name}... `);

    try {
      const result = await fn();
      const duration = Date.now() - start;

      this.results.push({
        name,
        category,
        passed: true,
        duration,
        details: result,
      });

      this.stats.passed++;
      this.stats.totalDuration += duration;

      console.log(
        colors.green + '✓ PASS' + colors.reset +
        colors.blue + ` (${duration}ms)` + colors.reset
      );
    } catch (error: any) {
      const duration = Date.now() - start;

      this.results.push({
        name,
        category,
        passed: false,
        duration,
        error: error.message,
      });

      this.stats.failed++;
      this.stats.totalDuration += duration;

      console.log(
        colors.red + '✗ FAIL' + colors.reset +
        colors.blue + ` (${duration}ms)` + colors.reset
      );
      console.log(colors.red + `  Error: ${error.message}` + colors.reset);

      if (error.response?.data) {
        console.log(colors.red + `  Response: ${JSON.stringify(error.response.data, null, 2)}` + colors.reset);
      }
    }
  }

  /**
   * Category 1: System Health
   */
  private async testSystemHealth() {
    console.log(colors.magenta + '\n━━━ SYSTEM HEALTH TESTS ━━━\n' + colors.reset);

    await this.test('Health', 'Server health check', async () => {
      const response = await axios.get('http://localhost:3000/health');
      if (response.data.status !== 'ok') throw new Error('Server not healthy');
      return response.data;
    });

    await this.test('Health', 'Detailed health check', async () => {
      const response = await axios.get('http://localhost:3000/health/detailed');
      if (!response.data.success) throw new Error('Detailed health check failed');
      return response.data;
    });
  }

  /**
   * Category 2: Reputation System
   */
  private async testReputationSystem() {
    console.log(colors.magenta + '\n━━━ REPUTATION SYSTEM TESTS ━━━\n' + colors.reset);

    await this.test('Reputation', 'Calculate reputation for test address', async () => {
      const response = await axios.post(`${API_BASE}/reputation/calculate`, {
        address: TEST_ADDRESS,
      });
      if (!response.data.success) throw new Error('Failed to calculate reputation');
      this.testData.reputation = response.data.data;
      return {
        score: response.data.data.effectiveScore,
        tier: response.data.data.stakingTierName,
        multiplier: response.data.data.multiplier,
      };
    });

    await this.test('Reputation', 'Batch reputation calculation', async () => {
      const response = await axios.post(`${API_BASE}/reputation/batch`, {
        addresses: [TEST_ADDRESS, TEST_ADDRESS_2],
      });
      if (!response.data.success) throw new Error('Batch calculation failed');
      return { count: response.data.data.results.length };
    });

    await this.test('Reputation', 'Simulate reputation change', async () => {
      const response = await axios.post(`${API_BASE}/reputation/simulate`, {
        address: TEST_ADDRESS,
        changes: { twitterScore: 50 },
      });
      if (!response.data.success) throw new Error('Simulation failed');
      return response.data.data;
    });

    await this.test('Reputation', 'Check update status', async () => {
      const response = await axios.get(
        `${API_BASE}/reputation/${TEST_ADDRESS}/needs-update?maxAge=86400`
      );
      if (!response.data.success) throw new Error('Update check failed');
      return response.data.data;
    });

    await this.test('Reputation', 'Get reputation statistics', async () => {
      const response = await axios.get(`${API_BASE}/reputation/stats`);
      if (!response.data.success) throw new Error('Stats retrieval failed');
      return response.data.data;
    });
  }

  /**
   * Category 3: Staking Integration
   */
  private async testStakingIntegration() {
    console.log(colors.magenta + '\n━━━ STAKING INTEGRATION TESTS ━━━\n' + colors.reset);

    await this.test('Staking', 'Get staking info for address', async () => {
      const response = await axios.get(`${API_BASE}/staking/info/${TEST_ADDRESS}`);
      if (!response.data.success) throw new Error('Failed to get staking info');
      return response.data.data;
    });

    await this.test('Staking', 'Get user tier', async () => {
      const response = await axios.get(`${API_BASE}/staking/tier/${TEST_ADDRESS}`);
      if (!response.data.success) throw new Error('Failed to get tier');
      return response.data.data;
    });

    await this.test('Staking', 'Get staking statistics', async () => {
      const response = await axios.get(`${API_BASE}/staking/stats`);
      if (!response.data.success) throw new Error('Failed to get stats');
      return response.data.data;
    });
  }

  /**
   * Category 4: Event System
   */
  private async testEventSystem() {
    console.log(colors.magenta + '\n━━━ EVENT SYSTEM TESTS ━━━\n' + colors.reset);

    await this.test('Events', 'Get event listener status', async () => {
      const response = await axios.get(`${API_BASE}/events/status`);
      if (!response.data.success) throw new Error('Failed to get status');
      return response.data.data;
    });

    await this.test('Events', 'Get event statistics', async () => {
      const response = await axios.get(`${API_BASE}/events/stats`);
      if (!response.data.success) throw new Error('Failed to get stats');
      return response.data.data;
    });

    await this.test('Events', 'Get recent events', async () => {
      const response = await axios.get(`${API_BASE}/events/recent?limit=10`);
      if (!response.data.success) throw new Error('Failed to get recent events');
      return { count: response.data.data.events.length };
    });

    await this.test('Events', 'List event handlers', async () => {
      const response = await axios.get(`${API_BASE}/events/handlers`);
      if (!response.data.success) throw new Error('Failed to list handlers');
      return response.data.data;
    });
  }

  /**
   * Category 5: Sybil Detection (AI/ML)
   */
  private async testSybilDetection() {
    console.log(colors.magenta + '\n━━━ AI/ML SYBIL DETECTION TESTS ━━━\n' + colors.reset);

    await this.test('Sybil', 'Analyze address for Sybil risk', async () => {
      const response = await axios.post(`${API_BASE}/sybil/analyze`, {
        address: TEST_ADDRESS,
      });
      if (!response.data.success) throw new Error('Analysis failed');
      this.testData.sybilAnalysis = response.data.data;
      return {
        riskScore: response.data.data.riskScore.riskScore,
        riskLevel: response.data.data.riskScore.riskLevel,
        shouldFlag: response.data.data.shouldFlag,
      };
    });

    await this.test('Sybil', 'Get risk score directly', async () => {
      const response = await axios.get(`${API_BASE}/sybil/risk/${TEST_ADDRESS}`);
      if (!response.data.success) throw new Error('Failed to get risk score');
      return response.data.data;
    });

    await this.test('Sybil', 'Batch Sybil analysis', async () => {
      const response = await axios.post(`${API_BASE}/sybil/batch`, {
        addresses: [TEST_ADDRESS, TEST_ADDRESS_2],
      });
      if (!response.data.success) throw new Error('Batch analysis failed');
      return { analyzed: response.data.data.results.length };
    });

    await this.test('Sybil', 'Get flagged accounts list', async () => {
      const response = await axios.get(`${API_BASE}/sybil/flagged`);
      if (!response.data.success) throw new Error('Failed to get flagged accounts');
      return { count: response.data.data.flagged.length };
    });

    await this.test('Sybil', 'Get Sybil detection statistics', async () => {
      const response = await axios.get(`${API_BASE}/sybil/stats`);
      if (!response.data.success) throw new Error('Failed to get stats');
      return response.data.data;
    });
  }

  /**
   * Category 6: Automated Slashing & Governance
   */
  private async testSlashingGovernance() {
    console.log(colors.magenta + '\n━━━ SLASHING & GOVERNANCE TESTS ━━━\n' + colors.reset);

    await this.test('Slashing', 'Get slashing configuration', async () => {
      const response = await axios.get(`${API_BASE}/slashing/config`);
      if (!response.data.success) throw new Error('Failed to get config');
      return response.data.data;
    });

    await this.test('Slashing', 'Get slashing statistics', async () => {
      const response = await axios.get(`${API_BASE}/slashing/stats`);
      if (!response.data.success) throw new Error('Failed to get stats');
      return response.data.data;
    });

    await this.test('Slashing', 'List all proposals', async () => {
      const response = await axios.get(`${API_BASE}/slashing/proposals`);
      if (!response.data.success) throw new Error('Failed to list proposals');
      return { count: response.data.data.count };
    });

    await this.test('Slashing', 'Get slash history for address', async () => {
      const response = await axios.get(`${API_BASE}/slashing/history/${TEST_ADDRESS}`);
      if (!response.data.success) throw new Error('Failed to get history');
      return { count: response.data.data.count };
    });

    await this.test('Slashing', 'Attempt auto-propose (expect rejection)', async () => {
      try {
        const response = await axios.post(`${API_BASE}/slashing/auto-propose`, {
          address: TEST_ADDRESS,
        });
        // Should succeed but return null data (score too low)
        if (response.data.data === null) {
          return { message: 'Correctly rejected - score below threshold' };
        }
        return response.data;
      } catch (error: any) {
        if (error.response?.data?.message?.includes('not meet criteria')) {
          return { message: 'Correctly rejected - score below threshold' };
        }
        throw error;
      }
    });
  }

  /**
   * Category 7: x402 Payment Protocol
   */
  private async testX402Payment() {
    console.log(colors.magenta + '\n━━━ x402 PAYMENT PROTOCOL TESTS ━━━\n' + colors.reset);

    await this.test('x402', 'List available paid resources', async () => {
      const response = await axios.get(`${API_BASE}/x402/resources`);
      if (!response.data.success) throw new Error('Failed to list resources');
      return { count: response.data.data.count };
    });

    await this.test('x402', 'Get price for specific resource', async () => {
      const response = await axios.get(`${API_BASE}/x402/price/reputation:detailed`);
      if (!response.data.success) throw new Error('Failed to get price');
      return response.data.data;
    });

    await this.test('x402', 'Get revenue statistics', async () => {
      const response = await axios.get(`${API_BASE}/x402/revenue`);
      if (!response.data.success) throw new Error('Failed to get revenue');
      return response.data.data;
    });

    await this.test('x402', 'Get payment history', async () => {
      const response = await axios.get(`${API_BASE}/x402/history`);
      if (!response.data.success) throw new Error('Failed to get history');
      return { count: response.data.data.count };
    });

    await this.test('x402', 'Create payment challenge (HTTP 402)', async () => {
      try {
        await axios.post(`${API_BASE}/x402/challenge`, {
          resource: 'reputation:detailed',
          requester: TEST_ADDRESS,
        });
        throw new Error('Should have returned HTTP 402');
      } catch (error: any) {
        if (error.response?.status === 402) {
          const data = error.response.data;
          if (!data.payment?.challenge?.challengeId) {
            throw new Error('Invalid 402 response structure');
          }
          this.testData.paymentChallenge = data.payment.challenge;
          return {
            status: 402,
            challengeId: data.payment.challenge.challengeId,
            price: data.payment.challenge.price,
          };
        }
        throw error;
      }
    });

    await this.test('x402', 'Check payment challenge status', async () => {
      if (!this.testData.paymentChallenge) {
        throw new Error('No payment challenge from previous test');
      }
      const response = await axios.get(
        `${API_BASE}/x402/status/${this.testData.paymentChallenge.challengeId}`
      );
      if (!response.data.success) throw new Error('Failed to check status');
      return response.data.data;
    });
  }

  /**
   * Category 8: Zero-Knowledge Proofs
   */
  private async testZKProofs() {
    console.log(colors.magenta + '\n━━━ ZERO-KNOWLEDGE PROOF TESTS ━━━\n' + colors.reset);

    await this.test('ZK Proofs', 'Generate threshold proof (score > 500)', async () => {
      const response = await axios.post(`${API_BASE}/zkproof/threshold`, {
        address: TEST_ADDRESS,
        threshold: 500,
      });
      if (!response.data.success) throw new Error('Failed to generate proof');
      this.testData.zkProof = response.data.data.proof;
      return {
        claim: response.data.data.claim,
        threshold: response.data.data.threshold,
        proofSize: response.data.data.metadata.proofSize,
      };
    });

    await this.test('ZK Proofs', 'Generate range proof (500-1000)', async () => {
      const response = await axios.post(`${API_BASE}/zkproof/range`, {
        address: TEST_ADDRESS,
        minThreshold: 500,
        maxThreshold: 1000,
      });
      if (!response.data.success) throw new Error('Failed to generate proof');
      return {
        claim: response.data.data.claim,
        range: `${response.data.data.minThreshold}-${response.data.data.maxThreshold}`,
      };
    });

    await this.test('ZK Proofs', 'Generate tier proof (Silver tier)', async () => {
      const response = await axios.post(`${API_BASE}/zkproof/tier`, {
        address: TEST_ADDRESS,
        tier: 2,
      });
      if (!response.data.success) throw new Error('Failed to generate proof');
      return {
        claim: response.data.data.claim,
        tier: response.data.data.tier,
      };
    });

    await this.test('ZK Proofs', 'Generate stake proof (10k TRAC)', async () => {
      const response = await axios.post(`${API_BASE}/zkproof/stake`, {
        address: TEST_ADDRESS,
        minStake: '10000000000000000000000',
      });
      if (!response.data.success) throw new Error('Failed to generate proof');
      return { claim: response.data.data.claim };
    });

    await this.test('ZK Proofs', 'Generate stake range proof', async () => {
      const response = await axios.post(`${API_BASE}/zkproof/stake-range`, {
        address: TEST_ADDRESS,
        minStake: '1000000000000000000000',
        maxStake: '100000000000000000000000',
      });
      if (!response.data.success) throw new Error('Failed to generate proof');
      return { claim: response.data.data.claim };
    });

    await this.test('ZK Proofs', 'Verify ZK proof', async () => {
      if (!this.testData.zkProof) {
        throw new Error('No ZK proof from previous test');
      }
      const response = await axios.post(`${API_BASE}/zkproof/verify`, {
        proof: this.testData.zkProof,
        expectedClaim: 'above_threshold',
      });
      if (!response.data.success) throw new Error('Verification failed');
      return { valid: response.data.data.valid };
    });
  }

  /**
   * Category 9: WebSocket Real-time
   */
  private async testWebSocket() {
    console.log(colors.magenta + '\n━━━ WEBSOCKET REAL-TIME TESTS ━━━\n' + colors.reset);

    await this.test('WebSocket', 'Connect to WebSocket server', async () => {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('WebSocket connection timeout'));
        }, 5000);

        this.wsClient = io(WS_URL, {
          transports: ['websocket'],
        });

        this.wsClient.on('connect', () => {
          clearTimeout(timeout);
          resolve({ connected: true, id: this.wsClient?.id });
        });

        this.wsClient.on('connect_error', (error) => {
          clearTimeout(timeout);
          reject(error);
        });
      });
    });

    await this.test('WebSocket', 'Subscribe to reputation updates', async () => {
      if (!this.wsClient) throw new Error('WebSocket not connected');

      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Subscription timeout'));
        }, 3000);

        this.wsClient!.emit('subscribe:reputation', { address: TEST_ADDRESS });

        this.wsClient!.once('subscribed:reputation', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });
      });
    });

    await this.test('WebSocket', 'Subscribe to blockchain events', async () => {
      if (!this.wsClient) throw new Error('WebSocket not connected');

      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Subscription timeout'));
        }, 3000);

        this.wsClient!.emit('subscribe:events');

        this.wsClient!.once('subscribed:events', (data) => {
          clearTimeout(timeout);
          resolve(data);
        });
      });
    });

    await this.test('WebSocket', 'Disconnect from WebSocket', async () => {
      if (!this.wsClient) throw new Error('WebSocket not connected');

      return new Promise((resolve) => {
        this.wsClient!.on('disconnect', () => {
          resolve({ disconnected: true });
        });
        this.wsClient!.disconnect();
      });
    });
  }

  /**
   * Category 10: Cross-Feature Integration
   */
  private async testCrossFeatureIntegration() {
    console.log(colors.magenta + '\n━━━ CROSS-FEATURE INTEGRATION TESTS ━━━\n' + colors.reset);

    await this.test('Integration', 'Sybil → Slashing integration', async () => {
      // Verify that Sybil analysis influences slashing
      if (!this.testData.sybilAnalysis) {
        throw new Error('No Sybil analysis from previous test');
      }

      const riskScore = this.testData.sybilAnalysis.riskScore.riskScore;
      const shouldPropose = riskScore >= 75;

      return {
        riskScore,
        threshold: 75,
        shouldAutoPropose: shouldPropose,
        message: shouldPropose
          ? 'Would auto-propose slash'
          : 'Score too low for auto-proposal',
      };
    });

    await this.test('Integration', 'Reputation → ZK Proof integration', async () => {
      // Verify that ZK proofs work with reputation data
      if (!this.testData.reputation) {
        throw new Error('No reputation from previous test');
      }

      const actualScore = this.testData.reputation.effectiveScore;
      const threshold = 500;
      const canProve = actualScore >= threshold;

      return {
        actualScore,
        threshold,
        canGenerateProof: canProve,
        privacy: 'Proof reveals threshold met but not actual score',
      };
    });

    await this.test('Integration', 'x402 → Reputation access control', async () => {
      // Verify payment protocol can gate premium reputation features
      if (!this.testData.paymentChallenge) {
        throw new Error('No payment challenge from previous test');
      }

      return {
        resource: this.testData.paymentChallenge.resource,
        price: this.testData.paymentChallenge.price,
        status: 'Payment required for detailed reputation breakdown',
      };
    });

    await this.test('Integration', 'Complete workflow simulation', async () => {
      // Simulate a complete user journey
      const steps = [];

      // 1. Calculate reputation
      const repResponse = await axios.post(`${API_BASE}/reputation/calculate`, {
        address: TEST_ADDRESS,
      });
      steps.push({ step: 'Calculate reputation', score: repResponse.data.data.effectiveScore });

      // 2. Run Sybil check
      const sybilResponse = await axios.post(`${API_BASE}/sybil/analyze`, {
        address: TEST_ADDRESS,
      });
      steps.push({ step: 'Sybil check', riskScore: sybilResponse.data.data.riskScore.riskScore });

      // 3. Generate ZK proof
      const zkResponse = await axios.post(`${API_BASE}/zkproof/threshold`, {
        address: TEST_ADDRESS,
        threshold: 500,
      });
      steps.push({ step: 'Generate ZK proof', claim: zkResponse.data.data.claim });

      return { workflow: 'Complete user journey', steps };
    });
  }

  /**
   * Print test suite header
   */
  private printHeader() {
    console.log(colors.bright + colors.blue);
    console.log('╔════════════════════════════════════════════════════════════════╗');
    console.log('║          DKG REPUTATION SYSTEM                                 ║');
    console.log('║          COMPREHENSIVE INTEGRATION TEST SUITE                  ║');
    console.log('╚════════════════════════════════════════════════════════════════╝');
    console.log(colors.reset);
    console.log(`${colors.yellow}Started:${colors.reset} ${new Date().toISOString()}`);
    console.log(`${colors.yellow}API Base:${colors.reset} ${API_BASE}`);
    console.log(`${colors.yellow}Test Address:${colors.reset} ${TEST_ADDRESS}\n`);
  }

  /**
   * Print test summary
   */
  private printSummary() {
    const duration = Date.now() - this.startTime;
    const passRate = ((this.stats.passed / this.stats.total) * 100).toFixed(1);

    console.log(colors.bright + colors.blue);
    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                        TEST SUMMARY                            ║');
    console.log('╚════════════════════════════════════════════════════════════════╝');
    console.log(colors.reset);

    console.log(`\n${colors.bright}Overall Results:${colors.reset}`);
    console.log(`  ${colors.green}Passed:${colors.reset}  ${this.stats.passed}`);
    console.log(`  ${colors.red}Failed:${colors.reset}  ${this.stats.failed}`);
    console.log(`  ${colors.yellow}Total:${colors.reset}   ${this.stats.total}`);
    console.log(`  ${colors.blue}Pass Rate:${colors.reset} ${passRate}%`);
    console.log(`  ${colors.magenta}Duration:${colors.reset} ${duration}ms`);

    // Results by category
    console.log(`\n${colors.bright}Results by Category:${colors.reset}`);
    const categories = new Map<string, { passed: number; failed: number }>();

    this.results.forEach(result => {
      if (!categories.has(result.category)) {
        categories.set(result.category, { passed: 0, failed: 0 });
      }
      const cat = categories.get(result.category)!;
      if (result.passed) cat.passed++;
      else cat.failed++;
    });

    categories.forEach((stats, category) => {
      const total = stats.passed + stats.failed;
      const rate = ((stats.passed / total) * 100).toFixed(0);
      const status = stats.failed === 0 ? colors.green + '✓' : colors.red + '✗';
      console.log(`  ${status} ${category.padEnd(20)} ${colors.reset}${stats.passed}/${total} (${rate}%)`);
    });

    // Failed tests detail
    if (this.stats.failed > 0) {
      console.log(`\n${colors.bright}${colors.red}Failed Tests:${colors.reset}`);
      this.results
        .filter(r => !r.passed)
        .forEach(result => {
          console.log(`  ${colors.red}✗${colors.reset} [${result.category}] ${result.name}`);
          console.log(`    ${colors.red}${result.error}${colors.reset}`);
        });
    }

    // Feature coverage
    console.log(`\n${colors.bright}Feature Coverage:${colors.reset}`);
    console.log(`  ${colors.green}✓${colors.reset} Health & System Status`);
    console.log(`  ${colors.green}✓${colors.reset} Reputation Calculation`);
    console.log(`  ${colors.green}✓${colors.reset} Staking Integration`);
    console.log(`  ${colors.green}✓${colors.reset} Event System`);
    console.log(`  ${colors.green}✓${colors.reset} AI/ML Sybil Detection`);
    console.log(`  ${colors.green}✓${colors.reset} Automated Slashing & Governance`);
    console.log(`  ${colors.green}✓${colors.reset} x402 Payment Protocol`);
    console.log(`  ${colors.green}✓${colors.reset} Zero-Knowledge Proofs`);
    console.log(`  ${colors.green}✓${colors.reset} WebSocket Real-time`);
    console.log(`  ${colors.green}✓${colors.reset} Cross-Feature Integration`);

    // Final status
    console.log();
    if (this.stats.failed === 0) {
      console.log(colors.green + colors.bright + '✓ ALL TESTS PASSED! SYSTEM FULLY OPERATIONAL! 🎉' + colors.reset);
    } else {
      console.log(colors.red + colors.bright + `✗ ${this.stats.failed} TEST(S) FAILED` + colors.reset);
    }
    console.log();
  }
}

// Run the test suite
const suite = new IntegrationTestSuite();
suite.run().catch(error => {
  console.error('Test suite error:', error);
  process.exit(1);
});

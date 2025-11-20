/**
 * Integration Test Script
 * Tests backend integration with deployed Sepolia contracts
 */

import { web3Service } from './src/services/web3.service';
import { stakingService } from './src/services/staking.service';

// Test wallet address (the one with 10k TRAC staked)
const TEST_WALLET = '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD';

async function runTests() {
  console.log('🧪 Testing Backend Integration with Sepolia Contracts\n');
  console.log('='.repeat(60));

  try {
    // Test 1: Network Connection
    console.log('\n📡 Test 1: Network Connection');
    const networkInfo = await web3Service.getNetworkInfo();
    console.log(`✅ Connected to ${networkInfo.name} (Chain ID: ${networkInfo.chainId})`);
    console.log(`   Block Number: ${networkInfo.blockNumber}`);

    // Test 2: Contract Health
    console.log('\n🏥 Test 2: Contract Health');
    const health = await stakingService.getContractHealth();
    console.log(`✅ Contract is ${health.isHealthy ? 'healthy' : 'unhealthy'}`);
    console.log(`   Paused: ${health.isPaused}`);

    // Test 3: Get User Stake
    console.log(`\n💰 Test 3: Get User Stake (${TEST_WALLET})`);
    const stake = await web3Service.getUserStake(TEST_WALLET);
    console.log(`✅ TRAC Staked: ${web3Service.formatEther(stake.tracAmount)}`);
    console.log(`   NEURO Staked: ${web3Service.formatEther(stake.neuroAmount)}`);
    console.log(`   Tier: ${stake.tier}`);
    console.log(`   Is Slashed: ${stake.isSlashed}`);

    // Test 4: Get Staking Tier
    console.log(`\n🏆 Test 4: Get Staking Tier`);
    const tierInfo = await stakingService.getUserTier(TEST_WALLET);
    console.log(`✅ Tier: ${tierInfo.tierName} (${tierInfo.tier})`);
    console.log(`   Multiplier: ${tierInfo.multiplier}x`);

    // Test 5: Get Token Balances
    console.log(`\n💎 Test 5: Get Token Balances`);
    const balances = await stakingService.getTokenBalances(TEST_WALLET);
    console.log(`✅ TRAC Balance: ${balances.trac}`);
    console.log(`   NEURO Balance: ${balances.neuro}`);

    // Test 6: Get Effective Reputation
    console.log(`\n⭐ Test 6: Calculate Effective Reputation`);
    const baseScore = 600;
    const repInfo = await stakingService.getEffectiveReputation(TEST_WALLET, baseScore);
    console.log(`✅ Base Score: ${repInfo.baseScore}`);
    console.log(`   Effective Score: ${repInfo.effectiveScore}`);
    console.log(`   Boost: +${repInfo.boost} (${repInfo.multiplier}x from ${repInfo.tierName} tier)`);

    // Test 7: Get Tier Progress
    console.log(`\n📊 Test 7: Get Tier Progress`);
    const progress = await stakingService.getTierProgress(TEST_WALLET);
    console.log(`✅ Current Tier: ${progress.currentTier.name}`);
    console.log(`   Current Amount: ${progress.currentAmount} TRAC`);
    if (progress.nextTier) {
      console.log(`   Next Tier: ${progress.nextTier.name}`);
      console.log(`   Required: ${progress.nextTier.requiredAmount} TRAC`);
      console.log(`   Progress: ${progress.progress.toFixed(1)}%`);
    } else {
      console.log(`   🎉 Already at maximum tier!`);
    }

    // Test 8: Get Global Statistics
    console.log(`\n🌍 Test 8: Get Global Statistics`);
    const overview = await stakingService.getStakingOverview();
    console.log(`✅ Total TRAC Staked: ${overview.totalTracStaked}`);
    console.log(`   Total NEURO Staked: ${overview.totalNeuroStaked}`);
    console.log(`   Total Stakers: ${overview.totalStakers}`);
    console.log(`   Average Stake: ${overview.averageStake} TRAC`);

    // Test 9: Get Comprehensive User Data
    console.log(`\n📋 Test 9: Get Comprehensive User Data`);
    const userData = await stakingService.getUserStakingData(TEST_WALLET);
    console.log(`✅ Address: ${userData.address}`);
    console.log(`   Tier: ${userData.tierName} (${userData.multiplier}x)`);
    console.log(`   Total Staked: ${userData.totalStaked} TRAC`);
    console.log(`   Staked At: ${new Date(userData.stakedAt * 1000).toLocaleString()}`);
    console.log(`   Unlocks At: ${new Date(userData.unlockedAt * 1000).toLocaleString()}`);
    console.log(`   Is Locked: ${userData.isLocked ? 'Yes' : 'No'}`);

    // Test 10: Check Unstake Status
    console.log(`\n🔓 Test 10: Check Unstake Status`);
    const unstakeStatus = await stakingService.canUnstake(TEST_WALLET);
    console.log(`✅ Can Unstake: ${unstakeStatus.canUnstake ? 'Yes' : 'No'}`);
    if (!unstakeStatus.canUnstake) {
      const days = Math.floor(unstakeStatus.remainingSeconds / 86400);
      const hours = Math.floor((unstakeStatus.remainingSeconds % 86400) / 3600);
      console.log(`   Remaining Time: ${days} days, ${hours} hours`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ All Tests Passed!\n');
    console.log('🎉 Backend is fully integrated with Sepolia contracts!');
    console.log('\n📝 Next steps:');
    console.log('   1. Start the API: npm run dev');
    console.log('   2. Test endpoints: curl http://localhost:3000/api/staking/' + TEST_WALLET);
    console.log('   3. Integrate with reputation engine');
    console.log('   4. Add event listeners for real-time updates');
    console.log('\n✨ Your reputation system is live on Sepolia testnet!');

  } catch (error) {
    console.error('\n❌ Test Failed:', error);
    console.error('\nTroubleshooting:');
    console.error('   - Check TESTNET_RPC_URL in .env');
    console.error('   - Verify contract addresses in .env');
    console.error('   - Ensure Sepolia RPC is responding');
    process.exit(1);
  }
}

// Run tests
runTests()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

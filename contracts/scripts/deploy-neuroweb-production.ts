import { ethers } from 'hardhat';

/**
 * PRODUCTION DEPLOYMENT SCRIPT
 *
 * NO MOCK TOKENS - REAL IMPLEMENTATIONS ONLY
 *
 * Uses:
 * - REAL TRAC Token (XC20): 0xFfFFFFff00000000000000000000000000000001
 * - Native NEURO (no token contract needed)
 * - ReputationStakingV2 contract (supports native NEURO)
 */

async function main() {
  console.log('\n🚀 PRODUCTION DEPLOYMENT - NeuroWeb Testnet');
  console.log('═'.repeat(70));
  console.log('NO MOCK TOKENS - REAL IMPLEMENTATIONS ONLY\n');

  const [deployer] = await ethers.getSigners();
  console.log('📋 Deploying with account:', deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  // IMPORTANT: MNEURO uses 12 decimals, not 18!
  const balanceFormatted = ethers.formatUnits(balance, 12);
  console.log('💰 Account balance:', balanceFormatted, 'MNEURO\n');

  if (parseFloat(balanceFormatted) < 0.1) {
    console.log('⚠️  WARNING: Low MNEURO balance. You need MNEURO for gas fees.');
    console.log('💡 Get MNEURO from Discord faucet: !fundme_neuroweb');
    console.log('   Discord: https://discord.gg/origintrail\n');
    throw new Error('Insufficient MNEURO balance for deployment');
  }

  // NeuroWeb Testnet REAL TRAC token address (XC20 standard)
  const TRAC_TOKEN_ADDRESS = '0xFfFFFFff00000000000000000000000000000001';

  console.log('📌 Token Configuration:');
  console.log('─'.repeat(70));
  console.log('TRAC Token (REAL XC20):', TRAC_TOKEN_ADDRESS);
  console.log('NEURO:                  Native currency (msg.value)');
  console.log('No mock tokens:         ✅ Production ready!\n');

  // Deploy ReputationStaking V2 Contract (supports native NEURO)
  console.log('📦 Deploying ReputationStakingV2 contract...');
  console.log('   (Supports native NEURO - no mock tokens!)');

  const ReputationStakingV2 = await ethers.getContractFactory('ReputationStakingV2');
  const staking = await ReputationStakingV2.deploy(TRAC_TOKEN_ADDRESS);

  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();

  console.log('✅ ReputationStakingV2 deployed to:', stakingAddress);

  console.log('\n' + '═'.repeat(70));
  console.log('                 DEPLOYMENT SUMMARY');
  console.log('═'.repeat(70));

  console.log('\n📌 CONTRACT ADDRESSES:');
  console.log('─'.repeat(70));
  console.log('TRAC Token (REAL XC20):   ', TRAC_TOKEN_ADDRESS);
  console.log('Staking Contract V2:      ', stakingAddress);
  console.log('NEURO:                     Native (no address needed)');

  console.log('\n🌐 NETWORK INFORMATION:');
  console.log('─'.repeat(70));
  console.log('Network:                   NeuroWeb Testnet');
  console.log('Chain ID:                  2043');
  console.log('RPC URL:                   https://lofar-testnet.origin-trail.network');
  console.log('Explorer:                  https://neuroweb-testnet.subscan.io/');
  console.log('Gas Token:                 MNEURO (12 decimals!)');
  console.log('Your MNEURO Balance:       ' + balanceFormatted + ' MNEURO');

  console.log('\n💰 TRAC BALANCE:');
  console.log('─'.repeat(70));
  const tracToken = await ethers.getContractAt('IERC20', TRAC_TOKEN_ADDRESS);
  const tracBalance = await tracToken.balanceOf(deployer.address);
  const tracBalanceFormatted = ethers.formatEther(tracBalance);
  console.log('Your TRAC:                 ' + tracBalanceFormatted + ' TRAC');
  console.log('Can Stake:                 ' + (parseFloat(tracBalanceFormatted) >= 1000 ? 'YES! 🎉' : 'Need at least 1,000 TRAC'));

  console.log('\n⚙️  STAKING CONFIGURATION:');
  console.log('─'.repeat(70));
  console.log('Lock Period:               30 days');
  console.log('Emergency Penalty:         10%');
  console.log('NEURO Support:             Native currency (payable)');
  console.log('\nTiers:');
  console.log('  Bronze:    1,000 TRAC       (1.1x multiplier)');
  console.log('  Silver:    10,000 TRAC      (1.25x multiplier)');
  console.log('  Gold:      100,000 TRAC     (1.5x multiplier)');
  console.log('  Platinum:  1,000,000 TRAC   (2.0x multiplier)');

  console.log('\n' + '═'.repeat(70));
  console.log('            ENVIRONMENT CONFIGURATION');
  console.log('═'.repeat(70));
  console.log('\n📝 Add these to your frontend/.env file:\n');

  console.log('# NeuroWeb Testnet Configuration - PRODUCTION');
  console.log(`VITE_TRAC_TOKEN_ADDRESS=${TRAC_TOKEN_ADDRESS}`);
  console.log(`VITE_STAKING_CONTRACT_ADDRESS=${stakingAddress}`);
  console.log('VITE_NETWORK_NAME=neuroweb-testnet');
  console.log('VITE_CHAIN_ID=2043');
  console.log('VITE_RPC_URL=https://lofar-testnet.origin-trail.network');
  console.log('VITE_EXPLORER_URL=https://neuroweb-testnet.subscan.io/');

  console.log('\n' + '═'.repeat(70));
  console.log('                   NEXT STEPS');
  console.log('═'.repeat(70));
  console.log('\n1. ✅ Update frontend/.env with addresses above');
  console.log('2. ✅ Test staking with REAL TRAC tokens');
  console.log('3. ✅ Optional: Stake native NEURO by sending msg.value');
  console.log('4. ✅ Approve TRAC token first, then call stake()');

  console.log('\n🔍 VIEW ON EXPLORER:');
  console.log('─'.repeat(70));
  console.log(`Staking Contract: https://neuroweb-testnet.subscan.io/account/${stakingAddress}`);
  console.log(`TRAC Token:       https://neuroweb-testnet.subscan.io/account/${TRAC_TOKEN_ADDRESS}`);
  console.log(`Your Account:     https://neuroweb-testnet.subscan.io/account/${deployer.address}`);

  console.log('\n💡 IMPORTANT NOTES:');
  console.log('─'.repeat(70));
  console.log('• Uses REAL TRAC token (XC20 standard)');
  console.log('• Supports native NEURO staking (no mock tokens!)');
  console.log('• MNEURO has 12 decimals (not 18)');
  console.log('• No mock implementations in production contract');
  console.log('• Contract can receive native NEURO via payable functions');

  console.log('\n' + '═'.repeat(70));
  console.log('           PRODUCTION-READY DEPLOYMENT');
  console.log('═'.repeat(70));
  console.log('\n✅ NO MOCK TOKENS');
  console.log('✅ REAL TRAC (XC20)');
  console.log('✅ NATIVE NEURO SUPPORT');
  console.log('✅ PRODUCTION CONTRACT');

  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    network: 'neuroweb-testnet',
    chainId: 2043,
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    deployerBalance: balanceFormatted + ' MNEURO',
    production: true,
    noMockTokens: true,
    contracts: {
      trac: {
        address: TRAC_TOKEN_ADDRESS,
        name: 'OriginTrail',
        symbol: 'TRAC',
        standard: 'XC20',
        isReal: true,
        isMock: false,
        yourBalance: tracBalanceFormatted + ' TRAC',
      },
      neuro: {
        type: 'native',
        symbol: 'MNEURO',
        decimals: 12,
        note: 'Native currency - staked via msg.value',
        isMock: false,
      },
      staking: {
        address: stakingAddress,
        version: 'V2',
        tracToken: TRAC_TOKEN_ADDRESS,
        neuroSupport: 'native (payable)',
        features: [
          'Native NEURO staking',
          'No mock tokens',
          'Production ready',
          'REAL TRAC only'
        ],
      },
    },
    networkInfo: {
      rpc: 'https://lofar-testnet.origin-trail.network',
      explorer: 'https://neuroweb-testnet.subscan.io/',
      currency: 'MNEURO',
      decimals: 12,
    },
    stakingTiers: {
      bronze: { threshold: '1,000 TRAC', multiplier: '1.1x' },
      silver: { threshold: '10,000 TRAC', multiplier: '1.25x' },
      gold: { threshold: '100,000 TRAC', multiplier: '1.5x' },
      platinum: { threshold: '1,000,000 TRAC', multiplier: '2.0x' },
    },
  };

  fs.writeFileSync(
    './deployment-neuroweb-production.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log('\n💾 Deployment info saved to: deployment-neuroweb-production.json');

  console.log('\n🎉 PRODUCTION DEPLOYMENT COMPLETE!\n');
  console.log('Ready to stake REAL TRAC tokens with native NEURO support! 🚀\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:');
    console.error(error);
    process.exit(1);
  });

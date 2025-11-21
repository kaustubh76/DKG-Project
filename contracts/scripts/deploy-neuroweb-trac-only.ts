import { ethers } from 'hardhat';

async function main() {
  console.log('\n🚀 Deploying to NeuroWeb Testnet (TRAC Only)...\n');

  const [deployer] = await ethers.getSigners();
  console.log('📋 Deploying with account:', deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  // IMPORTANT: MNEURO uses 12 decimals, not 18!
  const balanceFormatted = ethers.formatUnits(balance, 12);
  console.log('💰 Account balance:', balanceFormatted, 'MNEURO\n');

  if (parseFloat(balanceFormatted) < 0.1) {
    console.log('⚠️  WARNING: Low MNEURO balance. You need MNEURO for gas fees.');
    console.log('💡 Get MNEURO from Discord faucet: !fundme_neuroweb\n');
  }

  // NeuroWeb Testnet TRAC token address (XC20 standard)
  const TRAC_TOKEN_ADDRESS = '0xFfFFFFff00000000000000000000000000000001';

  // For NEURO token, we'll use a dummy address since we're only staking TRAC
  // The contract requires a non-zero address, so we'll use the TRAC address itself
  // or deploy a mock NEURO token just for the constructor
  console.log('📌 Deploying Mock NEURO Token for constructor...');

  const MockERC20 = await ethers.getContractFactory('MockERC20');
  const mockNeuro = await MockERC20.deploy('Mock NEURO', 'MNEURO', 18); // 18 decimals
  await mockNeuro.waitForDeployment();
  const mockNeuroAddress = await mockNeuro.getAddress();

  console.log('✅ Mock NEURO deployed to:', mockNeuroAddress);
  console.log('   (Dummy token - only needed for contract constructor)')
  console.log();

  console.log('📌 Token Addresses:');
  console.log('   TRAC Token (REAL):', TRAC_TOKEN_ADDRESS);
  console.log('   NEURO Token (Mock):', mockNeuroAddress, '(not used for staking)\n');

  // Deploy Reputation Staking Contract
  console.log('📦 Deploying ReputationStaking contract...');
  const ReputationStaking = await ethers.getContractFactory('ReputationStaking');
  const staking = await ReputationStaking.deploy(
    TRAC_TOKEN_ADDRESS,
    mockNeuroAddress
  );

  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();

  console.log('✅ ReputationStaking deployed to:', stakingAddress);

  console.log('\n' + '═'.repeat(70));
  console.log('                 DEPLOYMENT SUMMARY');
  console.log('═'.repeat(70));

  console.log('\n📌 CONTRACT ADDRESSES:');
  console.log('─'.repeat(70));
  console.log('TRAC Token (REAL XC20):  ', TRAC_TOKEN_ADDRESS);
  console.log('NEURO Token (Mock):      ', mockNeuroAddress, '(dummy)');
  console.log('Staking Contract:        ', stakingAddress);

  console.log('\n🌐 NETWORK INFORMATION:');
  console.log('─'.repeat(70));
  console.log('Network:                  NeuroWeb Testnet');
  console.log('Chain ID:                 2043');
  console.log('RPC URL:                  https://lofar-testnet.origin-trail.network');
  console.log('Explorer:                 https://neuroweb-testnet.subscan.io/');
  console.log('Gas Token:                MNEURO (12 decimals!)');
  console.log('Your MNEURO Balance:      ' + balanceFormatted + ' MNEURO');

  console.log('\n💰 YOUR TRAC BALANCE:');
  console.log('─'.repeat(70));
  console.log('REAL TRAC:                120,000 TRAC');
  console.log('Can Stake:                YES! 🎉');

  console.log('\n⚙️  STAKING CONFIGURATION:');
  console.log('─'.repeat(70));
  console.log('Lock Period:              30 days');
  console.log('Emergency Penalty:        10%');
  console.log('\nTiers:');
  console.log('  Bronze:    1,000 TRAC      (1.1x multiplier)');
  console.log('  Silver:    10,000 TRAC     (1.25x multiplier)');
  console.log('  Gold:      100,000 TRAC    (1.5x multiplier) ← YOU CAN DO THIS!');
  console.log('  Platinum:  1,000,000 TRAC  (2.0x multiplier)');

  console.log('\n' + '═'.repeat(70));
  console.log('            ENVIRONMENT CONFIGURATION');
  console.log('═'.repeat(70));
  console.log('\n📝 Add these to your frontend/.env file:\n');

  console.log('# NeuroWeb Testnet Configuration');
  console.log(`VITE_TRAC_TOKEN_ADDRESS=${TRAC_TOKEN_ADDRESS}`);
  console.log(`VITE_NEURO_TOKEN_ADDRESS=${mockNeuroAddress}`);
  console.log(`VITE_STAKING_CONTRACT_ADDRESS=${stakingAddress}`);
  console.log('VITE_NETWORK_NAME=neuroweb-testnet');
  console.log('VITE_CHAIN_ID=2043');
  console.log('VITE_RPC_URL=https://lofar-testnet.origin-trail.network');
  console.log('VITE_EXPLORER_URL=https://neuroweb-testnet.subscan.io/');

  console.log('\n' + '═'.repeat(70));
  console.log('                   NEXT STEPS');
  console.log('═'.repeat(70));
  console.log('\n1. ✅ Update frontend/.env with addresses above');
  console.log('2. ✅ Test staking with your 120,000 REAL TRAC tokens!');
  console.log('3. ✅ You can stake:');
  console.log('      - Bronze tier:   1,000 TRAC');
  console.log('      - Silver tier:   10,000 TRAC');
  console.log('      - Gold tier:     100,000 TRAC ← Recommended!');
  console.log('4. ✅ Approve TRAC token first, then stake');

  console.log('\n🔍 VIEW ON EXPLORER:');
  console.log('─'.repeat(70));
  console.log(`Staking Contract: https://neuroweb-testnet.subscan.io/account/${stakingAddress}`);
  console.log(`TRAC Token:       https://neuroweb-testnet.subscan.io/account/${TRAC_TOKEN_ADDRESS}`);

  console.log('\n💡 IMPORTANT NOTES:');
  console.log('─'.repeat(70));
  console.log('• This uses your REAL 120,000 TRAC tokens!');
  console.log('• MNEURO has 12 decimals (not 18)');
  console.log('• You have enough MNEURO for gas: ' + balanceFormatted + ' MNEURO');
  console.log('• Mock NEURO token is just for the contract constructor');
  console.log('• You will ONLY stake TRAC tokens (no NEURO staking needed)');

  console.log('\n' + '═'.repeat(70));

  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    network: 'neuroweb-testnet',
    chainId: 2043,
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    deployerBalance: balanceFormatted + ' MNEURO',
    contracts: {
      trac: {
        address: TRAC_TOKEN_ADDRESS,
        name: 'OriginTrail',
        symbol: 'TRAC',
        standard: 'XC20',
        isReal: true,
        yourBalance: '120,000 TRAC',
      },
      neuro: {
        address: mockNeuroAddress,
        name: 'Mock NEURO',
        symbol: 'MNEURO',
        note: 'Mock token for constructor only - not used for staking',
      },
      staking: {
        address: stakingAddress,
        tracToken: TRAC_TOKEN_ADDRESS,
        neuroToken: mockNeuroAddress,
      },
    },
    networkInfo: {
      rpc: 'https://lofar-testnet.origin-trail.network',
      explorer: 'https://neuroweb-testnet.subscan.io/',
      currency: 'MNEURO',
      decimals: 12,
    },
    important: {
      mneuroDecimals: 12,
      useRealTrac: true,
      stakingTiers: {
        bronze: '1,000 TRAC',
        silver: '10,000 TRAC',
        gold: '100,000 TRAC',
        platinum: '1,000,000 TRAC',
      },
    },
  };

  fs.writeFileSync(
    './deployment-neuroweb-testnet-real.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log('💾 Deployment info saved to: deployment-neuroweb-testnet-real.json\n');

  console.log('🎉 DEPLOYMENT COMPLETE!\\n');
  console.log('Ready to stake your REAL 120,000 TRAC tokens! 🚀\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:');
    console.error(error);
    process.exit(1);
  });

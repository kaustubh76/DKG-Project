import { ethers } from 'hardhat';

async function main() {
  console.log('\n🚀 Deploying to NeuroWeb Testnet...\n');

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
  const NEURO_TOKEN_ADDRESS = ethers.ZeroAddress; // Using native MNEURO

  console.log('📌 Token Addresses:');
  console.log('   TRAC Token:', TRAC_TOKEN_ADDRESS);
  console.log('   NEURO Token:', NEURO_TOKEN_ADDRESS, '(native MNEURO)\n');

  // Deploy Reputation Staking Contract
  console.log('📦 Deploying ReputationStaking contract...');
  const ReputationStaking = await ethers.getContractFactory('ReputationStaking');
  const staking = await ReputationStaking.deploy(
    TRAC_TOKEN_ADDRESS,
    NEURO_TOKEN_ADDRESS
  );

  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();

  console.log('✅ ReputationStaking deployed to:', stakingAddress);

  console.log('\n' + '═'.repeat(70));
  console.log('                 DEPLOYMENT SUMMARY');
  console.log('═'.repeat(70));

  console.log('\n📌 CONTRACT ADDRESSES:');
  console.log('─'.repeat(70));
  console.log('TRAC Token (Official):  ', TRAC_TOKEN_ADDRESS);
  console.log('NEURO Token:            ', 'Native MNEURO');
  console.log('Staking Contract:       ', stakingAddress);

  console.log('\n🌐 NETWORK INFORMATION:');
  console.log('─'.repeat(70));
  console.log('Network:                 NeuroWeb Testnet');
  console.log('Chain ID:                2043');
  console.log('RPC URL:                 https://lofar-testnet.origin-trail.network');
  console.log('Explorer:                https://neuroweb-testnet.subscan.io/');

  console.log('\n⚙️  STAKING CONFIGURATION:');
  console.log('─'.repeat(70));
  console.log('Lock Period:             30 days');
  console.log('Emergency Penalty:       10%');
  console.log('\nTiers:');
  console.log('  Bronze:    100 TRAC     (1.1x multiplier)');
  console.log('  Silver:    1,000 TRAC   (1.25x multiplier)');
  console.log('  Gold:      10,000 TRAC  (1.5x multiplier)');
  console.log('  Platinum:  100,000 TRAC (2.0x multiplier)');

  console.log('\n' + '═'.repeat(70));
  console.log('            ENVIRONMENT CONFIGURATION');
  console.log('═'.repeat(70));
  console.log('\n📝 Add these to your frontend/.env file:\n');

  console.log('# NeuroWeb Testnet Configuration');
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
  console.log('2. ✅ Join OriginTrail Discord: https://discord.gg/origintrail');
  console.log('3. ✅ Get test tokens from #faucet-bot:');
  console.log('      !fundme_neuroweb       (get MNEURO first)');
  console.log('      !fundme_trac_neuroweb  (then get TRAC)');
  console.log('4. ✅ Add TRAC token to MetaMask:');
  console.log(`      Address: ${TRAC_TOKEN_ADDRESS}`);
  console.log('      Symbol: TRAC');
  console.log('      Decimals: 18');
  console.log('5. ✅ Start frontend and test staking!');

  console.log('\n🔍 VIEW ON EXPLORER:');
  console.log('─'.repeat(70));
  console.log(`Staking Contract: https://neuroweb-testnet.subscan.io/account/${stakingAddress}`);
  console.log(`TRAC Token:       https://neuroweb-testnet.subscan.io/account/${TRAC_TOKEN_ADDRESS}`);

  console.log('\n💡 IMPORTANT NOTES:');
  console.log('─'.repeat(70));
  console.log('• This is TESTNET - tokens have no real value');
  console.log('• Get free test tokens from Discord faucet bot');
  console.log('• Must request MNEURO before TRAC on NeuroWeb');
  console.log('• See ORIGINTRAIL_TESTNET_GUIDE.md for full instructions');

  console.log('\n' + '═'.repeat(70));

  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    network: 'neuroweb-testnet',
    chainId: 2043,
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      trac: {
        address: TRAC_TOKEN_ADDRESS,
        name: 'OriginTrail',
        symbol: 'TRAC',
        standard: 'XC20',
      },
      staking: {
        address: stakingAddress,
        tracToken: TRAC_TOKEN_ADDRESS,
        neuroToken: NEURO_TOKEN_ADDRESS,
      },
    },
    networkInfo: {
      rpc: 'https://lofar-testnet.origin-trail.network',
      explorer: 'https://neuroweb-testnet.subscan.io/',
      currency: 'MNEURO',
    },
    faucet: {
      discord: 'https://discord.gg/origintrail',
      channel: '#faucet-bot',
      commands: {
        mneuro: '!fundme_neuroweb',
        trac: '!fundme_trac_neuroweb',
      },
    },
  };

  fs.writeFileSync(
    './deployment-neuroweb-testnet.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log('💾 Deployment info saved to: deployment-neuroweb-testnet.json\n');

  console.log('🎉 DEPLOYMENT COMPLETE!\n');
  console.log('Ready to test your DKG Reputation System on NeuroWeb Testnet! 🚀\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:');
    console.error(error);
    process.exit(1);
  });

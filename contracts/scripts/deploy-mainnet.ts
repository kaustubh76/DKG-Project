import { ethers } from 'hardhat';

async function main() {
  console.log('\n🚀 Deploying DKG Reputation Staking to Mainnet...\n');

  const [deployer] = await ethers.getSigners();
  console.log('📋 Deploying with account:', deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log('💰 Account balance:', ethers.formatEther(balance), 'ETH\n');

  // Real TRAC token addresses
  const TRAC_TOKEN_ADDRESS = '0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F'; // Ethereum Mainnet
  const NEURO_TOKEN_ADDRESS = ethers.ZeroAddress; // Update when available

  console.log('📌 Using Token Addresses:');
  console.log('   TRAC Token:', TRAC_TOKEN_ADDRESS);
  console.log('   NEURO Token:', NEURO_TOKEN_ADDRESS, '(update if needed)\n');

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
  console.log('                   DEPLOYMENT SUMMARY');
  console.log('═'.repeat(70));

  console.log('\n📌 CONTRACT ADDRESSES:');
  console.log('─'.repeat(70));
  console.log('TRAC Token (Official):  ', TRAC_TOKEN_ADDRESS);
  console.log('NEURO Token:            ', NEURO_TOKEN_ADDRESS);
  console.log('Staking Contract:       ', stakingAddress);

  console.log('\n⚙️  STAKING CONFIGURATION:');
  console.log('─'.repeat(70));
  console.log('Lock Period:             30 days');
  console.log('Emergency Unstake Penalty: 10%');
  console.log('\nStaking Tiers:');
  console.log('  Bronze:    100 TRAC    (1.1x multiplier)');
  console.log('  Silver:    1,000 TRAC  (1.25x multiplier)');
  console.log('  Gold:      10,000 TRAC (1.5x multiplier)');
  console.log('  Platinum:  100,000 TRAC (2.0x multiplier)');

  console.log('\n' + '═'.repeat(70));
  console.log('              ENVIRONMENT CONFIGURATION');
  console.log('═'.repeat(70));
  console.log('\n📝 Add these to your frontend/.env file:\n');

  console.log('# Contract Addresses');
  console.log(`VITE_TRAC_TOKEN_ADDRESS=${TRAC_TOKEN_ADDRESS}`);
  console.log(`VITE_NEURO_TOKEN_ADDRESS=${NEURO_TOKEN_ADDRESS}`);
  console.log(`VITE_STAKING_CONTRACT_ADDRESS=${stakingAddress}`);
  console.log('\n# Network Configuration');
  console.log('VITE_NETWORK_NAME=mainnet');
  console.log('VITE_CHAIN_ID=1');

  console.log('\n' + '═'.repeat(70));
  console.log('                    VERIFICATION');
  console.log('═'.repeat(70));
  console.log('\nTo verify contract on Etherscan, run:');
  console.log(`\nnpx hardhat verify --network mainnet ${stakingAddress} ${TRAC_TOKEN_ADDRESS} ${NEURO_TOKEN_ADDRESS}\n`);

  console.log('═'.repeat(70));
  console.log('                    NEXT STEPS');
  console.log('═'.repeat(70));
  console.log('\n1. ✅ Verify contract on Etherscan (command above)');
  console.log('2. ✅ Update frontend/.env with addresses');
  console.log('3. ✅ Update UI to show "Buy TRAC" links:');
  console.log('   - Uniswap: https://app.uniswap.org');
  console.log('   - Coinbase: https://www.coinbase.com/price/origintrail');
  console.log('4. ✅ Test staking flow with small TRAC amount');
  console.log('5. ✅ Security audit recommended before public launch');
  console.log('6. ⚠️  Consider deploying to NeuroWeb for lower gas fees');

  console.log('\n💡 IMPORTANT NOTES:');
  console.log('─'.repeat(70));
  console.log('• Users need to buy TRAC from exchanges (Coinbase/Uniswap)');
  console.log('• No faucet available - this uses real TRAC token');
  console.log('• Gas fees on Ethereum mainnet can be $10-50 per transaction');
  console.log('• Consider NeuroWeb deployment for production (lower fees)');

  console.log('\n📚 RESOURCES:');
  console.log('─'.repeat(70));
  console.log('TRAC on Etherscan:  https://etherscan.io/token/0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F');
  console.log('Buy on Uniswap:     https://app.uniswap.org/#/swap?outputCurrency=0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F');
  console.log('OriginTrail Docs:   https://docs.origintrail.io');

  console.log('\n' + '═'.repeat(70));

  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    network: 'mainnet',
    chainId: 1,
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      trac: {
        address: TRAC_TOKEN_ADDRESS,
        name: 'OriginTrail',
        symbol: 'TRAC',
        official: true,
      },
      neuro: {
        address: NEURO_TOKEN_ADDRESS,
        note: 'Update with real NEURO address when available',
      },
      staking: {
        address: stakingAddress,
        tracToken: TRAC_TOKEN_ADDRESS,
        neuroToken: NEURO_TOKEN_ADDRESS,
      },
    },
  };

  fs.writeFileSync(
    './deployment-mainnet.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log('💾 Deployment info saved to: deployment-mainnet.json\n');

  console.log('🎉 DEPLOYMENT COMPLETE!\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:');
    console.error(error);
    process.exit(1);
  });

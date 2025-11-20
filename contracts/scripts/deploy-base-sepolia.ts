import { ethers } from 'hardhat';

async function main() {
  console.log('\n🚀 Deploying to Base Sepolia Testnet...\n');

  const [deployer] = await ethers.getSigners();
  console.log('📋 Deploying with account:', deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log('💰 Account balance:', ethers.formatEther(balance), 'ETH\n');

  if (balance < ethers.parseEther('0.01')) {
    console.log('⚠️  WARNING: Low ETH balance. You need ETH for gas fees.');
    console.log('💡 Get Base Sepolia ETH from one of these faucets:');
    console.log('   - https://www.alchemy.com/faucets/base-sepolia');
    console.log('   - https://docs.base.org/docs/tools/network-faucets\n');
  }

  // Official TRAC Token Address on Base Sepolia (from OriginTrail DKG EVM Module)
  // Source: https://github.com/OriginTrail/dkg-evm-module/blob/main/deployments/base_sepolia_test_contracts.json
  const OFFICIAL_TRAC_ADDRESS = '0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9';

  const TRAC_TOKEN_ADDRESS = process.env.BASE_SEPOLIA_TRAC_ADDRESS || OFFICIAL_TRAC_ADDRESS;

  console.log('📌 Using Official TRAC Token:', TRAC_TOKEN_ADDRESS);
  console.log('   Source: OriginTrail DKG EVM Module (Base Sepolia Testnet)');
  console.log('   Get TRAC: https://discord.gg/origintrail (#faucet-bot)\n');

  return deployStakingContract(TRAC_TOKEN_ADDRESS);
}

async function deployStakingContract(tracTokenAddress: string) {
  console.log('📌 Token Configuration:');
  console.log('   TRAC Token:', tracTokenAddress);
  console.log('   ETH (native): 0x0000000000000000000000000000000000000000');
  console.log('   Explorer: https://sepolia.basescan.org/token/' + tracTokenAddress + '\n');

  console.log('📦 Deploying ReputationStaking contract...');
  const ReputationStaking = await ethers.getContractFactory('ReputationStaking');

  const staking = await ReputationStaking.deploy(
    tracTokenAddress,
    ethers.ZeroAddress // Using native ETH for Base Sepolia
  );

  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();

  console.log('✅ ReputationStaking deployed to:', stakingAddress);
  console.log('\n📝 Deployment Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Network:              Base Sepolia (Chain ID: 84532)');
  console.log('TRAC Token:          ', tracTokenAddress);
  console.log('ReputationStaking:   ', stakingAddress);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Save addresses to .env.local file
  console.log('💾 Saving deployment addresses...');
  const fs = require('fs');
  const path = require('path');

  const envContent = `
# Base Sepolia Deployment - ${new Date().toISOString()}
VITE_CHAIN_ID=84532
VITE_TRAC_TOKEN_ADDRESS=${tracTokenAddress}
VITE_STAKING_CONTRACT_ADDRESS=${stakingAddress}
VITE_RPC_URL=https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn
`;

  const frontendEnvPath = path.join(__dirname, '../../frontend/.env.local');
  fs.writeFileSync(frontendEnvPath, envContent);
  console.log('✅ Saved to frontend/.env.local\n');

  console.log('🎉 Deployment Complete!\n');
  console.log('📋 Next Steps:');
  console.log('   1. Get TRAC tokens from OriginTrail Discord faucet:');
  console.log('      - Join: https://discord.gg/origintrail');
  console.log('      - Channel: #faucet-bot');
  console.log('      - Your wallet: ' + (await ethers.getSigners())[0].address);
  console.log('\n   2. Add TRAC token to MetaMask:');
  console.log('      - Token Address: ' + tracTokenAddress);
  console.log('      - Symbol: TRAC');
  console.log('      - Decimals: 18');
  console.log('\n   3. Start the frontend and test staking:');
  console.log('      cd ../frontend && npm run dev');
  console.log('      - Open: http://localhost:5173');
  console.log('      - Stake tiers: Bronze (100), Silver (1000), Gold (10000), Platinum (100000)');
  console.log('\n   4. (Optional) Verify contract on BaseScan:');
  console.log(`      npx hardhat verify --network baseSepolia ${stakingAddress} ${tracTokenAddress} ${ethers.ZeroAddress}\n`);

  return staking;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:');
    console.error(error);
    process.exit(1);
  });

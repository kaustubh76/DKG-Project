import { ethers } from 'hardhat';

async function main() {
  console.log('\n🏠 Deploying to Local Hardhat Network...\n');

  const [deployer] = await ethers.getSigners();
  console.log('📋 Deploying with account:', deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log('💰 Account balance:', ethers.formatEther(balance), 'ETH\n');

  // Deploy Mock TRAC Token for local testing
  console.log('📦 Deploying Mock TRAC Token...');
  const MockTRAC = await ethers.getContractFactory('MockERC20');
  const tracToken = await MockTRAC.deploy('TRAC Token', 'TRAC', 18);
  await tracToken.waitForDeployment();
  const tracAddress = await tracToken.getAddress();
  console.log('✅ TRAC Token deployed to:', tracAddress);

  // Mint 1,000,000 TRAC to deployer
  console.log('🪙 Minting 1,000,000 TRAC to deployer...');
  await tracToken.mint(deployer.address, ethers.parseEther('1000000'));
  console.log('✅ Tokens minted!\n');

  // Deploy ReputationStaking
  console.log('📦 Deploying ReputationStaking contract...');
  const ReputationStaking = await ethers.getContractFactory('ReputationStaking');
  const staking = await ReputationStaking.deploy(
    tracAddress,
    ethers.ZeroAddress // Native ETH
  );
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log('✅ ReputationStaking deployed to:', stakingAddress);

  console.log('\n📝 Deployment Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Network:              Local Hardhat (localhost:8545)');
  console.log('TRAC Token:          ', tracAddress);
  console.log('ReputationStaking:   ', stakingAddress);
  console.log('Deployer:            ', deployer.address);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Save to frontend .env.local
  const fs = require('fs');
  const path = require('path');

  const envContent = `# Local Development - ${new Date().toISOString()}
VITE_CHAIN_ID=31337
VITE_TRAC_TOKEN_ADDRESS=${tracAddress}
VITE_STAKING_CONTRACT_ADDRESS=${stakingAddress}
VITE_RPC_URL=http://127.0.0.1:8545
VITE_DKG_NODE_URL=http://localhost:8900
`;

  const frontendEnvPath = path.join(__dirname, '../../frontend/.env.local');
  fs.writeFileSync(frontendEnvPath, envContent);
  console.log('💾 Saved to frontend/.env.local\n');

  console.log('🎉 Local Deployment Complete!\n');
  console.log('📋 Next Steps:');
  console.log('   1. Add TRAC token to MetaMask:');
  console.log('      - Token Address:', tracAddress);
  console.log('      - Symbol: TRAC');
  console.log('      - Decimals: 18');
  console.log('\n   2. Import Hardhat account to MetaMask:');
  console.log('      - Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');
  console.log('      - You have 10,000 ETH and 1,000,000 TRAC!');
  console.log('\n   3. Start the frontend:');
  console.log('      cd ../frontend && npm run dev');
  console.log('      Open: http://localhost:5173');
  console.log('\n   4. Connect MetaMask to Localhost 8545 network');
  console.log('   5. Test staking: Bronze (100), Silver (1000), Gold (10000), Platinum (100000)\n');

  // Return deployed contracts
  return {
    tracToken,
    staking,
    deployer: deployer.address,
  };
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:', error);
    process.exit(1);
  });

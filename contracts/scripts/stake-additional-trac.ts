import { ethers } from 'hardhat';

/**
 * Stake additional TRAC tokens
 *
 * Usage:
 * npx hardhat run scripts/stake-additional-trac.ts --network neuroweb_testnet
 */

const STAKING_CONTRACT = '0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68';
const TRAC_TOKEN = '0xFfFFFFff00000000000000000000000000000001';
const AMOUNT_TO_STAKE = '15000'; // 15,000 TRAC

async function main() {
  console.log('🚀 Staking Additional TRAC Tokens\n');

  // Get signer
  const [signer] = await ethers.getSigners();
  console.log(`Wallet: ${signer.address}`);

  // Get current balance
  const balance = await ethers.provider.getBalance(signer.address);
  console.log(`Balance: ${ethers.formatEther(balance)} ETH\n`);

  // Connect to TRAC token (XC20 precompile)
  const XC20_ABI = [
    'function balanceOf(address) view returns (uint256)',
    'function allowance(address,address) view returns (uint256)',
    'function approve(address,uint256) returns (bool)',
    'function transfer(address,uint256) returns (bool)'
  ];

  const tracToken = new ethers.Contract(
    TRAC_TOKEN,
    XC20_ABI,
    signer
  );

  // Connect to staking contract
  const stakingContract = await ethers.getContractAt(
    'ReputationStakingV2',
    STAKING_CONTRACT,
    signer
  );

  // Check TRAC balance
  const tracBalance = await tracToken.balanceOf(signer.address);
  console.log(`TRAC Balance: ${ethers.formatEther(tracBalance)} TRAC`);

  const amountWei = ethers.parseEther(AMOUNT_TO_STAKE);

  if (tracBalance < amountWei) {
    console.error(`❌ Insufficient TRAC balance. Need ${AMOUNT_TO_STAKE} TRAC, have ${ethers.formatEther(tracBalance)} TRAC`);
    process.exit(1);
  }

  // Check current stake
  console.log('\n📊 Current Stake:');
  const currentStake = await stakingContract.stakes(signer.address);
  console.log(`  Current TRAC: ${ethers.formatEther(currentStake[0])} TRAC`);
  console.log(`  Current Tier: ${currentStake[4]}`);

  // Check allowance
  const allowance = await tracToken.allowance(signer.address, STAKING_CONTRACT);
  console.log(`\nCurrent allowance: ${ethers.formatEther(allowance)} TRAC`);

  // Approve if needed
  if (allowance < amountWei) {
    console.log(`\n📝 Approving ${AMOUNT_TO_STAKE} TRAC...`);
    const approveTx = await tracToken.approve(STAKING_CONTRACT, amountWei);
    console.log(`Approval tx: ${approveTx.hash}`);
    await approveTx.wait();
    console.log('✅ Approval confirmed');
  }

  // Stake TRAC
  console.log(`\n🔒 Staking ${AMOUNT_TO_STAKE} TRAC...`);
  const stakeTx = await stakingContract.stake(amountWei);
  console.log(`Stake tx: ${stakeTx.hash}`);

  const receipt = await stakeTx.wait();
  console.log('✅ Stake confirmed!');

  // Check new stake
  console.log('\n📊 New Stake Status:');
  const newStake = await stakingContract.stakes(signer.address);
  const newTracAmount = newStake[0];
  const newTier = newStake[4];

  console.log(`  Total TRAC Staked: ${ethers.formatEther(newTracAmount)} TRAC`);
  console.log(`  New Tier: ${newTier}`);

  const tierNames = ['None', 'Bronze', 'Silver', 'Gold', 'Platinum'];
  console.log(`  Tier Name: ${tierNames[Number(newTier)]}`);

  // Get multiplier
  const multiplier = await stakingContract.getMultiplier(signer.address);
  console.log(`  Multiplier: ${Number(multiplier) / 100}x`);

  console.log('\n✅ Staking complete!');
  console.log(`\nView on explorer: https://neuroweb-testnet.subscan.io/tx/${stakeTx.hash}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

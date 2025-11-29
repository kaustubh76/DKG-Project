import { ethers } from 'hardhat';

/**
 * Simple direct staking - assumes TRAC approval already exists
 */

const STAKING_CONTRACT = '0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68';
const AMOUNT_TO_STAKE = '15000'; // 15,000 TRAC

async function main() {
  console.log('🔒 Staking Additional TRAC\n');

  const [signer] = await ethers.getSigners();
  console.log(`Wallet: ${signer.address}\n`);

  // Connect to staking contract
  const stakingContract = await ethers.getContractAt(
    'ReputationStakingV2',
    STAKING_CONTRACT,
    signer
  );

  // Check current stake
  console.log('📊 Current Stake:');
  const currentStake = await stakingContract.stakes(signer.address);
  console.log(`  TRAC: ${ethers.formatEther(currentStake[0])}`);
  console.log(`  Tier: ${currentStake[4]}\n`);

  // Stake additional TRAC
  const amountWei = ethers.parseEther(AMOUNT_TO_STAKE);

  console.log(`Staking ${AMOUNT_TO_STAKE} TRAC...\n`);

  try {
    const tx = await stakingContract.stake(amountWei, {
      gasLimit: 500000
    });

    console.log(`Transaction: ${tx.hash}`);
    console.log('Waiting for confirmation...\n');

    const receipt = await tx.wait();

    if (receipt.status === 1) {
      console.log('✅ Stake successful!\n');

      // Check new stake
      const newStake = await stakingContract.stakes(signer.address);
      const tierNames = ['None', 'Bronze', 'Silver', 'Gold', 'Platinum'];

      console.log('📊 New Stake Status:');
      console.log(`  Total TRAC: ${ethers.formatEther(newStake[0])}`);
      console.log(`  Tier: ${tierNames[Number(newStake[4])]}`);

      const multiplier = await stakingContract.getMultiplier(signer.address);
      console.log(`  Multiplier: ${Number(multiplier) / 100}x`);

      console.log(`\n🔗 View on explorer:`);
      console.log(`https://neuroweb-testnet.subscan.io/tx/${tx.hash}`);
    } else {
      console.log('❌ Transaction failed');
    }
  } catch (error: any) {
    console.error('\n❌ Error staking:', error.message || error);

    if (error.message?.includes('insufficient allowance')) {
      console.log('\n💡 Tip: You may need to approve TRAC tokens first.');
      console.log('The TRAC token on NeuroWeb uses XC20 precompile.');
      console.log('Try approving through the NeuroWeb UI or Polkadot.js apps.');
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

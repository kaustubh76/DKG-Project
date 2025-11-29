import { ethers } from 'hardhat';

/**
 * Stake ALL remaining TRAC tokens to maximize reputation
 */

const STAKING_CONTRACT = '0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68';
const TRAC_TOKEN = '0xFfFFFFff00000000000000000000000000000001';

async function main() {
  console.log('🔒 Staking ALL Remaining TRAC\n');

  const [signer] = await ethers.getSigners();
  console.log(`Wallet: ${signer.address}\n`);

  // Connect to TRAC token
  const tracToken = await ethers.getContractAt(
    ['function balanceOf(address) view returns (uint256)'],
    TRAC_TOKEN,
    signer
  );

  // Connect to staking contract
  const stakingContract = await ethers.getContractAt(
    'ReputationStakingV2',
    STAKING_CONTRACT,
    signer
  );

  // Get current balance
  const tracBalance = await tracToken.balanceOf(signer.address);
  const tracAmount = ethers.formatEther(tracBalance);

  console.log(`💰 Available TRAC: ${tracAmount} TRAC`);

  if (tracBalance === 0n) {
    console.log('✅ No TRAC to stake - all tokens already staked!');
    process.exit(0);
  }

  // Check current stake
  console.log('\n📊 Current Stake:');
  const currentStake = await stakingContract.stakes(signer.address);
  console.log(`  Current TRAC: ${ethers.formatEther(currentStake[0])}`);
  console.log(`  Current Tier: ${currentStake[4]}\n`);

  // Stake ALL remaining TRAC
  console.log(`Staking ${tracAmount} TRAC...`);
  console.log('This will take about 30-60 seconds...\n');

  try {
    const tx = await stakingContract.stake(tracBalance, {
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

      console.log(`\n🎯 Next: Test your updated reputation score in MCP tools!`);
    } else {
      console.log('❌ Transaction failed');
    }
  } catch (error: any) {
    console.error('\n❌ Error staking:', error.message || error);

    if (error.message?.includes('insufficient allowance')) {
      console.log('\n💡 Tip: You may need to approve TRAC tokens first.');
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

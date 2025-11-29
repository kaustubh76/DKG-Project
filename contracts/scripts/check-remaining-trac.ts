import { ethers } from 'hardhat';

async function main() {
  const [signer] = await ethers.getSigners();
  console.log(`\n📊 Checking TRAC Balance for ${signer.address}\n`);

  // TRAC token (XC20 precompile)
  const tracToken = await ethers.getContractAt(
    ['function balanceOf(address) view returns (uint256)'],
    '0xFfFFFFff00000000000000000000000000000001',
    signer
  );

  // Staking contract
  const stakingContract = await ethers.getContractAt(
    'ReputationStakingV2',
    '0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68',
    signer
  );

  const tracBalance = await tracToken.balanceOf(signer.address);
  const stake = await stakingContract.stakes(signer.address);

  const tierNames = ['None', 'Bronze', 'Silver', 'Gold', 'Platinum'];

  console.log(`💰 TRAC Balance (Wallet): ${ethers.formatEther(tracBalance)} TRAC`);
  console.log(`🔒 TRAC Staked: ${ethers.formatEther(stake[0])} TRAC`);
  console.log(`🏆 Current Tier: ${tierNames[Number(stake[4])]}`);
  console.log(`\n📈 Remaining Unstaked: ${ethers.formatEther(tracBalance)} TRAC`);

  if (tracBalance > 0n) {
    console.log(`\n💡 You can stake ${ethers.formatEther(tracBalance)} more TRAC to increase your reputation!`);
  } else {
    console.log(`\n✅ All TRAC tokens are staked!`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

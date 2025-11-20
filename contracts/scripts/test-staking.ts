import { ethers } from "hardhat";

async function main() {
  console.log("🧪 Testing Staking Contract on Sepolia...\n");

  // Get signer
  const [signer] = await ethers.getSigners();
  console.log("Using account:", await signer.getAddress());

  // Contract addresses (UPDATE THESE after deployment)
  const TRAC_ADDRESS = process.env.TRAC_TOKEN_ADDRESS || "";
  const NEURO_ADDRESS = process.env.NEURO_TOKEN_ADDRESS || "";
  const STAKING_ADDRESS = process.env.REPUTATION_STAKING_ADDRESS || "";

  if (!TRAC_ADDRESS || !NEURO_ADDRESS || !STAKING_ADDRESS) {
    console.log("❌ Error: Contract addresses not set in .env");
    console.log("Please update .env with:");
    console.log("  TRAC_TOKEN_ADDRESS=0x...");
    console.log("  NEURO_TOKEN_ADDRESS=0x...");
    console.log("  REPUTATION_STAKING_ADDRESS=0x...");
    process.exit(1);
  }

  // Get contract instances
  const tracToken = await ethers.getContractAt("MockERC20", TRAC_ADDRESS);
  const neuroToken = await ethers.getContractAt("MockERC20", NEURO_ADDRESS);
  const staking = await ethers.getContractAt("ReputationStaking", STAKING_ADDRESS);

  console.log("\n📋 Contract Addresses:");
  console.log("  TRAC Token:", TRAC_ADDRESS);
  console.log("  NEURO Token:", NEURO_ADDRESS);
  console.log("  Staking:", STAKING_ADDRESS);

  // Check balances
  console.log("\n💰 Token Balances:");
  const tracBalance = await tracToken.balanceOf(await signer.getAddress());
  const neuroBalance = await neuroToken.balanceOf(await signer.getAddress());
  console.log("  TRAC:", ethers.formatEther(tracBalance));
  console.log("  NEURO:", ethers.formatEther(neuroBalance));

  // Check current stake
  console.log("\n📊 Current Stake:");
  const currentStake = await staking.stakes(await signer.getAddress());
  console.log("  TRAC Staked:", ethers.formatEther(currentStake.tracAmount));
  console.log("  NEURO Staked:", ethers.formatEther(currentStake.neuroAmount));
  console.log("  Tier:", currentStake.tier);

  // Test staking if not already staked
  if (currentStake.tracAmount === 0n) {
    console.log("\n🎯 Testing Staking...");

    const stakeAmount = ethers.parseEther("10000"); // 10,000 TRAC (Silver tier)

    console.log("  Approving TRAC...");
    const approveTx = await tracToken.approve(STAKING_ADDRESS, stakeAmount);
    await approveTx.wait();
    console.log("  ✅ Approved");

    console.log("  Staking 10,000 TRAC...");
    const stakeTx = await staking.stake(stakeAmount, 0);
    const receipt = await stakeTx.wait();
    console.log("  ✅ Staked!");
    console.log("  Transaction:", `https://sepolia.etherscan.io/tx/${receipt?.hash}`);

    // Check updated stake
    const newStake = await staking.stakes(await signer.getAddress());
    console.log("\n📊 Updated Stake:");
    console.log("  TRAC Staked:", ethers.formatEther(newStake.tracAmount));
    console.log("  Tier:", newStake.tier, "(2 = Silver)");
    console.log("  Staked At:", new Date(Number(newStake.stakedAt) * 1000).toLocaleString());
    console.log("  Unlocks At:", new Date(Number(newStake.unlockedAt) * 1000).toLocaleString());
  } else {
    console.log("\n✅ Already staked!");
  }

  // Check global stats
  console.log("\n🌍 Global Stats:");
  const totalTracStaked = await staking.totalTracStaked();
  const totalNeuroStaked = await staking.totalNeuroStaked();
  const totalStakers = await staking.totalStakers();
  console.log("  Total TRAC Staked:", ethers.formatEther(totalTracStaked));
  console.log("  Total NEURO Staked:", ethers.formatEther(totalNeuroStaked));
  console.log("  Total Stakers:", totalStakers.toString());

  console.log("\n🎉 Test complete!");
  console.log("\n🔗 View on Etherscan:");
  console.log("  Staking Contract:", `https://sepolia.etherscan.io/address/${STAKING_ADDRESS}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

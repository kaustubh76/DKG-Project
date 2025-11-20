import { ethers } from "hardhat";

const STAKING_ABI = [
  "function stakes(address account) view returns (uint256 tracAmount, uint256 neuroAmount, uint256 stakedAt, uint256 unlockedAt, uint8 tier, uint256 reputationBoost, bool isSlashed)",
  "function totalTracStaked() view returns (uint256)",
  "function totalStakers() view returns (uint256)"
];

async function main() {
  console.log("🔍 Verifying Stake on NeuroWeb Testnet...\n");

  const provider = new ethers.JsonRpcProvider(
    process.env.TESTNET_RPC_URL || "https://lofar-testnet.origin-trail.network"
  );

  const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
  if (!privateKey) {
    console.error("❌ DEPLOYER_PRIVATE_KEY not set");
    process.exit(1);
  }

  const wallet = new ethers.Wallet(privateKey, provider);
  const stakingAddress = process.env.REPUTATION_STAKING_ADDRESS;

  if (!stakingAddress) {
    console.error("❌ REPUTATION_STAKING_ADDRESS not set");
    process.exit(1);
  }

  console.log("👤 Wallet:", wallet.address);
  console.log("📜 Staking Contract:", stakingAddress);
  console.log();

  const stakingContract = new ethers.Contract(stakingAddress, STAKING_ABI, provider);

  // Get your stake
  console.log("📊 YOUR STAKE:");
  const stake = await stakingContract.stakes(wallet.address);

  console.log("   TRAC Staked:", ethers.formatEther(stake.tracAmount), "TRAC");
  console.log("   NEURO Staked:", ethers.formatEther(stake.neuroAmount), "NEURO");

  const tiers = ["None", "Bronze", "Silver", "Gold", "Platinum"];
  console.log("   Tier:", tiers[Number(stake.tier)] || "Unknown");

  const stakedDate = new Date(Number(stake.stakedAt) * 1000);
  const unlockedDate = new Date(Number(stake.unlockedAt) * 1000);

  console.log("   Staked At:", stakedDate.toLocaleString());
  console.log("   Unlocks At:", unlockedDate.toLocaleString());
  console.log("   Is Slashed:", stake.isSlashed);
  console.log();

  // Get contract totals
  console.log("📈 CONTRACT TOTALS:");
  const totalStaked = await stakingContract.totalTracStaked();
  const totalStakers = await stakingContract.totalStakers();

  console.log("   Total TRAC Staked:", ethers.formatEther(totalStaked), "TRAC");
  console.log("   Total Stakers:", totalStakers.toString());
  console.log();

  if (stake.tracAmount > 0n) {
    console.log("✅ SUCCESS! Your stake is REAL and recorded on-chain!");
    console.log();
    console.log("🔗 Verify on explorer:");
    console.log("   https://neuroweb-testnet.subscan.io/account/" + wallet.address);
  } else {
    console.log("❌ No stake found!");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error.message);
    process.exit(1);
  });

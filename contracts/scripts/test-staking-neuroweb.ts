import { ethers } from "hardhat";

// ERC20 ABI
const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)"
];

// Staking Contract ABI (minimal)
const STAKING_ABI = [
  "function stake(uint256 _tracAmount, uint256 _neuroAmount) external",
  "function stakes(address account) view returns (uint256 tracAmount, uint256 neuroAmount, uint256 stakedAt, uint256 unlockedAt, uint8 tier, uint256 reputationBoost, bool isSlashed)",
  "function BRONZE_THRESHOLD() view returns (uint256)",
  "function SILVER_THRESHOLD() view returns (uint256)",
  "function GOLD_THRESHOLD() view returns (uint256)",
  "function PLATINUM_THRESHOLD() view returns (uint256)"
];

async function main() {
  console.log("🧪 Testing TRAC Staking on NeuroWeb Testnet...\n");

  // Connect to NeuroWeb Testnet
  const provider = new ethers.JsonRpcProvider(
    process.env.TESTNET_RPC_URL || "https://lofar-testnet.origin-trail.network"
  );

  const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
  if (!privateKey) {
    console.error("❌ DEPLOYER_PRIVATE_KEY not set");
    process.exit(1);
  }

  const wallet = new ethers.Wallet(privateKey, provider);
  console.log("👤 Testing with wallet:", wallet.address);
  console.log();

  // Contract addresses
  const tracAddress = process.env.TRAC_TOKEN_ADDRESS || "0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26";
  const stakingAddress = process.env.REPUTATION_STAKING_ADDRESS;

  if (!stakingAddress || stakingAddress === "0x...") {
    console.error("❌ REPUTATION_STAKING_ADDRESS not set in .env");
    console.log("   Run: npx hardhat run scripts/deploy-neuroweb-testnet.ts --network neuroweb-testnet");
    process.exit(1);
  }

  console.log("📜 Contract Addresses:");
  console.log("   TRAC Token:", tracAddress);
  console.log("   Staking Contract:", stakingAddress);
  console.log();

  // Check NEURO balance for gas
  const neuroBalance = await provider.getBalance(wallet.address);
  console.log("💰 NEURO Balance:", ethers.formatEther(neuroBalance), "NEURO");

  if (neuroBalance < ethers.parseEther("0.01")) {
    console.log("⚠️  WARNING: Low NEURO balance for gas fees!");
    console.log("   Get testnet NEURO from: https://faucet.neuroweb.ai");
    console.log("   Continuing anyway (may fail)...");
  }
  console.log();

  // Connect to contracts
  const tracToken = new ethers.Contract(tracAddress, ERC20_ABI, wallet);
  const stakingContract = new ethers.Contract(stakingAddress, STAKING_ABI, wallet);

  // Check TRAC balance
  const tracBalance = await tracToken.balanceOf(wallet.address);
  const decimals = await tracToken.decimals();
  console.log("🪙 TRAC Balance:", ethers.formatUnits(tracBalance, decimals), "TRAC");

  if (tracBalance === 0n) {
    console.error("❌ No TRAC tokens to stake!");
    console.log("   Get testnet TRAC from: https://faucet.neuroweb.ai");
    process.exit(1);
  }
  console.log();

  // Get tier thresholds
  console.log("📊 Staking Tier Thresholds:");
  try {
    const bronze = await stakingContract.BRONZE_THRESHOLD();
    const silver = await stakingContract.SILVER_THRESHOLD();
    const gold = await stakingContract.GOLD_THRESHOLD();
    const platinum = await stakingContract.PLATINUM_THRESHOLD();

    console.log("   Bronze:   ", ethers.formatUnits(bronze, decimals), "TRAC");
    console.log("   Silver:   ", ethers.formatUnits(silver, decimals), "TRAC");
    console.log("   Gold:     ", ethers.formatUnits(gold, decimals), "TRAC");
    console.log("   Platinum: ", ethers.formatUnits(platinum, decimals), "TRAC");
    console.log();
  } catch (error) {
    console.log("   (Unable to fetch thresholds - using defaults)");
    console.log();
  }

  // Check current stake
  console.log("🔍 Checking Current Stake...");
  try {
    const currentStake = await stakingContract.stakes(wallet.address);
    console.log("   TRAC Staked:", ethers.formatUnits(currentStake.tracAmount, decimals), "TRAC");
    console.log("   NEURO Staked:", ethers.formatUnits(currentStake.neuroAmount, decimals), "NEURO");
    console.log("   Current Tier:", getTierName(BigInt(currentStake.tier)));

    if (currentStake.tracAmount > 0n) {
      console.log("   ✅ Already staked!");
      console.log();
      console.log("✨ Staking test complete! You already have an active stake.");
      return;
    }
  } catch (error) {
    console.log("   No existing stake found");
  }
  console.log();

  // Determine stake amount (Bronze tier: 1,000 TRAC minimum!)
  const stakeAmount = ethers.parseUnits("1000", decimals);
  console.log("💎 Attempting to stake:", ethers.formatUnits(stakeAmount, decimals), "TRAC");
  console.log("   Target Tier: Bronze (minimum 1,000 TRAC)");
  console.log();

  // Check allowance
  console.log("🔐 Checking Token Approval...");
  const currentAllowance = await tracToken.allowance(wallet.address, stakingAddress);
  console.log("   Current Allowance:", ethers.formatUnits(currentAllowance, decimals), "TRAC");

  if (currentAllowance < stakeAmount) {
    console.log("   ⚠️  Need to approve tokens first");
    console.log();
    console.log("📝 Step 1: Approving TRAC tokens...");

    try {
      const approveTx = await tracToken.approve(stakingAddress, stakeAmount);
      console.log("   Transaction Hash:", approveTx.hash);
      console.log("   ⏳ Waiting for confirmation...");

      const receipt = await approveTx.wait();
      console.log("   ✅ Approved!", receipt?.blockNumber ? `Block ${receipt.blockNumber}` : "");
      console.log();
    } catch (error: any) {
      console.error("   ❌ Approval failed:", error.message);
      if (error.message.includes("insufficient funds")) {
        console.log("   💡 You need more NEURO for gas fees");
        console.log("      Get from: https://faucet.neuroweb.ai");
      }
      process.exit(1);
    }
  } else {
    console.log("   ✅ Already approved");
    console.log();
  }

  // Stake tokens
  console.log("📝 Step 2: Staking TRAC tokens...");
  try {
    // stake(uint256 _tracAmount, uint256 _neuroAmount)
    const stakeTx = await stakingContract.stake(stakeAmount, 0); // 0 NEURO for now
    console.log("   Transaction Hash:", stakeTx.hash);
    console.log("   ⏳ Waiting for confirmation...");

    const receipt = await stakeTx.wait();
    console.log("   ✅ Staked!", receipt?.blockNumber ? `Block ${receipt.blockNumber}` : "");
    console.log();
  } catch (error: any) {
    console.error("   ❌ Staking failed:", error.message);
    if (error.message.includes("insufficient funds")) {
      console.log("   💡 You need more NEURO for gas fees");
      console.log("      Get from: https://faucet.neuroweb.ai");
    } else if (error.message.includes("Minimum stake not met")) {
      console.log("   💡 Minimum stake is 1,000 TRAC for Bronze tier");
    }
    process.exit(1);
  }

  // Verify stake
  console.log("✅ Verifying Stake...");
  try {
    const finalStake = await stakingContract.stakes(wallet.address);
    console.log("   TRAC Staked:", ethers.formatUnits(finalStake.tracAmount, decimals), "TRAC");
    console.log("   NEURO Staked:", ethers.formatUnits(finalStake.neuroAmount, decimals), "NEURO");
    console.log("   Tier:", getTierName(BigInt(finalStake.tier)));
    console.log("   Staked At: Block", finalStake.stakedAt.toString());
    console.log("   Unlocks At:", new Date(Number(finalStake.unlockedAt) * 1000).toLocaleString());
    console.log();

    console.log("🎉 SUCCESS! Staking test complete!");
    console.log();
    console.log("📊 Summary:");
    console.log("   ✅ TRAC tokens approved");
    console.log("   ✅ Tokens staked successfully");
    console.log("   ✅ Tier assigned:", getTierName(BigInt(finalStake.tier)));
    console.log("   📍 Stake locked for 30 days");
    console.log();
    console.log("🔗 View on Explorer:");
    console.log("   https://neuroweb-testnet.subscan.io/account/" + wallet.address);
  } catch (error) {
    console.error("   ❌ Verification failed:", error);
  }
}

function getTierName(tier: bigint): string {
  const tierNum = Number(tier);
  const tiers = ["None", "Bronze", "Silver", "Gold", "Platinum"];
  return tiers[tierNum] || "Unknown";
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });

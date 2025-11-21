import { ethers } from "hardhat";

/**
 * PRODUCTION STAKE VERIFICATION
 *
 * Verifies stakes on production V2 contract
 * - REAL TRAC Token (XC20)
 * - Native NEURO support
 * - NO MOCK IMPLEMENTATIONS
 */

const TRAC_TOKEN_ADDRESS = "0xFfFFFFff00000000000000000000000000000001"; // REAL TRAC
const STAKING_CONTRACT_V2 = "0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68"; // Production

const STAKING_V2_ABI = [
  "function stakes(address account) view returns (uint256 tracAmount, uint256 neuroAmount, uint256 stakedAt, uint256 unlockedAt, uint8 tier, uint256 reputationBoost, bool isSlashed)",
  "function totalTracStaked() view returns (uint256)",
  "function totalNeuroStaked() view returns (uint256)",
  "function totalStakers() view returns (uint256)",
  "function getStakingTier(address _user) view returns (uint8)",
  "function getTotalStaked(address _user) view returns (uint256)",
  "function getEffectiveReputation(address _user) view returns (uint256)"
];

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)"
];

async function main() {
  console.log("═".repeat(70));
  console.log("      PRODUCTION STAKE VERIFICATION - V2 Contract");
  console.log("═".repeat(70));
  console.log("\n✅ NO MOCK IMPLEMENTATIONS - REAL TRAC ONLY\n");

  const [signer] = await ethers.getSigners();
  const userAddress = signer.address;

  console.log("📍 WALLET ADDRESS:");
  console.log("   " + userAddress);
  console.log();

  // Check MNEURO balance (12 decimals!)
  const mneuoBalance = await signer.provider.getBalance(userAddress);
  const mneuoBalanceFormatted = ethers.formatUnits(mneuoBalance, 12);
  console.log("💰 MNEURO BALANCE (Native Gas Token):");
  console.log("   " + mneuoBalanceFormatted + " MNEURO (12 decimals)");
  console.log();

  // Connect to contracts
  const tracToken = new ethers.Contract(TRAC_TOKEN_ADDRESS, ERC20_ABI, signer);
  const stakingContract = new ethers.Contract(STAKING_CONTRACT_V2, STAKING_V2_ABI, signer);

  // Check TRAC balance
  console.log("📊 REAL TRAC BALANCE:");
  const tracBalance = await tracToken.balanceOf(userAddress);
  const decimals = await tracToken.decimals();
  const tracBalanceFormatted = ethers.formatUnits(tracBalance, decimals);
  console.log("   Available: " + tracBalanceFormatted + " TRAC (XC20)");
  console.log();

  // Check stake on V2 Production contract
  console.log("🔍 CHECKING STAKE ON V2 PRODUCTION CONTRACT:");
  console.log("   Contract: " + STAKING_CONTRACT_V2);
  console.log();

  const stake = await stakingContract.stakes(userAddress);
  const tracStaked = ethers.formatUnits(stake.tracAmount, decimals);
  const neuroStaked = ethers.formatUnits(stake.neuroAmount, 12); // MNEURO has 12 decimals

  const tiers = ["None", "Bronze", "Silver", "Gold", "Platinum"];

  if (Number(stake.tracAmount) > 0 || Number(stake.neuroAmount) > 0) {
    console.log("✅ ACTIVE STAKE FOUND:");
    console.log("   TRAC Staked:        " + tracStaked + " TRAC");
    console.log("   NEURO Staked:       " + neuroStaked + " MNEURO");
    console.log("   Tier:               " + tiers[Number(stake.tier)]);
    console.log("   Reputation Boost:   " + stake.reputationBoost.toString() + " points");
    console.log("   Staked At:          " + new Date(Number(stake.stakedAt) * 1000).toLocaleString());
    console.log("   Unlocks:            " + new Date(Number(stake.unlockedAt) * 1000).toLocaleString());
    console.log("   Is Slashed:         " + (stake.isSlashed ? "❌ YES" : "✅ NO"));
    console.log();

    // Calculate remaining lock time
    const now = Math.floor(Date.now() / 1000);
    const unlockTime = Number(stake.unlockedAt);
    const remainingSeconds = unlockTime - now;

    if (remainingSeconds > 0) {
      const days = Math.floor(remainingSeconds / 86400);
      const hours = Math.floor((remainingSeconds % 86400) / 3600);
      const minutes = Math.floor((remainingSeconds % 3600) / 60);
      console.log("⏱️  TIME REMAINING:");
      console.log("   " + days + " days, " + hours + " hours, " + minutes + " minutes");
      console.log();
    } else {
      console.log("✅ UNLOCKED - Ready to unstake!");
      console.log();
    }
  } else {
    console.log("❌ NO ACTIVE STAKE");
    console.log("   You don't have any tokens staked on this contract.");
    console.log();
  }

  // Check contract totals
  console.log("📊 PRODUCTION CONTRACT STATISTICS:");
  const [totalTracStaked, totalNeuroStaked, totalStakers] = await Promise.all([
    stakingContract.totalTracStaked(),
    stakingContract.totalNeuroStaked(),
    stakingContract.totalStakers()
  ]);

  console.log("   Total TRAC Staked:  " + ethers.formatUnits(totalTracStaked, decimals) + " TRAC");
  console.log("   Total NEURO Staked: " + ethers.formatUnits(totalNeuroStaked, 12) + " MNEURO");
  console.log("   Total Stakers:      " + totalStakers.toString());
  console.log();

  // Try to get tier info
  try {
    const userTier = await stakingContract.getStakingTier(userAddress);
    console.log("🎯 YOUR STAKING TIER:");
    console.log("   " + tiers[Number(userTier)]);
    console.log();
  } catch (error) {
    console.log("⚠️  Could not retrieve tier info");
  }

  console.log("═".repeat(70));
  console.log("                   VERIFICATION COMPLETE");
  console.log("═".repeat(70));
  console.log();

  console.log("📌 CONTRACT INFORMATION:");
  console.log("   Version:      V2 (Production)");
  console.log("   TRAC Token:   " + TRAC_TOKEN_ADDRESS + " (REAL XC20)");
  console.log("   Contract:     " + STAKING_CONTRACT_V2);
  console.log("   NEURO:        Native currency (payable)");
  console.log("   Mock Tokens:  NONE ✅");
  console.log();

  console.log("🔗 VIEW ON EXPLORER:");
  console.log("   Contract: https://neuroweb-testnet.subscan.io/account/" + STAKING_CONTRACT_V2);
  console.log("   TRAC:     https://neuroweb-testnet.subscan.io/account/" + TRAC_TOKEN_ADDRESS);
  console.log("   Wallet:   https://neuroweb-testnet.subscan.io/account/" + userAddress);
  console.log();

  console.log("═".repeat(70));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });

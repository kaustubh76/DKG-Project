import { ethers } from "hardhat";

const TRAC_TOKEN_ADDRESS = "0xFfFFFFff00000000000000000000000000000001";
const STAKING_CONTRACT_ADDRESS = "0x2EE0A35b1a39f17a57A034203617f01E81F62020";

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function decimals() view returns (uint8)"
];

const STAKING_ABI = [
  "function stake(uint256 _tracAmount, uint256 _neuroAmount) external",
  "function stakes(address account) view returns (uint256 tracAmount, uint256 neuroAmount, uint256 stakedAt, uint256 unlockedAt, uint8 tier, uint256 reputationBoost, bool isSlashed)",
  "function totalTracStaked() view returns (uint256)"
];

async function main() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("         STAKING REAL TRAC ON NEUROWEB TESTNET");
  console.log("═══════════════════════════════════════════════════════════\n");

  const [signer] = await ethers.getSigners();
  console.log("📍 WALLET ADDRESS:");
  console.log("   " + signer.address);
  console.log();

  // Check MNEURO balance
  const mneuoBalance = await signer.provider.getBalance(signer.address);
  const mneuoBalanceFormatted = ethers.formatUnits(mneuoBalance, 12); // 12 decimals!
  console.log("💰 MNEURO BALANCE (for gas):");
  console.log("   " + mneuoBalanceFormatted + " MNEURO");
  console.log();

  // Connect to contracts
  const tracToken = new ethers.Contract(TRAC_TOKEN_ADDRESS, ERC20_ABI, signer);
  const stakingContract = new ethers.Contract(STAKING_CONTRACT_ADDRESS, STAKING_ABI, signer);

  // Check TRAC balance
  console.log("📊 CHECKING YOUR TRAC BALANCE:");
  const tracBalance = await tracToken.balanceOf(signer.address);
  const decimals = await tracToken.decimals();
  const tracBalanceFormatted = ethers.formatUnits(tracBalance, decimals);

  console.log("   TRAC Balance: " + tracBalanceFormatted + " TRAC");
  console.log();

  // Check current stake
  console.log("🔍 CHECKING CURRENT STAKE:");
  const currentStake = await stakingContract.stakes(signer.address);
  const currentStakeFormatted = ethers.formatUnits(currentStake.tracAmount, decimals);
  console.log("   Currently Staked: " + currentStakeFormatted + " TRAC");

  const tiers = ["None", "Bronze", "Silver", "Gold", "Platinum"];
  if (Number(currentStake.tracAmount) > 0) {
    console.log("   Current Tier: " + tiers[Number(currentStake.tier)]);
    console.log("   Unlocks: " + new Date(Number(currentStake.unlockedAt) * 1000).toLocaleString());
  } else {
    console.log("   No active stake");
  }
  console.log();

  // Determine stake amount based on available TRAC
  const availableTrac = parseFloat(tracBalanceFormatted);
  let stakeAmount: string;
  let stakeTier: string;

  if (availableTrac >= 100000) {
    stakeAmount = "100000"; // Gold tier - 100k TRAC
    stakeTier = "Gold (100,000 TRAC) - 1.5x multiplier! 🏆";
  } else if (availableTrac >= 10000) {
    stakeAmount = "10000"; // Silver tier - 10k TRAC
    stakeTier = "Silver (10,000 TRAC) - 1.25x multiplier";
  } else if (availableTrac >= 1000) {
    stakeAmount = "1000"; // Bronze tier - 1k TRAC
    stakeTier = "Bronze (1,000 TRAC) - 1.1x multiplier";
  } else {
    console.log("❌ ERROR: Insufficient TRAC balance");
    console.log("   You need at least 1,000 TRAC to stake");
    console.log("   Your balance: " + availableTrac + " TRAC");
    process.exit(1);
  }

  console.log("🎯 STAKING PLAN:");
  console.log("   Amount: " + stakeAmount + " TRAC");
  console.log("   Tier: " + stakeTier);
  console.log("   Lock Period: 30 days");
  console.log();

  const stakeAmountWei = ethers.parseUnits(stakeAmount, decimals);

  // Check allowance
  console.log("🔐 CHECKING TOKEN ALLOWANCE:");
  const allowance = await tracToken.allowance(signer.address, STAKING_CONTRACT_ADDRESS);
  console.log("   Current Allowance: " + ethers.formatUnits(allowance, decimals) + " TRAC");
  console.log();

  if (allowance < stakeAmountWei) {
    console.log("📝 APPROVING TRAC TOKEN...");
    console.log("   Approving " + stakeAmount + " TRAC for staking contract");

    const approveTx = await tracToken.approve(STAKING_CONTRACT_ADDRESS, stakeAmountWei);
    console.log("   Transaction Hash: " + approveTx.hash);
    console.log("   Waiting for confirmation...");

    await approveTx.wait();
    console.log("   ✅ Approved!");
    console.log();
  } else {
    console.log("✅ Already approved!");
    console.log();
  }

  // Stake tokens
  console.log("🔒 STAKING " + stakeAmount + " REAL TRAC TOKENS...");
  console.log("   Contract: " + STAKING_CONTRACT_ADDRESS);
  console.log("   TRAC Amount: " + stakeAmount);
  console.log("   NEURO Amount: 0 (not staking NEURO)");
  console.log();

  try {
    const stakeTx = await stakingContract.stake(stakeAmountWei, 0); // 0 NEURO
    console.log("   Transaction Hash: " + stakeTx.hash);
    console.log("   Waiting for confirmation...");

    const receipt = await stakeTx.wait();
    console.log("   ✅ CONFIRMED!");
    console.log("   Block: " + receipt.blockNumber);
    console.log("   Gas Used: " + receipt.gasUsed.toString());
    console.log();

    // Verify stake
    console.log("═══════════════════════════════════════════════════════════");
    console.log("               STAKING SUCCESSFUL! 🎉");
    console.log("═══════════════════════════════════════════════════════════\n");

    const newStake = await stakingContract.stakes(signer.address);
    const newStakeFormatted = ethers.formatUnits(newStake.tracAmount, decimals);

    console.log("✅ YOUR NEW STAKE:");
    console.log("   Amount: " + newStakeFormatted + " TRAC");
    console.log("   Tier: " + tiers[Number(newStake.tier)]);
    console.log("   Staked At: " + new Date(Number(newStake.stakedAt) * 1000).toLocaleString());
    console.log("   Unlocks: " + new Date(Number(newStake.unlockedAt) * 1000).toLocaleString());
    console.log("   Reputation Boost: " + newStake.reputationBoost.toString());
    console.log();

    // Check new balance
    const newTracBalance = await tracToken.balanceOf(signer.address);
    const newTracBalanceFormatted = ethers.formatUnits(newTracBalance, decimals);
    console.log("💰 UPDATED BALANCES:");
    console.log("   TRAC in Wallet: " + newTracBalanceFormatted + " TRAC");
    console.log("   TRAC Staked: " + newStakeFormatted + " TRAC");
    console.log();

    // Check total staked in contract
    const totalStaked = await stakingContract.totalTracStaked();
    const totalStakedFormatted = ethers.formatUnits(totalStaked, decimals);
    console.log("📊 TOTAL CONTRACT STATS:");
    console.log("   Total TRAC Staked: " + totalStakedFormatted + " TRAC");
    console.log();

    console.log("🔗 VIEW ON EXPLORER:");
    console.log("   Transaction: https://neuroweb-testnet.subscan.io/extrinsic/" + receipt.hash);
    console.log("   Your Account: https://neuroweb-testnet.subscan.io/account/" + signer.address);
    console.log("   Staking Contract: https://neuroweb-testnet.subscan.io/account/" + STAKING_CONTRACT_ADDRESS);
    console.log();

    console.log("═══════════════════════════════════════════════════════════");
    console.log("                     SUCCESS! 🚀");
    console.log("═══════════════════════════════════════════════════════════");
    console.log();
    console.log("✅ You successfully staked " + stakeAmount + " REAL TRAC tokens!");
    console.log("✅ Your reputation tier: " + tiers[Number(newStake.tier)]);
    console.log("✅ Tokens will be unlocked in 30 days");
    console.log();
    console.log("💡 NEXT STEPS:");
    console.log("   1. Check your stake status in the frontend");
    console.log("   2. Earn reputation boosts from your staking tier");
    console.log("   3. Unstake after 30 days to get your TRAC back");
    console.log();

  } catch (error: any) {
    console.log();
    console.log("═══════════════════════════════════════════════════════════");
    console.log("                   STAKING FAILED");
    console.log("═══════════════════════════════════════════════════════════");
    console.log();
    console.log("❌ ERROR:");
    console.log("   " + error.message);
    console.log();

    if (error.message.includes("Minimum stake not met")) {
      console.log("💡 REASON: Minimum stake amount is 1,000 TRAC");
    } else if (error.message.includes("insufficient allowance")) {
      console.log("💡 REASON: Token approval failed or insufficient");
    } else if (error.message.includes("transfer amount exceeds balance")) {
      console.log("💡 REASON: Insufficient TRAC balance");
    }

    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });

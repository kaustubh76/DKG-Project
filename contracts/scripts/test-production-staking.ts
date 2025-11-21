import { ethers } from "hardhat";

/**
 * PRODUCTION STAKING TEST
 *
 * Tests staking with:
 * - REAL TRAC Token (XC20)
 * - Native NEURO (optional)
 * - ReputationStakingV2 contract
 *
 * NO MOCK IMPLEMENTATIONS
 */

const TRAC_TOKEN_ADDRESS = "0xFfFFFFff00000000000000000000000000000001";
const STAKING_CONTRACT_ADDRESS = "0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68"; // V2 Production

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function decimals() view returns (uint8)"
];

const STAKING_V2_ABI = [
  "function stake(uint256 _tracAmount) external payable",
  "function stakes(address account) view returns (uint256 tracAmount, uint256 neuroAmount, uint256 stakedAt, uint256 unlockedAt, uint8 tier, uint256 reputationBoost, bool isSlashed)",
  "function totalTracStaked() view returns (uint256)",
  "function totalNeuroStaked() view returns (uint256)"
];

async function main() {
  console.log("═".repeat(70));
  console.log("         PRODUCTION STAKING TEST - NeuroWeb Testnet");
  console.log("═".repeat(70));
  console.log("\n✅ NO MOCK TOKENS - REAL IMPLEMENTATIONS ONLY\n");

  const [signer] = await ethers.getSigners();
  console.log("📍 WALLET ADDRESS:");
  console.log("   " + signer.address);
  console.log();

  // Check MNEURO balance (12 decimals!)
  const mneuoBalance = await signer.provider.getBalance(signer.address);
  const mneuoBalanceFormatted = ethers.formatUnits(mneuoBalance, 12);
  console.log("💰 MNEURO BALANCE (for gas):");
  console.log("   " + mneuoBalanceFormatted + " MNEURO");
  console.log();

  // Connect to contracts
  const tracToken = new ethers.Contract(TRAC_TOKEN_ADDRESS, ERC20_ABI, signer);
  const stakingContract = new ethers.Contract(STAKING_CONTRACT_ADDRESS, STAKING_V2_ABI, signer);

  // Check TRAC balance
  console.log("📊 CHECKING YOUR TRAC BALANCE:");
  const tracBalance = await tracToken.balanceOf(signer.address);
  const decimals = await tracToken.decimals();
  const tracBalanceFormatted = ethers.formatUnits(tracBalance, decimals);

  console.log("   TRAC Balance: " + tracBalanceFormatted + " TRAC (REAL XC20)");
  console.log();

  // Check current stake
  console.log("🔍 CHECKING CURRENT STAKE:");
  const currentStake = await stakingContract.stakes(signer.address);
  const currentTracStaked = ethers.formatUnits(currentStake.tracAmount, decimals);
  const currentNeuroStaked = ethers.formatUnits(currentStake.neuroAmount, 12); // MNEURO has 12 decimals

  console.log("   Currently Staked TRAC: " + currentTracStaked + " TRAC");
  console.log("   Currently Staked NEURO: " + currentNeuroStaked + " MNEURO");

  const tiers = ["None", "Bronze", "Silver", "Gold", "Platinum"];
  if (Number(currentStake.tracAmount) > 0) {
    console.log("   Current Tier: " + tiers[Number(currentStake.tier)]);
    console.log("   Unlocks: " + new Date(Number(currentStake.unlockedAt) * 1000).toLocaleString());
  } else {
    console.log("   No active stake");
  }
  console.log();

  // Determine stake amount
  const availableTrac = parseFloat(tracBalanceFormatted);
  let stakeAmount: string;
  let stakeTier: string;

  if (availableTrac >= 10000) {
    stakeAmount = "10000"; // Silver tier
    stakeTier = "Silver (10,000 TRAC) - 1.25x multiplier";
  } else if (availableTrac >= 1000) {
    stakeAmount = "1000"; // Bronze tier
    stakeTier = "Bronze (1,000 TRAC) - 1.1x multiplier";
  } else {
    console.log("❌ ERROR: Insufficient TRAC balance");
    console.log("   You need at least 1,000 TRAC to stake");
    console.log("   Your balance: " + availableTrac + " TRAC");
    process.exit(1);
  }

  console.log("🎯 STAKING PLAN:");
  console.log("   TRAC Amount: " + stakeAmount + " TRAC");
  console.log("   NEURO Amount: 0 MNEURO (optional - can add via msg.value)");
  console.log("   Tier: " + stakeTier);
  console.log("   Lock Period: 30 days");
  console.log("   Contract: V2 Production (NO MOCKS)");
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

  // Stake tokens (V2 contract takes single parameter + optional msg.value)
  console.log("🔒 STAKING " + stakeAmount + " REAL TRAC TOKENS...");
  console.log("   Contract: " + STAKING_CONTRACT_ADDRESS + " (V2 Production)");
  console.log("   TRAC Amount: " + stakeAmount);
  console.log("   NEURO Amount: 0 (not sending native NEURO this time)");
  console.log();

  try {
    // V2 contract: stake(uint256 _tracAmount) payable
    const stakeTx = await stakingContract.stake(stakeAmountWei, { value: 0 });
    console.log("   Transaction Hash: " + stakeTx.hash);
    console.log("   Waiting for confirmation...");

    const receipt = await stakeTx.wait();
    console.log("   ✅ CONFIRMED!");
    console.log("   Block: " + receipt.blockNumber);
    console.log("   Gas Used: " + receipt.gasUsed.toString());
    console.log();

    // Verify stake
    console.log("═".repeat(70));
    console.log("               STAKING SUCCESSFUL! 🎉");
    console.log("═".repeat(70));
    console.log();

    const newStake = await stakingContract.stakes(signer.address);
    const newTracStaked = ethers.formatUnits(newStake.tracAmount, decimals);
    const newNeuroStaked = ethers.formatUnits(newStake.neuroAmount, 12);

    console.log("✅ YOUR NEW STAKE:");
    console.log("   TRAC Amount: " + newTracStaked + " TRAC");
    console.log("   NEURO Amount: " + newNeuroStaked + " MNEURO");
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
    console.log("   TRAC Staked: " + newTracStaked + " TRAC");
    console.log("   NEURO Staked: " + newNeuroStaked + " MNEURO");
    console.log();

    // Check total staked in contract
    const totalTracStaked = await stakingContract.totalTracStaked();
    const totalNeuroStaked = await stakingContract.totalNeuroStaked();
    console.log("📊 TOTAL CONTRACT STATS:");
    console.log("   Total TRAC Staked: " + ethers.formatUnits(totalTracStaked, decimals) + " TRAC");
    console.log("   Total NEURO Staked: " + ethers.formatUnits(totalNeuroStaked, 12) + " MNEURO");
    console.log();

    console.log("🔗 VIEW ON EXPLORER:");
    console.log("   Transaction: https://neuroweb-testnet.subscan.io/extrinsic/" + receipt.hash);
    console.log("   Your Account: https://neuroweb-testnet.subscan.io/account/" + signer.address);
    console.log("   Staking Contract: https://neuroweb-testnet.subscan.io/account/" + STAKING_CONTRACT_ADDRESS);
    console.log();

    console.log("═".repeat(70));
    console.log("                     SUCCESS! 🚀");
    console.log("═".repeat(70));
    console.log();
    console.log("✅ You successfully staked " + stakeAmount + " REAL TRAC tokens!");
    console.log("✅ Using Production Contract V2 (NO MOCKS)");
    console.log("✅ Your reputation tier: " + tiers[Number(newStake.tier)]);
    console.log("✅ Tokens will be unlocked in 30 days");
    console.log();
    console.log("💡 NEXT STEPS:");
    console.log("   1. Check your stake status in the frontend");
    console.log("   2. Optionally stake native NEURO by sending msg.value");
    console.log("   3. Earn reputation boosts from your staking tier");
    console.log("   4. Unstake after 30 days to get your TRAC back");
    console.log();

  } catch (error: any) {
    console.log();
    console.log("═".repeat(70));
    console.log("                   STAKING FAILED");
    console.log("═".repeat(70));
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

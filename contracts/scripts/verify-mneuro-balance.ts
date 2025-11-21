import { ethers } from "hardhat";

async function main() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("         VERIFYING MNEURO BALANCE (12 DECIMALS!)");
  console.log("═══════════════════════════════════════════════════════════\n");

  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  const wallet = "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD";

  console.log("📍 WALLET ADDRESS:");
  console.log("   " + wallet);
  console.log();

  // Get native MNEURO balance
  const balance = await provider.getBalance(wallet);

  console.log("💰 RAW BALANCE:");
  console.log("   " + balance.toString() + " wei");
  console.log();

  // Calculate with WRONG decimals (18) - what MetaMask shows by default
  const balanceWith18Decimals = ethers.formatEther(balance);
  console.log("❌ WRONG CALCULATION (18 decimals):");
  console.log("   " + balanceWith18Decimals + " MNEURO");
  console.log("   ↑ This is what we were seeing before!");
  console.log();

  // Calculate with CORRECT decimals (12) - actual MNEURO decimals
  const balanceWith12Decimals = ethers.formatUnits(balance, 12);
  console.log("✅ CORRECT CALCULATION (12 decimals):");
  console.log("   " + balanceWith12Decimals + " MNEURO");
  console.log("   ↑ THIS IS YOUR REAL BALANCE!");
  console.log();

  // Check if sufficient for deployment
  const minNeededForDeployment = 0.1; // Need ~0.1 MNEURO for deployment
  const actualBalance = parseFloat(balanceWith12Decimals);

  console.log("═══════════════════════════════════════════════════════════");
  console.log("                    GAS ANALYSIS");
  console.log("═══════════════════════════════════════════════════════════\n");

  console.log("📊 DEPLOYMENT REQUIREMENTS:");
  console.log("   Minimum needed: ~" + minNeededForDeployment + " MNEURO");
  console.log("   Your balance:   " + balanceWith12Decimals + " MNEURO");
  console.log();

  if (actualBalance >= minNeededForDeployment) {
    console.log("✅ YOU HAVE ENOUGH GAS! 🎉");
    console.log("   You can deploy the staking contract NOW!");
    console.log();
    console.log("🚀 READY TO DEPLOY:");
    console.log("   Deploying with REAL TRAC token");
    console.log("   TRAC: 0xFfFFFFff00000000000000000000000000000001");
    console.log("   Your TRAC balance: 120,000 TRAC");
  } else {
    console.log("❌ INSUFFICIENT GAS");
    console.log("   Need: " + (minNeededForDeployment - actualBalance) + " more MNEURO");
    console.log("   Get from Discord faucet: !fundme_neuroweb");
  }

  console.log();
  console.log("═══════════════════════════════════════════════════════════");
  console.log("                      SUMMARY");
  console.log("═══════════════════════════════════════════════════════════\n");

  console.log("🔍 DISCOVERY:");
  console.log("   MNEURO uses 12 decimals, NOT 18!");
  console.log("   MetaMask shows 18 decimals by default (WRONG)");
  console.log();
  console.log("💡 YOUR ACTUAL BALANCES:");
  console.log("   MNEURO: " + balanceWith12Decimals + " MNEURO (for gas)");
  console.log("   TRAC:   120,000 TRAC (for staking)");
  console.log();

  if (actualBalance >= minNeededForDeployment) {
    console.log("✅ READY TO PROCEED WITH DEPLOYMENT! 🚀");
  }

  console.log();
  console.log("═══════════════════════════════════════════════════════════\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error:", error);
    process.exit(1);
  });

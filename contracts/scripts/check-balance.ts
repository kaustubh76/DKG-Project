import { ethers } from "hardhat";

async function main() {
  console.log("🔍 Checking Deployer Balance on Sepolia...\n");

  const [deployer] = await ethers.getSigners();
  const address = await deployer.getAddress();
  const balance = await ethers.provider.getBalance(address);

  console.log("Deployer Address:", address);
  console.log("Balance:", ethers.formatEther(balance), "ETH");
  console.log();

  // Check if sufficient balance
  const minRequired = ethers.parseEther("0.05"); // Minimum 0.05 ETH

  if (balance < minRequired) {
    console.log("⚠️  WARNING: Balance is low!");
    console.log("   Recommended: At least 0.1 ETH for deployment");
    console.log("   Get Sepolia ETH from:");
    console.log("   - https://sepoliafaucet.com/");
    console.log("   - https://faucets.chain.link/sepolia");
  } else {
    console.log("✅ Balance is sufficient for deployment");
  }

  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log("\nNetwork:");
  console.log("  Name:", network.name);
  console.log("  Chain ID:", network.chainId.toString());
  console.log("  Block Number:", await ethers.provider.getBlockNumber());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

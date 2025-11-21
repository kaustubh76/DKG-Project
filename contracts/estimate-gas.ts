import { ethers } from "hardhat";

async function main() {
  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY!, provider);
  
  console.log("💰 Current NEURO Balance:", ethers.formatEther(await provider.getBalance(wallet.address)), "NEURO");
  
  // Estimate contract deployment
  const ReputationStaking = await ethers.getContractFactory('ReputationStaking', wallet);
  
  try {
    const deployTx = await ReputationStaking.getDeployTransaction(
      "0xFfFFFFff00000000000000000000000000000001",
      ethers.ZeroAddress
    );
    
    const gasEstimate = await provider.estimateGas(deployTx);
    const gasPrice = (await provider.getFeeData()).gasPrice || 0n;
    const estimatedCost = gasEstimate * gasPrice;
    
    console.log("\n📊 Deployment Cost Estimate:");
    console.log("   Gas needed:", gasEstimate.toString());
    console.log("   Gas price:", ethers.formatUnits(gasPrice, "gwei"), "gwei");
    console.log("   Total cost:", ethers.formatEther(estimatedCost), "NEURO");
    console.log("\n   Need:", ethers.formatEther(estimatedCost), "NEURO");
    console.log("   Have:", ethers.formatEther(await provider.getBalance(wallet.address)), "NEURO");
    
    if (await provider.getBalance(wallet.address) < estimatedCost) {
      const needed = estimatedCost - await provider.getBalance(wallet.address);
      console.log("\n❌ Not enough NEURO!");
      console.log("   Need additional:", ethers.formatEther(needed), "NEURO");
    } else {
      console.log("\n✅ You have enough NEURO!");
    }
  } catch (error: any) {
    console.error("Error:", error.message);
  }
}

main();

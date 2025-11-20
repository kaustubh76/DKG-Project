import { ethers } from "hardhat";

async function main() {
  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  
  // The staking transaction
  const txHash = "0x56026b6a5f9f5e032d17e2c57d4ab942796feb347efb6b773e00a84bf9aebf6f";
  
  console.log("Checking transaction:", txHash);
  const receipt = await provider.getTransactionReceipt(txHash);
  
  if (receipt) {
    console.log("✅ Transaction confirmed!");
    console.log("Block:", receipt.blockNumber);
    console.log("Status:", receipt.status === 1 ? "SUCCESS" : "FAILED");
    console.log("Gas Used:", receipt.gasUsed.toString());
    console.log("From:", receipt.from);
    console.log("To:", receipt.to);
    console.log("\nLogs (events):", receipt.logs.length, "events");
  } else {
    console.log("❌ Transaction not found!");
  }
}

main();

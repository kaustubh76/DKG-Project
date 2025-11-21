import { ethers } from "hardhat";

async function main() {
  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  
  const stakingAddress = "0x8108e615E7858F246F820EAe0844c983eA5e9a12";
  
  const abi = [
    "function tracToken() view returns (address)",
    "function neuroToken() view returns (address)"
  ];
  
  const contract = new ethers.Contract(stakingAddress, abi, provider);
  
  console.log("🔍 Checking Staking Contract Configuration...\n");
  console.log("Contract Address:", stakingAddress);
  
  const tracToken = await contract.tracToken();
  const neuroToken = await contract.neuroToken();
  
  console.log("\n📜 Configured Tokens:");
  console.log("   TRAC Token:", tracToken);
  console.log("   NEURO Token:", neuroToken);
  
  const realTracAddress = "0xFfFFFFff00000000000000000000000000000001";
  
  if (tracToken.toLowerCase() === realTracAddress.toLowerCase()) {
    console.log("\n✅ CONTRACT IS USING REAL TRAC TOKEN!");
    console.log("   You CAN stake your 120,000 REAL TRAC!");
    console.log("   You just need NEURO for gas fees.");
  } else {
    console.log("\n❌ Contract is using a different token:", tracToken);
  }
}

main();

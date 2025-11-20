import { ethers } from "hardhat";

async function main() {
  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  
  console.log("🔍 INVESTIGATING THE TRAC TOKEN...\n");
  
  const tracAddress = "0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26";
  
  // Check contract code
  const code = await provider.getCode(tracAddress);
  console.log("Contract Address:", tracAddress);
  console.log("Has Code:", code !== "0x");
  console.log("Code Length:", code.length, "bytes");
  console.log();
  
  // Get contract details
  const abi = [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function totalSupply() view returns (uint256)",
    "function owner() view returns (address)"
  ];
  
  const token = new ethers.Contract(tracAddress, abi, provider);
  
  try {
    const name = await token.name();
    const symbol = await token.symbol();
    const decimals = await token.decimals();
    const totalSupply = await token.totalSupply();
    
    console.log("📋 TOKEN DETAILS:");
    console.log("   Name:", name);
    console.log("   Symbol:", symbol);
    console.log("   Decimals:", decimals);
    console.log("   Total Supply:", ethers.formatUnits(totalSupply, decimals));
    console.log();
    
    // Try to get owner (if it's an owned/mock contract)
    try {
      const owner = await token.owner();
      console.log("⚠️  CONTRACT HAS OWNER:", owner);
      console.log("   This might be a MOCK/TEST token!");
    } catch (e) {
      console.log("✅ No owner function - might be real TRAC");
    }
    
  } catch (error: any) {
    console.error("Error reading token:", error.message);
  }
  
  console.log();
  console.log("🔗 OFFICIAL TRAC ON NEUROWEB:");
  console.log("   According to OriginTrail docs, TRAC on NeuroWeb testnet should be:");
  console.log("   Check: https://docs.origintrail.io/");
  console.log();
  console.log("❓ IS THIS THE REAL TRAC?");
  console.log("   Need to verify against official OriginTrail documentation");
}

main();

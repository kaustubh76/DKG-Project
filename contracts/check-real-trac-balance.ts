import { ethers } from "hardhat";

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function name() view returns (string)"
];

async function main() {
  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  
  const wallet = "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD";
  
  console.log("═══════════════════════════════════════════════════════");
  console.log("     CHECKING REAL TRAC TOKEN ON NEUROWEB TESTNET");
  console.log("═══════════════════════════════════════════════════════\n");
  
  // REAL TRAC (Official XC20)
  const realTracAddress = "0xFfFFFFff00000000000000000000000000000001";
  console.log("🎯 REAL TRAC TOKEN (Official XC20):");
  console.log("   Address:", realTracAddress);
  
  try {
    const realTrac = new ethers.Contract(realTracAddress, ERC20_ABI, provider);
    const balance = await realTrac.balanceOf(wallet);
    const decimals = await realTrac.decimals();
    const name = await realTrac.name();
    const symbol = await realTrac.symbol();
    
    console.log("   Name:", name);
    console.log("   Symbol:", symbol);
    console.log("   YOUR BALANCE:", ethers.formatUnits(balance, decimals), symbol);
  } catch (error: any) {
    console.log("   ❌ Error:", error.message);
  }
  
  console.log("\n─────────────────────────────────────────────────────\n");
  
  // MOCK TRAC (The one you were using)
  const mockTracAddress = "0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26";
  console.log("❌ MOCK TRAC TOKEN (Test token):");
  console.log("   Address:", mockTracAddress);
  
  try {
    const mockTrac = new ethers.Contract(mockTracAddress, ERC20_ABI, provider);
    const balance = await mockTrac.balanceOf(wallet);
    const decimals = await mockTrac.decimals();
    const name = await mockTrac.name();
    const symbol = await mockTrac.symbol();
    
    console.log("   Name:", name);
    console.log("   Symbol:", symbol);
    console.log("   YOUR BALANCE:", ethers.formatUnits(balance, decimals), symbol);
  } catch (error: any) {
    console.log("   ❌ Error:", error.message);
  }
  
  console.log("\n═══════════════════════════════════════════════════════");
  console.log("                     CONCLUSION");
  console.log("═══════════════════════════════════════════════════════\n");
  
  console.log("You need to:");
  console.log("1. Get REAL TRAC from Discord faucet: !fundme_trac_neuroweb");
  console.log("2. Redeploy staking contract with REAL TRAC address");
  console.log("3. Stake with the REAL TRAC token\n");
}

main();

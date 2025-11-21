import { ethers } from "hardhat";

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)"
];

async function main() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("           VERIFYING REAL TRAC TOKEN ON NEUROWEB");
  console.log("═══════════════════════════════════════════════════════════\n");

  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  const wallet = "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD";
  const REAL_TRAC_ADDRESS = "0xFfFFFFff00000000000000000000000000000001";

  console.log("📍 CHECKING REAL TRAC TOKEN:");
  console.log("   Address:", REAL_TRAC_ADDRESS);
  console.log();

  try {
    const tracToken = new ethers.Contract(REAL_TRAC_ADDRESS, ERC20_ABI, provider);

    // Check if contract exists
    const code = await provider.getCode(REAL_TRAC_ADDRESS);
    console.log("📦 CONTRACT CODE:");
    console.log("   Length:", code.length, "bytes");
    console.log("   Exists:", code !== "0x" ? "✅ YES" : "❌ NO");
    console.log();

    if (code === "0x") {
      console.log("⚠️  WARNING: No contract code at this address!");
      console.log("   This might be a precompile or XC20 token.");
      console.log("   Trying to read token info anyway...");
      console.log();
    }

    // Try to get token info
    try {
      const [name, symbol, decimals, totalSupply] = await Promise.all([
        tracToken.name(),
        tracToken.symbol(),
        tracToken.decimals(),
        tracToken.totalSupply()
      ]);

      console.log("✅ TOKEN INFORMATION:");
      console.log("   Name:", name);
      console.log("   Symbol:", symbol);
      console.log("   Decimals:", decimals);
      console.log("   Total Supply:", ethers.formatUnits(totalSupply, decimals));
      console.log();

      // Check wallet balance
      const balance = await tracToken.balanceOf(wallet);
      console.log("💰 YOUR BALANCE:");
      console.log("   " + ethers.formatUnits(balance, decimals) + " " + symbol);
      console.log();

      console.log("✅ REAL TRAC TOKEN IS VALID! 🎉");
      console.log("   You can use this address for deployment.");

    } catch (error: any) {
      console.log("❌ ERROR READING TOKEN INFO:");
      console.log("   " + error.message);
      console.log();
      console.log("💡 POSSIBLE ISSUE:");
      console.log("   The XC20 token might not be accessible as a standard ERC20.");
      console.log("   You may need to:");
      console.log("   1. Use a different TRAC token address");
      console.log("   2. Deploy a wrapped TRAC token");
      console.log("   3. Use the mock TRAC token for testing");
    }

  } catch (error: any) {
    console.log("❌ ERROR:");
    console.log("   " + error.message);
  }

  console.log();
  console.log("═══════════════════════════════════════════════════════════");
  console.log("                 CHECKING MOCK TRAC TOKEN");
  console.log("═══════════════════════════════════════════════════════════\n");

  const MOCK_TRAC_ADDRESS = "0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26";
  console.log("📍 MOCK TRAC TOKEN:");
  console.log("   Address:", MOCK_TRAC_ADDRESS);
  console.log();

  try {
    const mockToken = new ethers.Contract(MOCK_TRAC_ADDRESS, ERC20_ABI, provider);

    const [name, symbol, decimals, totalSupply] = await Promise.all([
      mockToken.name(),
      mockToken.symbol(),
      mockToken.decimals(),
      mockToken.totalSupply()
    ]);

    console.log("✅ TOKEN INFORMATION:");
    console.log("   Name:", name);
    console.log("   Symbol:", symbol);
    console.log("   Decimals:", decimals);
    console.log("   Total Supply:", ethers.formatUnits(totalSupply, decimals));
    console.log();

    const balance = await mockToken.balanceOf(wallet);
    console.log("💰 YOUR BALANCE:");
    console.log("   " + ethers.formatUnits(balance, decimals) + " " + symbol);
    console.log();

    console.log("✅ MOCK TRAC TOKEN IS WORKING!");
    console.log("   This is a test token you deployed.");

  } catch (error: any) {
    console.log("❌ ERROR READING MOCK TOKEN:");
    console.log("   " + error.message);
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

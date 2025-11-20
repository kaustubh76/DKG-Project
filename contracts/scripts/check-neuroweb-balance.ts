import { ethers } from "hardhat";

// ERC20 ABI for balanceOf
const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function name() view returns (string)"
];

async function main() {
  console.log("🔍 Checking NeuroWeb Testnet Balance...\n");

  // Connect to NeuroWeb Testnet
  const provider = new ethers.JsonRpcProvider(
    process.env.TESTNET_RPC_URL || "https://lofar-testnet.origin-trail.network"
  );

  const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
  if (!privateKey) {
    console.error("❌ DEPLOYER_PRIVATE_KEY not set in .env file");
    process.exit(1);
  }

  const wallet = new ethers.Wallet(privateKey, provider);
  const address = wallet.address;

  console.log("📍 Wallet Address:", address);
  console.log("🌐 Network: NeuroWeb Testnet (Chain ID: 20430)");
  console.log();

  // Get NEURO balance (native token)
  try {
    const neuroBalance = await provider.getBalance(address);
    console.log("💰 NEURO Balance:", ethers.formatEther(neuroBalance), "NEURO");

    if (neuroBalance < ethers.parseEther("0.1")) {
      console.log("⚠️  Low NEURO balance! Get testnet NEURO from:");
      console.log("   https://faucet.neuroweb.ai");
    } else {
      console.log("✅ Sufficient NEURO for gas fees");
    }
  } catch (error) {
    console.error("❌ Failed to get NEURO balance:", error);
  }

  console.log();

  // Get TRAC token balance
  const tracAddress = process.env.TRAC_TOKEN_ADDRESS || "0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26";
  console.log("🎯 TRAC Token Address:", tracAddress);

  try {
    const tracContract = new ethers.Contract(tracAddress, ERC20_ABI, provider);

    // Get token info
    const name = await tracContract.name();
    const symbol = await tracContract.symbol();
    const decimals = await tracContract.decimals();

    console.log("   Name:", name);
    console.log("   Symbol:", symbol);
    console.log("   Decimals:", decimals);
    console.log();

    // Get balance
    const tracBalance = await tracContract.balanceOf(address);
    const formattedBalance = ethers.formatUnits(tracBalance, decimals);

    console.log("🪙 TRAC Balance:", formattedBalance, symbol);

    if (tracBalance === 0n) {
      console.log("⚠️  No TRAC tokens! Get testnet TRAC from:");
      console.log("   https://faucet.neuroweb.ai");
      console.log("   or");
      console.log("   https://docs.origintrail.io/blockchain-layer-1/testnet-node-setup");
    } else {
      console.log("✅ You have TRAC tokens!");

      // Show staking tier potential
      console.log();
      console.log("📊 Potential Staking Tiers:");
      const balance = parseFloat(formattedBalance);
      if (balance >= 100000) {
        console.log("   ✅ Platinum Tier (100,000+ TRAC)");
      } else if (balance >= 10000) {
        console.log("   ✅ Gold Tier (10,000+ TRAC)");
      } else if (balance >= 1000) {
        console.log("   ✅ Silver Tier (1,000+ TRAC)");
      } else if (balance >= 100) {
        console.log("   ✅ Bronze Tier (100+ TRAC)");
      } else {
        console.log("   ⚠️  Need at least 100 TRAC for Bronze tier");
      }
    }
  } catch (error) {
    console.error("❌ Failed to get TRAC balance:", error);
  }

  console.log();

  // Check deployed contracts
  const stakingAddress = process.env.REPUTATION_STAKING_ADDRESS;
  if (stakingAddress && stakingAddress !== "0x...") {
    console.log("📜 Deployed Contracts:");
    console.log("   Staking Contract:", stakingAddress);

    try {
      const code = await provider.getCode(stakingAddress);
      if (code === "0x") {
        console.log("   ⚠️  Contract not deployed at this address!");
      } else {
        console.log("   ✅ Contract verified on-chain");
      }
    } catch (error) {
      console.error("   ❌ Failed to verify contract");
    }
  } else {
    console.log("⚠️  REPUTATION_STAKING_ADDRESS not set in .env");
    console.log("   Run deployment script to deploy contracts");
  }

  console.log();
  console.log("🌐 Network Info:");
  try {
    const blockNumber = await provider.getBlockNumber();
    const network = await provider.getNetwork();
    console.log("   Chain ID:", network.chainId.toString());
    console.log("   Latest Block:", blockNumber);
  } catch (error) {
    console.error("   ❌ Failed to get network info");
  }

  console.log();
  console.log("✅ Balance check complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  });

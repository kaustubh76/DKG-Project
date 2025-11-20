import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Deploying Reputation Staking Contract...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

  // Get token addresses from environment or deploy mocks
  let tracTokenAddress = process.env.TRAC_TOKEN_ADDRESS;
  let neuroTokenAddress = process.env.NEURO_TOKEN_ADDRESS;

  // If no addresses provided, deploy mock tokens (for testing)
  if (!tracTokenAddress || !neuroTokenAddress || tracTokenAddress === "0x..." || neuroTokenAddress === "0x...") {
    console.log("📝 No token addresses provided, deploying mock tokens for testing...\n");

    const MockERC20 = await ethers.getContractFactory("MockERC20");

    console.log("Deploying Mock TRAC token...");
    const tracToken = await MockERC20.deploy("OriginTrail", "TRAC", 18);
    await tracToken.waitForDeployment();
    tracTokenAddress = await tracToken.getAddress();
    console.log("✅ Mock TRAC deployed to:", tracTokenAddress);

    console.log("Deploying Mock NEURO token...");
    const neuroToken = await MockERC20.deploy("NeuroWeb", "NEURO", 18);
    await neuroToken.waitForDeployment();
    neuroTokenAddress = await neuroToken.getAddress();
    console.log("✅ Mock NEURO deployed to:", neuroTokenAddress);
    console.log();

    // Mint some tokens to deployer for testing
    console.log("Minting test tokens...");
    const mintAmount = ethers.parseEther("10000000"); // 10M tokens
    await tracToken.mint(deployer.address, mintAmount);
    await neuroToken.mint(deployer.address, mintAmount);
    console.log(`✅ Minted ${ethers.formatEther(mintAmount)} tokens to deployer\n`);
  }

  // Deploy ReputationStaking contract
  console.log("Deploying ReputationStaking contract...");
  console.log("TRAC Token:", tracTokenAddress);
  console.log("NEURO Token:", neuroTokenAddress);
  console.log();

  const ReputationStaking = await ethers.getContractFactory("ReputationStaking");
  const reputationStaking = await ReputationStaking.deploy(
    tracTokenAddress,
    neuroTokenAddress
  );

  await reputationStaking.waitForDeployment();
  const stakingAddress = await reputationStaking.getAddress();

  console.log("✅ ReputationStaking deployed to:", stakingAddress);
  console.log();

  // Verify configuration
  console.log("📋 Contract Configuration:");
  console.log("  TRAC Token:", await reputationStaking.tracToken());
  console.log("  NEURO Token:", await reputationStaking.neuroToken());
  console.log("  Owner:", await reputationStaking.owner());
  console.log("  Oracle:", await reputationStaking.reputationOracle());
  console.log();

  console.log("📊 Staking Tiers:");
  const bronzeThreshold = await reputationStaking.BRONZE_THRESHOLD();
  const silverThreshold = await reputationStaking.SILVER_THRESHOLD();
  const goldThreshold = await reputationStaking.GOLD_THRESHOLD();
  const platinumThreshold = await reputationStaking.PLATINUM_THRESHOLD();

  console.log("  Bronze:", ethers.formatEther(bronzeThreshold), "TRAC");
  console.log("  Silver:", ethers.formatEther(silverThreshold), "TRAC");
  console.log("  Gold:", ethers.formatEther(goldThreshold), "TRAC");
  console.log("  Platinum:", ethers.formatEther(platinumThreshold), "TRAC");
  console.log();

  console.log("⏱️  Lock Period:", (await reputationStaking.LOCK_PERIOD()).toString(), "seconds (30 days)");
  console.log();

  // Save deployment info
  const deploymentInfo = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    contracts: {
      tracToken: tracTokenAddress,
      neuroToken: neuroTokenAddress,
      reputationStaking: stakingAddress,
    },
    timestamp: new Date().toISOString(),
  };

  console.log("💾 Deployment Info:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  console.log();

  // If on a real network (not localhost), wait for confirmations
  if ((await ethers.provider.getNetwork()).chainId !== 31337n) {
    console.log("⏳ Waiting for 5 block confirmations...");
    await reputationStaking.deploymentTransaction()?.wait(5);
    console.log("✅ Confirmed!");
    console.log();

    // Instructions for verification
    console.log("📝 To verify on Etherscan:");
    console.log(`npx hardhat verify --network ${(await ethers.provider.getNetwork()).name} ${stakingAddress} ${tracTokenAddress} ${neuroTokenAddress}`);
    console.log();
  }

  console.log("🎉 Deployment complete!");
  console.log();
  console.log("🔗 Next steps:");
  console.log("  1. Set the reputation oracle address");
  console.log("  2. Update frontend with contract address");
  console.log("  3. Update backend API with contract address");
  console.log("  4. Test staking functionality");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

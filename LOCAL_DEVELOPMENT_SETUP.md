# 🏠 Local Development Setup with OriginTrail DKG

Complete guide for running your DKG Reputation System locally using OriginTrail's local DKG network.

**Benefits of Local Development:**
- ✅ No testnet ETH needed
- ✅ Instant transactions
- ✅ Full control over environment
- ✅ Perfect for rapid testing
- ✅ No external dependencies

---

## Overview

This setup runs:
1. **Local Hardhat blockchain** - For smart contracts
2. **Local OriginTrail DKG nodes** - 5 nodes (1 bootstrap + 4 regular)
3. **Supporting services** - MySQL, Blazegraph
4. **Your DApp** - Frontend + Backend

---

## Prerequisites

### Required Software

1. **Node.js v20** (required for ot-node v8)
   ```bash
   # Check version
   node --version
   # Should be v20.x.x

   # Install nvm if needed
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

   # Install Node.js v20
   nvm install 20
   nvm use 20
   ```

2. **MySQL**
   ```bash
   # macOS
   brew install mysql
   brew services start mysql

   # Linux (Ubuntu/Debian)
   sudo apt update
   sudo apt install mysql-server
   sudo systemctl start mysql

   # Create database
   mysql -u root -p
   CREATE DATABASE operationaldb;
   EXIT;
   ```

3. **Blazegraph** (Graph database for DKG)
   ```bash
   # Download Blazegraph
   cd ~/
   wget https://github.com/blazegraph/database/releases/download/BLAZEGRAPH_2_1_6_RC/blazegraph.jar

   # Run Blazegraph (keep this terminal open)
   java -server -Xmx4g -jar blazegraph.jar
   # Blazegraph will run on http://localhost:9999/blazegraph
   ```

4. **Java** (for Blazegraph)
   ```bash
   # macOS
   brew install openjdk@11

   # Linux
   sudo apt install openjdk-11-jdk
   ```

---

## Part 1: Setup Local DKG Network

### Step 1: Clone OriginTrail Node

```bash
cd ~/
git clone https://github.com/OriginTrail/ot-node
cd ot-node
git checkout v8/develop
```

### Step 2: Switch to Node.js v20

```bash
nvm use 20
# Verify
node --version
# Should show v20.x.x
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment

Create `.env` file in `ot-node` directory:

```bash
cat > .env << 'EOF'
NODE_ENV=development
RPC_ENDPOINT_BC1=http://127.0.0.1:8545
RPC_ENDPOINT_BC2=http://127.0.0.1:9545

# MySQL Configuration
OPERATIONAL_DB_NAME=operationaldb
OPERATIONAL_DB_USER=root
OPERATIONAL_DB_PASSWORD=your_mysql_password
OPERATIONAL_DB_HOST=localhost
OPERATIONAL_DB_PORT=3306

# Blazegraph
TRIPLE_STORE_URL=http://localhost:9999/blazegraph
EOF
```

### Step 5: Run Local Network Setup

**For macOS:**
```bash
bash tools/local-network-setup/setup-macos-environment.sh --nodes=5
```

**For Linux:**
```bash
./tools/local-network-setup/setup-linux-environment.sh --nodes=5
```

**For Windows (WSL):**
```bash
./tools/local-network-setup/setup-linux-environment.sh --nodes=5
```

This will:
- Setup local Hardhat blockchains (ports 8545, 9545)
- Deploy DKG smart contracts
- Start 5 DKG node instances
- Configure everything for local development

**Wait for setup to complete** - This takes 5-10 minutes.

You should see output like:
```
✅ Bootstrap node started on port 8900
✅ Node 1 started on port 8901
✅ Node 2 started on port 8902
✅ Node 3 started on port 8903
✅ Node 4 started on port 8904
```

---

## Part 2: Setup Your DApp Locally

### Step 1: Deploy Smart Contracts to Local Hardhat

Navigate to your project:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
```

Create local deployment script:

```bash
cat > scripts/deploy-local.ts << 'EOF'
import { ethers } from 'hardhat';

async function main() {
  console.log('\n🏠 Deploying to Local Hardhat Network...\n');

  const [deployer] = await ethers.getSigners();
  console.log('📋 Deploying with account:', deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log('💰 Account balance:', ethers.formatEther(balance), 'ETH\n');

  // Deploy Mock TRAC Token for local testing
  console.log('📦 Deploying Mock TRAC Token...');
  const MockTRAC = await ethers.getContractFactory('MockERC20');
  const tracToken = await MockTRAC.deploy('TRAC Token', 'TRAC', 18);
  await tracToken.waitForDeployment();
  const tracAddress = await tracToken.getAddress();
  console.log('✅ TRAC Token deployed to:', tracAddress);

  // Mint 1,000,000 TRAC to deployer
  console.log('🪙 Minting 1,000,000 TRAC to deployer...');
  await tracToken.mint(deployer.address, ethers.parseEther('1000000'));
  console.log('✅ Tokens minted!\n');

  // Deploy ReputationStaking
  console.log('📦 Deploying ReputationStaking contract...');
  const ReputationStaking = await ethers.getContractFactory('ReputationStaking');
  const staking = await ReputationStaking.deploy(
    tracAddress,
    ethers.ZeroAddress // Native ETH
  );
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log('✅ ReputationStaking deployed to:', stakingAddress);

  console.log('\n📝 Deployment Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Network:              Local Hardhat (localhost:8545)');
  console.log('TRAC Token:          ', tracAddress);
  console.log('ReputationStaking:   ', stakingAddress);
  console.log('Deployer:            ', deployer.address);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Save to frontend .env.local
  const fs = require('fs');
  const path = require('path');

  const envContent = `
# Local Development - ${new Date().toISOString()}
VITE_CHAIN_ID=31337
VITE_TRAC_TOKEN_ADDRESS=${tracAddress}
VITE_STAKING_CONTRACT_ADDRESS=${stakingAddress}
VITE_RPC_URL=http://127.0.0.1:8545
VITE_DKG_NODE_URL=http://localhost:8900
`;

  const frontendEnvPath = path.join(__dirname, '../../frontend/.env.local');
  fs.writeFileSync(frontendEnvPath, envContent);
  console.log('💾 Saved to frontend/.env.local\n');

  console.log('🎉 Local Deployment Complete!\n');
  console.log('📋 Next Steps:');
  console.log('   1. Start the frontend: cd ../frontend && npm run dev');
  console.log('   2. Open: http://localhost:5173');
  console.log('   3. Connect MetaMask to Localhost 8545');
  console.log('   4. Import deployer account to MetaMask');
  console.log('   5. You have 1,000,000 TRAC tokens ready to stake!\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:', error);
    process.exit(1);
  });
EOF
```

### Step 2: Start Local Hardhat Node

Open a **new terminal** and run:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat node
```

Keep this terminal open. You should see:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...
```

### Step 3: Deploy Your Contracts

Open **another terminal**:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-local.ts --network localhost
```

Expected output:
```
🏠 Deploying to Local Hardhat Network...

📋 Deploying with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
💰 Account balance: 10000.0 ETH

📦 Deploying Mock TRAC Token...
✅ TRAC Token deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
🪙 Minting 1,000,000 TRAC to deployer...
✅ Tokens minted!

📦 Deploying ReputationStaking contract...
✅ ReputationStaking deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

📝 Deployment Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Network:              Local Hardhat (localhost:8545)
TRAC Token:           0x5FbDB2315678afecb367f032d93F642f64180aa3
ReputationStaking:    0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
Deployer:             0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎉 Local Deployment Complete!
```

---

## Part 3: Setup MetaMask for Local Development

### Add Local Network to MetaMask

1. Open MetaMask
2. Click network dropdown → "Add Network" → "Add a network manually"
3. Enter:
   ```
   Network Name: Localhost 8545
   RPC URL: http://127.0.0.1:8545
   Chain ID: 31337
   Currency Symbol: ETH
   ```
4. Save

### Import Hardhat Account

1. Click account icon → "Import Account"
2. Paste this private key:
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
3. Import
4. You'll have 10,000 ETH and 1,000,000 TRAC!

### Add TRAC Token to MetaMask

1. Switch to Localhost 8545 network
2. Click "Import Tokens"
3. Paste TRAC token address (from deployment output)
4. Symbol: TRAC
5. Decimals: 18
6. Import

You should see **1,000,000 TRAC**!

---

## Part 4: Start Your Frontend

```bash
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

Open: **http://localhost:5173**

---

## Part 5: Test Everything

### 1. Connect Wallet
- Click "Connect Wallet"
- Make sure MetaMask is on "Localhost 8545"
- Approve connection

### 2. Check Dashboard
- You should see your wallet address
- Balance: 10,000 ETH
- TRAC Balance: 1,000,000 TRAC

### 3. Test Staking

**Bronze Tier (100 TRAC):**
```
1. Go to Staking page
2. Enter amount: 100
3. Click "Approve TRAC"
4. Confirm in MetaMask (instant!)
5. Click "Stake"
6. Confirm transaction
7. Check Dashboard - you're now Bronze tier! 🥉
```

**Try all tiers:**
- 🥉 Bronze: 100 TRAC
- 🥈 Silver: 1,000 TRAC
- 🥇 Gold: 10,000 TRAC
- 💎 Platinum: 100,000 TRAC

### 4. Test DKG Integration (Optional)

Install DKG SDK:
```bash
cd "/Users/apple/Desktop/DKG Project"
npm install dkg.js
```

Create test script `test-dkg-local.js`:
```javascript
const DKG = require('dkg.js');

const dkg = new DKG({
  environment: 'development',
  endpoint: 'http://localhost',
  port: 8900,
  blockchain: {
    name: 'hardhat::31337',
    publicKey: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    privateKey: '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
  }
});

async function testDKG() {
  console.log('🔗 Connecting to local DKG node...');

  const nodeInfo = await dkg.node.info();
  console.log('✅ Connected to DKG node:', nodeInfo);

  // Publish knowledge asset
  const content = {
    public: {
      '@context': 'https://schema.org',
      '@type': 'ReputationScore',
      score: 850,
      wallet: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
      tier: 'Silver'
    }
  };

  console.log('📝 Publishing to DKG...');
  const result = await dkg.asset.create(content, { epochsNum: 2 });
  console.log('✅ Published! UAL:', result.UAL);
}

testDKG().catch(console.error);
```

Run it:
```bash
node test-dkg-local.js
```

---

## Running Services Overview

When everything is running, you should have these terminals open:

### Terminal 1: Blazegraph
```bash
java -server -Xmx4g -jar ~/blazegraph.jar
```
URL: http://localhost:9999/blazegraph

### Terminal 2: OriginTrail DKG Nodes
```bash
cd ~/ot-node
# Already running from setup script
```
Nodes on ports: 8900, 8901, 8902, 8903, 8904

### Terminal 3: Hardhat Node
```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat node
```
URL: http://127.0.0.1:8545

### Terminal 4: Frontend
```bash
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```
URL: http://localhost:5173

---

## Quick Start Script

Create this script for easy startup:

```bash
cat > start-local-dev.sh << 'EOF'
#!/bin/bash

echo "🚀 Starting Local DKG Development Environment..."

# Check if Blazegraph is running
if ! curl -s http://localhost:9999/blazegraph > /dev/null; then
  echo "❌ Blazegraph not running! Start it first:"
  echo "   java -server -Xmx4g -jar ~/blazegraph.jar"
  exit 1
fi

# Start Hardhat node in background
echo "📦 Starting Hardhat node..."
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat node > hardhat.log 2>&1 &
HARDHAT_PID=$!
echo "✅ Hardhat running (PID: $HARDHAT_PID)"

# Wait for Hardhat to start
sleep 5

# Deploy contracts
echo "🚀 Deploying contracts..."
npx hardhat run scripts/deploy-local.ts --network localhost

# Start frontend
echo "🎨 Starting frontend..."
cd ../frontend
npm run dev

EOF

chmod +x start-local-dev.sh
```

Run it:
```bash
./start-local-dev.sh
```

---

## Troubleshooting

### Blazegraph won't start
```bash
# Make sure Java is installed
java -version

# Download again if needed
wget https://github.com/blazegraph/database/releases/download/BLAZEGRAPH_2_1_6_RC/blazegraph.jar
```

### MySQL connection error
```bash
# Check MySQL is running
# macOS
brew services list | grep mysql

# Linux
sudo systemctl status mysql

# Create database if missing
mysql -u root -p
CREATE DATABASE operationaldb;
```

### DKG nodes won't start
```bash
# Make sure you're using Node.js v20
nvm use 20
node --version

# Reinstall dependencies
cd ~/ot-node
rm -rf node_modules
npm install
```

### Hardhat network error
```bash
# Kill existing Hardhat process
pkill -f "hardhat node"

# Restart
npx hardhat node
```

### "Nonce too high" MetaMask error
```
MetaMask → Settings → Advanced → Clear activity tab data
```

---

## Benefits of Local Development

✅ **Instant transactions** - No waiting for block confirmations
✅ **Free** - No testnet ETH needed
✅ **Full control** - Reset state anytime
✅ **Debugging** - See all transaction details
✅ **Offline** - No internet required
✅ **Fast iteration** - Deploy, test, redeploy instantly

---

## Production Deployment

When ready for testnet/mainnet:
1. Use [DEPLOY_NOW.md](DEPLOY_NOW.md) for Base Sepolia testnet
2. Or [BASE_SEPOLIA_DEPLOYMENT.md](BASE_SEPOLIA_DEPLOYMENT.md) for full guide

---

## Support

**OriginTrail Discord:** https://discord.gg/origintrail
**ot-node GitHub:** https://github.com/OriginTrail/ot-node
**DKG Docs:** https://docs.origintrail.io

---

## Summary

**What you have running locally:**
- ✅ 5 DKG nodes with full knowledge graph capabilities
- ✅ Local Hardhat blockchain with your smart contracts
- ✅ TRAC token with 1M tokens in your wallet
- ✅ ReputationStaking contract
- ✅ Full DApp frontend
- ✅ Complete development environment

**Perfect for:**
- 🎯 Rapid development and testing
- 🎯 Hackathon preparation
- 🎯 Learning OriginTrail DKG
- 🎯 Building without external dependencies

🚀 **Happy Building!**

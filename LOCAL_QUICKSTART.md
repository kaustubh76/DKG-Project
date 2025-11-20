# 🚀 Local Development - Quick Start

Get your DKG Reputation System running locally in **15 minutes**!

---

## Prerequisites (One-time Setup)

### 1. Install Required Software

```bash
# Node.js v20 (required!)
nvm install 20
nvm use 20

# MySQL
brew install mysql  # macOS
# or
sudo apt install mysql-server  # Linux

# Start MySQL
brew services start mysql  # macOS
# or
sudo systemctl start mysql  # Linux

# Create database
mysql -u root -p
CREATE DATABASE operationaldb;
EXIT;

# Java (for Blazegraph)
brew install openjdk@11  # macOS
# or
sudo apt install openjdk-11-jdk  # Linux
```

### 2. Download Blazegraph

```bash
cd ~/
wget https://github.com/blazegraph/database/releases/download/BLAZEGRAPH_2_1_6_RC/blazegraph.jar
```

---

## Quick Start (Every Time)

### Terminal 1: Start Blazegraph

```bash
java -server -Xmx4g -jar ~/blazegraph.jar
```

Leave this running! ✅

### Terminal 2: Setup & Start DKG Nodes

```bash
# Clone OriginTrail node (first time only)
cd ~/
git clone https://github.com/OriginTrail/ot-node
cd ot-node
git checkout v8/develop

# Use Node.js v20
nvm use 20

# Install (first time only)
npm install

# Create .env file (first time only)
cat > .env << 'EOF'
NODE_ENV=development
RPC_ENDPOINT_BC1=http://127.0.0.1:8545
RPC_ENDPOINT_BC2=http://127.0.0.1:9545
OPERATIONAL_DB_NAME=operationaldb
OPERATIONAL_DB_USER=root
OPERATIONAL_DB_PASSWORD=your_mysql_password
OPERATIONAL_DB_HOST=localhost
OPERATIONAL_DB_PORT=3306
TRIPLE_STORE_URL=http://localhost:9999/blazegraph
EOF

# Run setup (first time only - takes 5-10 min)
bash tools/local-network-setup/setup-macos-environment.sh --nodes=5
# or for Linux:
# ./tools/local-network-setup/setup-linux-environment.sh --nodes=5
```

Wait for all 5 nodes to start! ✅

### Terminal 3: Start Hardhat & Deploy Contracts

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Start Hardhat node
npx hardhat node
```

### Terminal 4: Deploy Contracts

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Deploy
npx hardhat run scripts/deploy-local.ts --network localhost
```

You'll get:
- ✅ TRAC Token address
- ✅ ReputationStaking contract address
- ✅ 1,000,000 TRAC tokens
- ✅ 10,000 ETH

### Terminal 5: Start Frontend

```bash
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

Open: **http://localhost:5173** ✅

---

## Setup MetaMask (First Time Only)

### 1. Add Local Network

```
Network Name: Localhost 8545
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency Symbol: ETH
```

### 2. Import Hardhat Account

Private Key:
```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

You'll have: **10,000 ETH** ✅

### 3. Add TRAC Token

Use the TRAC Token address from deployment output:
```
Symbol: TRAC
Decimals: 18
```

You'll see: **1,000,000 TRAC** ✅

---

## Test Staking

1. Open http://localhost:5173
2. Connect wallet (MetaMask on Localhost 8545)
3. Go to Staking page
4. Approve TRAC spending
5. Stake tokens:
   - 🥉 Bronze: 100 TRAC
   - 🥈 Silver: 1,000 TRAC
   - 🥇 Gold: 10,000 TRAC
   - 💎 Platinum: 100,000 TRAC

Transactions are **instant**! ⚡

---

## Running Services

You should have these 5 terminals open:

1. **Blazegraph** - `java -server -Xmx4g -jar ~/blazegraph.jar`
2. **DKG Nodes** - Running from ot-node setup
3. **Hardhat** - `npx hardhat node`
4. **Contracts** - Deployed ✅
5. **Frontend** - `npm run dev`

---

## Troubleshooting

**"Nonce too high" in MetaMask?**
```
MetaMask → Settings → Advanced → Clear activity tab data
```

**Need to reset everything?**
```bash
# Kill all processes
pkill -f hardhat
pkill -f ot-node

# Restart Hardhat
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat node

# Redeploy
npx hardhat run scripts/deploy-local.ts --network localhost
```

**MySQL error?**
```bash
# Check MySQL is running
brew services list | grep mysql  # macOS
sudo systemctl status mysql  # Linux
```

---

## Benefits

✅ **Instant** - No waiting for blocks
✅ **Free** - No testnet ETH needed
✅ **Offline** - Works without internet
✅ **Full Control** - Reset anytime
✅ **Fast Testing** - Perfect for development

---

## Need More Details?

See [LOCAL_DEVELOPMENT_SETUP.md](LOCAL_DEVELOPMENT_SETUP.md) for comprehensive guide.

---

## Ready for Testnet?

Use [DEPLOY_NOW.md](DEPLOY_NOW.md) to deploy to Base Sepolia with official TRAC token!

🚀 **Happy Coding!**

# 🚀 Automated Scripts Guide

Complete automation for your DKG Reputation System local development environment.

---

## 📋 Available Scripts

| Script | Purpose | Time |
|--------|---------|------|
| `setup-local-dkg.sh` | One-time setup of all prerequisites | 10-15 min |
| `start-local-dkg.sh` | Start all services (Blazegraph, DKG nodes, Hardhat, Frontend) | 2-10 min |
| `stop-local-dkg.sh` | Stop all running services | 5 sec |
| `reset-local-dkg.sh` | Reset Hardhat and redeploy contracts | 30 sec |

---

## 🎯 Quick Start (First Time)

### Step 1: Setup (One Time Only)

```bash
cd "/Users/apple/Desktop/DKG Project"
./setup-local-dkg.sh
```

**This script will:**
- ✅ Check all prerequisites (Node.js v20, MySQL, Java)
- ✅ Install missing dependencies
- ✅ Download Blazegraph
- ✅ Clone OriginTrail node repository
- ✅ Install all npm packages
- ✅ Configure environment files

**Time:** 10-15 minutes (one time only)

### Step 2: Start Everything

```bash
./start-local-dkg.sh
```

**This script will:**
- ✅ Start Blazegraph (graph database)
- ✅ Start 5 OriginTrail DKG nodes
- ✅ Start Hardhat local blockchain
- ✅ Deploy TRAC token and ReputationStaking contract
- ✅ Start frontend on port 5173

**Time:**
- First run: 5-10 minutes (DKG node setup)
- Subsequent runs: 2 minutes

### Step 3: Open DApp

```
Open: http://localhost:5173
```

**Done!** 🎉

---

## 📖 Script Details

### 1️⃣ setup-local-dkg.sh

**Purpose:** One-time setup of development environment

**What it does:**
```
1. Checks Node.js v20 (switches via nvm if needed)
2. Checks/installs MySQL
3. Checks/installs Java
4. Creates operationaldb database
5. Downloads Blazegraph (graph database)
6. Clones OriginTrail node repo
7. Installs all dependencies
8. Creates environment files
```

**Run it:**
```bash
./setup-local-dkg.sh
```

**Output:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 DKG Reputation System - Local Setup
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Node.js installed: v20.x.x
✅ npm installed: 10.x.x
✅ Java installed
✅ MySQL installed and running
✅ Database ready
✅ Blazegraph downloaded
✅ OriginTrail node cloned
✅ Dependencies installed
✅ Environment configured

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Setup Complete!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**When to run:**
- First time setup only
- After major system changes

---

### 2️⃣ start-local-dkg.sh

**Purpose:** Start all development services

**What it does:**
```
1. Starts Blazegraph on port 9999
2. Sets up 5 OriginTrail DKG nodes (ports 8900-8904)
3. Starts Hardhat blockchain on port 8545
4. Deploys smart contracts
5. Starts frontend on port 5173
6. Saves all PIDs for easy shutdown
```

**Run it:**
```bash
./start-local-dkg.sh
```

**Output:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 Starting Local DKG Development Environment
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Blazegraph started (PID: 12345)
✅ DKG nodes setup initiated
✅ Hardhat started (PID: 12346)
✅ Contracts deployed successfully!
✅ Frontend started (PID: 12347)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ All Services Started!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌐 URLs:
   Frontend:     http://localhost:5173
   Hardhat RPC:  http://127.0.0.1:8545
   Blazegraph:   http://localhost:9999/blazegraph
   DKG Node:     http://localhost:8900

📊 Service Status:
   Blazegraph:   Running
   DKG Nodes:    Running
   Hardhat:      Running
   Frontend:     Running
```

**When to run:**
- Every time you want to start development
- After running stop script

---

### 3️⃣ stop-local-dkg.sh

**Purpose:** Stop all running services gracefully

**What it does:**
```
1. Stops frontend (Vite)
2. Stops Hardhat blockchain
3. Stops DKG nodes
4. Stops Blazegraph
5. Kills any processes on used ports
6. Cleans up PID file
```

**Run it:**
```bash
./stop-local-dkg.sh
```

**Output:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🛑 Stopping Local DKG Development Environment
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Frontend stopped
✅ Hardhat stopped
✅ DKG nodes stopped
✅ Blazegraph stopped

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ All Services Stopped
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**When to run:**
- When done developing
- Before system shutdown
- Before running start script again

---

### 4️⃣ reset-local-dkg.sh

**Purpose:** Quick reset and redeploy contracts

**What it does:**
```
1. Stops Hardhat and frontend
2. Cleans Hardhat cache and artifacts
3. Starts fresh Hardhat node
4. Redeploys all contracts
5. Restarts frontend
6. Generates new contract addresses
```

**Run it:**
```bash
./reset-local-dkg.sh
```

**Output:**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔄 Resetting Local Development Environment
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Hardhat stopped
✅ Frontend stopped
✅ Cleanup complete
✅ Hardhat started
✅ Contracts deployed successfully!

Contract Addresses:
   TRAC Token:        0x5FbDB2315678afecb367f032d93F642f64180aa3
   ReputationStaking: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

✅ Frontend started

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Reset Complete!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**When to run:**
- After contract changes
- When you need fresh blockchain state
- When MetaMask shows nonce errors
- For testing from scratch

**Note:** Keeps DKG nodes and Blazegraph running (only resets Hardhat)

---

## 🔄 Common Workflows

### First Time Setup
```bash
# 1. Setup everything (one time)
./setup-local-dkg.sh

# 2. Start services
./start-local-dkg.sh

# 3. Open http://localhost:5173
```

### Daily Development
```bash
# Start development
./start-local-dkg.sh

# ... do your work ...

# Stop when done
./stop-local-dkg.sh
```

### After Contract Changes
```bash
# Quick reset and redeploy
./reset-local-dkg.sh

# Or full restart:
./stop-local-dkg.sh
./start-local-dkg.sh
```

### Troubleshooting
```bash
# 1. Stop everything
./stop-local-dkg.sh

# 2. Check if anything still running
ps aux | grep -E "blazegraph|hardhat|vite|ot-node"

# 3. Force kill if needed
pkill -9 -f "blazegraph|hardhat|vite|ot-node"

# 4. Start fresh
./start-local-dkg.sh
```

---

## 📝 Logs

All scripts save logs to `logs/` directory:

```bash
# View Blazegraph logs
tail -f logs/blazegraph.log

# View DKG setup logs
tail -f logs/dkg-setup.log

# View Hardhat logs
tail -f logs/hardhat.log

# View deployment logs
cat logs/deploy.log

# View frontend logs
tail -f logs/frontend.log
```

---

## 🔧 Configuration

### Ports Used

| Service | Port | URL |
|---------|------|-----|
| Frontend | 5173 | http://localhost:5173 |
| Hardhat | 8545 | http://127.0.0.1:8545 |
| DKG Node 0 | 8900 | http://localhost:8900 |
| DKG Node 1 | 8901 | http://localhost:8901 |
| DKG Node 2 | 8902 | http://localhost:8902 |
| DKG Node 3 | 8903 | http://localhost:8903 |
| DKG Node 4 | 8904 | http://localhost:8904 |
| Blazegraph | 9999 | http://localhost:9999/blazegraph |

### Directories

```
~/ot-node/              - OriginTrail node
~/blazegraph.jar        - Blazegraph database
DKG Project/logs/       - All log files
DKG Project/.local-dkg.pid  - Process IDs
```

---

## ✅ MetaMask Setup (After First Start)

### 1. Add Local Network

```
Network Name: Localhost 8545
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency Symbol: ETH
Block Explorer: (leave empty)
```

### 2. Import Hardhat Account

**Private Key:**
```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

**You'll get:**
- 10,000 ETH
- 1,000,000 TRAC (after adding token)

### 3. Add TRAC Token

Get address from deployment logs or frontend .env.local:
```bash
cat frontend/.env.local | grep VITE_TRAC_TOKEN_ADDRESS
```

Add to MetaMask:
- Symbol: TRAC
- Decimals: 18

---

## 🐛 Troubleshooting

### "Port already in use"

```bash
# Stop all services
./stop-local-dkg.sh

# Or manually kill specific port
lsof -ti:5173 | xargs kill -9  # Frontend
lsof -ti:8545 | xargs kill -9  # Hardhat
```

### "Nonce too high" in MetaMask

```bash
# Reset Hardhat and redeploy
./reset-local-dkg.sh

# Then in MetaMask:
# Settings → Advanced → Clear activity tab data
```

### "DKG nodes won't start"

```bash
# Check logs
tail -f logs/dkg-setup.log

# Make sure using Node v20
nvm use 20
node --version

# Reinstall ot-node dependencies
cd ~/ot-node
rm -rf node_modules
npm install
```

### "Blazegraph won't start"

```bash
# Check Java version
java -version

# Try starting manually
java -server -Xmx4g -jar ~/blazegraph.jar

# Check if port 9999 is free
lsof -ti:9999 | xargs kill -9
```

### "MySQL connection error"

```bash
# Start MySQL
brew services start mysql  # macOS
sudo systemctl start mysql  # Linux

# Create database
mysql -u root -p
CREATE DATABASE operationaldb;
EXIT;
```

---

## 🚀 Advanced Usage

### Run specific services only

```bash
# Just Hardhat and contracts
cd contracts
npx hardhat node &
sleep 5
npx hardhat run scripts/deploy-local.ts --network localhost

# Just frontend
cd frontend
npm run dev
```

### Custom DKG node count

Edit `start-local-dkg.sh` and change `--nodes=5` to desired number.

### View all processes

```bash
# See what's running
ps aux | grep -E "blazegraph|hardhat|vite|ot-node"

# See what's using ports
lsof -i :5173,8545,8900,9999
```

---

## 📊 Service Dependencies

```
Blazegraph (required)
    ↓
DKG Nodes (optional for basic testing)
    ↓
Hardhat + Contracts (required)
    ↓
Frontend (required)
```

**Minimum setup (without DKG):**
```bash
# Just Hardhat + Frontend
cd contracts && npx hardhat node &
sleep 5 && npx hardhat run scripts/deploy-local.ts --network localhost
cd ../frontend && npm run dev
```

---

## 🎯 Summary

| Task | Command |
|------|---------|
| **First time setup** | `./setup-local-dkg.sh` |
| **Start everything** | `./start-local-dkg.sh` |
| **Stop everything** | `./stop-local-dkg.sh` |
| **Reset & redeploy** | `./reset-local-dkg.sh` |
| **View logs** | `tail -f logs/*.log` |

---

## 🆘 Need Help?

1. Check logs in `logs/` directory
2. Run `./stop-local-dkg.sh` then `./start-local-dkg.sh`
3. Check [LOCAL_DEVELOPMENT_SETUP.md](LOCAL_DEVELOPMENT_SETUP.md) for manual steps
4. Join OriginTrail Discord: https://discord.gg/origintrail

---

**Everything automated! Just run the scripts and start building!** 🚀

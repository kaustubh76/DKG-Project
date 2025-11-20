# Next Steps: Complete NeuroWeb Integration

## Current Status ✅

### What's Working
- ✅ Git repository initialized with proper commits (5 commits)
- ✅ 10,000,000 TRAC tokens on NeuroWeb testnet
- ✅ Smart contract deployed: `0x8108e615E7858F246F820EAe0844c983eA5e9a12`
- ✅ Balance checking script working
- ✅ Staking test script ready
- ✅ Comprehensive documentation

### What's Needed
- ⚠️ NEURO tokens for gas (~0.1 NEURO minimum)
- 🔄 Backend API configuration for NeuroWeb
- 🔄 DKG node setup and integration
- 🔄 Frontend configuration

---

## Step-by-Step Action Plan

### 🔥 IMMEDIATE: Get NEURO Tokens (5 minutes)

**Option 1: Web Faucet**
```bash
# Visit https://faucet.neuroweb.ai
# Enter: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
# Request tokens
```

**Option 2: Discord Bot**
```bash
# Join: https://discord.gg/origintrail
# Channel: #testnet-faucet
# Command: !faucet 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

**After receiving NEURO:**
```bash
cd contracts
npx ts-node scripts/check-neuroweb-balance.ts
```

---

### 🧪 STEP 1: Test Staking (10 minutes)

Once you have NEURO tokens:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Test staking 100 TRAC (Bronze tier)
npx ts-node scripts/test-staking-neuroweb.ts
```

**Expected Result:**
- ✅ TRAC tokens approved
- ✅ 100 TRAC staked
- ✅ Bronze tier assigned
- ✅ Transaction confirmed on-chain

**Verify on Explorer:**
```
https://neuroweb-testnet.subscan.io/account/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

---

### 🔧 STEP 2: Configure Backend API (15 minutes)

Update backend API to use NeuroWeb testnet:

```bash
cd "/Users/apple/Desktop/DKG Project/backend/api"

# Ensure .env has correct values
cat > .env.neuroweb << 'EOF'
# NeuroWeb Testnet Configuration
TESTNET_RPC_URL=https://lofar-testnet.origin-trail.network
TESTNET_CHAIN_ID=2043

# Contract Addresses
TRAC_TOKEN_ADDRESS=0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26
REPUTATION_STAKING_ADDRESS=0x8108e615E7858F246F820EAe0844c983eA5e9a12

# DKG Configuration
DKG_NODE_URL=http://localhost:8900
DKG_BLOCKCHAIN_NAME=otp:2043
DKG_ENABLED=true

# API Configuration
PORT=8000
NODE_ENV=development
LOG_LEVEL=debug

# Database
REDIS_URL=redis://localhost:6379
NEO4J_URL=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
EOF

# Install dependencies
npm install

# Start API
npm run dev
```

---

### 🌐 STEP 3: Set Up DKG Node (30 minutes)

**Option A: Use Hosted Gateway (Quick - Recommended for testing)**

```bash
# Update backend/api/.env
DKG_NODE_URL=https://v6-triple-store-api.origin-trail.network
DKG_BLOCKCHAIN_NAME=otp:2043
DKG_ENABLED=true

# No local node setup needed!
```

**Option B: Run Local DKG Node (Full setup)**

```bash
cd ~/Desktop

# Clone OriginTrail node
git clone https://github.com/OriginTrail/ot-node.git
cd ot-node

# Install dependencies
npm install

# Configure for testnet
cp .env.example .env

# Edit .env with your configuration
cat > .env << 'EOF'
NODE_ENV=testnet
BLOCKCHAIN_ID=otp:2043
RPC_ENDPOINT=https://lofar-testnet.origin-trail.network
WALLET_PRIVATE_KEY=your_private_key_here
OPERATIONAL_WALLET_PRIVATE_KEY=your_private_key_here
MANAGEMENT_WALLET=your_wallet_address_here
EOF

# Start node
npm run start
```

---

### 🎨 STEP 4: Configure Frontend (10 minutes)

```bash
cd "/Users/apple/Desktop/DKG Project/frontend"

# Update .env
cat > .env << 'EOF'
# API Configuration
VITE_API_URL=http://localhost:8000

# NeuroWeb Testnet
VITE_CHAIN_ID=2043
VITE_RPC_URL=https://lofar-testnet.origin-trail.network

# Contract Addresses
VITE_TRAC_TOKEN_ADDRESS=0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26
VITE_STAKING_CONTRACT_ADDRESS=0x8108e615E7858F246F820EAe0844c983eA5e9a12
EOF

# Install and start
npm install
npm run dev
```

**Access:** http://localhost:5173

---

### 🧪 STEP 5: Test End-to-End Integration (20 minutes)

**Terminal 1: Backend API**
```bash
cd backend/api
PORT=8000 npm run dev
```

**Terminal 2: Frontend**
```bash
cd frontend
npm run dev
```

**Terminal 3: Test DKG Integration**
```bash
cd backend/api

# Test DKG publish
curl -X POST http://localhost:8000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD",
    "baseScore": 850,
    "stakingTier": "Bronze",
    "effectiveScore": 900
  }'
```

---

### ✅ STEP 6: Verify Everything Works

**Checklist:**
- [ ] NEURO tokens acquired (check: `npx ts-node scripts/check-neuroweb-balance.ts`)
- [ ] Staking test passed (run: `npx ts-node scripts/test-staking-neuroweb.ts`)
- [ ] Backend API running (check: `curl http://localhost:8000/health`)
- [ ] Frontend accessible (visit: `http://localhost:5173`)
- [ ] DKG integration working (test publish endpoint)
- [ ] MetaMask connected to NeuroWeb testnet
- [ ] Can stake tokens via frontend UI
- [ ] Reputation data published to DKG

---

### 🎯 STEP 7: Create Demo Knowledge Assets

Once everything is running:

```bash
cd backend/api

# Generate demo assets
npx ts-node generate-demo-assets.ts

# This will create:
# - 5 reputation Knowledge Assets
# - Social graph data
# - Sybil detection results
# - All published to DKG
```

---

## Quick Commands Reference

```bash
# Check balances
cd contracts && npx ts-node scripts/check-neuroweb-balance.ts

# Test staking
cd contracts && npx ts-node scripts/test-staking-neuroweb.ts

# Start backend
cd backend/api && PORT=8000 npm run dev

# Start frontend
cd frontend && npm run dev

# Check API health
curl http://localhost:8000/health

# Test DKG endpoint
curl http://localhost:8000/api/v1/dkg/stats

# View logs
tail -f backend.log
tail -f frontend.log
```

---

## Troubleshooting

### "Insufficient funds for gas"
→ Get more NEURO from faucet (need ~0.1 NEURO)

### "DKG service not initialized"
→ Check DKG_NODE_URL is accessible
→ Try using hosted gateway instead of local node

### "Contract not found"
→ Verify REPUTATION_STAKING_ADDRESS in .env
→ Check contract is deployed: `npx hardhat verify --network neuroweb-testnet`

### "Cannot connect to frontend"
→ Check if port 5173 is available
→ Try: `PORT=3002 npm run dev`

### "MetaMask network error"
→ Add NeuroWeb testnet to MetaMask:
  - Network: NeuroWeb Testnet
  - RPC: https://lofar-testnet.origin-trail.network
  - Chain ID: 2043
  - Symbol: NEURO

---

## Success Criteria

You'll know everything is working when:

1. ✅ You can stake TRAC tokens via frontend UI
2. ✅ Reputation data appears in frontend dashboard
3. ✅ DKG Knowledge Assets are created successfully
4. ✅ All 7 frontend pages load without errors
5. ✅ Backend API returns valid data for all endpoints
6. ✅ WebSocket updates work in real-time

---

## Final Git Commit

Once everything is tested and working:

```bash
cd "/Users/apple/Desktop/DKG Project"

git add -A
git commit -m "feat: complete NeuroWeb testnet integration

- Successful TRAC staking on NeuroWeb testnet
- DKG integration fully configured
- Backend API connected to real contracts
- Frontend UI working with live data
- End-to-end testing complete

Tested with 10M TRAC tokens and verified on-chain.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"

# Push to GitHub
git push origin main
```

---

## Resources

- **NeuroWeb Faucet:** https://faucet.neuroweb.ai
- **Block Explorer:** https://neuroweb-testnet.subscan.io
- **OriginTrail Docs:** https://docs.origintrail.io
- **Discord Support:** https://discord.gg/origintrail
- **GitHub Repo:** https://github.com/OriginTrail

---

**Current Priority:** Get NEURO tokens from faucet, then test staking!

**Your wallet:** `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
**Your TRAC:** `10,000,000 TRAC` ✅
**Your NEURO:** `~0.00002 NEURO` ⚠️ (Need more!)

**Next action:** Visit https://faucet.neuroweb.ai and request NEURO tokens!

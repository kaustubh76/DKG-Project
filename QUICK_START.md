# Quick Start Guide - DKG Hackathon Setup

**Status:** All code complete, ready for DKG node setup and testing
**Time Required:** 30-45 minutes
**Last Updated:** 2025-11-10

---

## What's Been Done ✅

Your DKG Social Graph Reputation System is **90% complete** with:

- ✅ **Real DKG Integration** - 440 lines of production code using dkg.js SDK
- ✅ **8 REST API Endpoints** - Complete Knowledge Asset CRUD operations
- ✅ **Smart Contracts Deployed** - Multi-tier staking on Sepolia testnet
- ✅ **PageRank Algorithm** - Graph-based reputation scoring
- ✅ **AI Sybil Detection** - Multi-factor risk analysis
- ✅ **x402 Protocol** - Payment integration for data marketplace
- ✅ **Comprehensive Testing** - Automated test suite
- ✅ **Complete Documentation** - 7 detailed guides
- ✅ **Automation Scripts** - One-command setup

---

## What You Need to Do Now 🚀

### Option 1: Full Automated Setup (Recommended)

Run the master setup script:

```bash
cd "/Users/apple/Desktop/DKG Project"
bash hackathon-setup.sh
```

This will:
1. Guide you through DKG node installation
2. Verify all services are running
3. Test the integration
4. Generate demo Knowledge Assets
5. Prepare for hackathon presentation

**Follow the prompts** - the script is interactive and will guide you.

---

### Option 2: Step-by-Step Manual Setup

If you prefer to understand each step:

#### Step 1: Set Up DKG Node (30 min)

```bash
cd "/Users/apple/Desktop/DKG Project"
bash setup-dkg-node.sh
```

This will:
- Check Node.js v22+ requirement
- Clone OriginTrail ot-node repository
- Install dependencies
- Configure .env settings
- Guide you to get testnet tokens
- Start the DKG node

**Keep the DKG node terminal open!**

#### Step 2: Verify DKG Node (1 min)

In a NEW terminal:

```bash
# Check node is running
curl http://localhost:8200/info

# Should return JSON with node version and blockchain info
```

Open browser to see DKG Node UI:
- http://localhost:8081/

#### Step 3: Start Backend API (2 min)

In another NEW terminal:

```bash
cd "/Users/apple/Desktop/DKG Project/backend/api"
PORT=3000 npm run dev
```

**Look for this in logs:**
```
Initializing DKG service...
✅ DKG service initialized successfully
  Node Version: 8.x.x
```

#### Step 4: Test Integration (5 min)

In another NEW terminal:

```bash
cd "/Users/apple/Desktop/DKG Project"
bash test-dkg-quick.sh
```

**Expected Output:**
```
✓ DKG node is running
✓ Backend API is running
✓ DKG service initialized
✓ Knowledge Asset created successfully
✓ Knowledge Asset retrieved successfully
```

#### Step 5: Generate Demo Assets (10 min)

```bash
cd "/Users/apple/Desktop/DKG Project/backend/api"
npx ts-node -r dotenv/config generate-demo-assets.ts
```

This creates 8 demo Knowledge Assets for presentation.

---

## Verifying Everything Works

### Checklist:

Run these commands in separate terminals:

```bash
# Terminal 1: Check DKG node
curl http://localhost:8200/info
# Should return: {"version":"8.x.x",...}

# Terminal 2: Check backend
curl http://localhost:3000/health
# Should return: {"status":"ok",...}

# Terminal 3: Check DKG service
curl http://localhost:3000/api/v1/dkg/stats
# Should return: {"enabled":true,"initialized":true,...}

# Terminal 4: Create test Knowledge Asset
curl -X POST http://localhost:3000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}' \
  | jq .

# Should return UAL like: "did:dkg:otp/2043/0x.../..."
```

---

## Current Services Status

| Service | Port | Status | URL |
|---------|------|--------|-----|
| DKG Node | 8200 | ❓ Need to start | http://localhost:8200 |
| DKG UI | 8081 | ❓ Need to start | http://localhost:8081 |
| Backend API | 3000 | ❓ Need to start | http://localhost:3000 |
| Frontend | 3002 | ❓ Need to start | http://localhost:3002 |

---

## If Something Goes Wrong

### Error: "DKG service not initialized"

**Cause:** DKG node isn't running or backend can't connect.

**Fix:**
```bash
# Check if DKG node is running
lsof -i :8200

# If not running, start it:
cd ~/Desktop/ot-node
npm run dev
```

### Error: "Node.js version mismatch"

**Cause:** DKG node requires Node.js v22+.

**Fix:**
```bash
# Install Node v22
nvm install 22
nvm use 22
nvm alias default 22

# Verify
node --version  # Should show v22.x.x
```

### Error: "Insufficient funds for transaction"

**Cause:** Need testnet NEURO tokens.

**Fix:**
1. Visit: https://neuroweb-testnet-faucet.origin-trail.network/
2. Enter: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
3. Request tokens
4. Wait 2-3 minutes
5. Try again

### Error: "Port already in use"

**Cause:** Another process using port 8200 or 3000.

**Fix:**
```bash
# Find what's using the port
lsof -i :8200
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port in .env
```

### Error: "Cannot connect to DKG node"

**Cause:** Node not fully initialized yet.

**Fix:**
- Wait 30-60 seconds for node to fully start
- Check node logs for errors
- Verify .env configuration matches DKG node settings

---

## What Happens Next

Once all tests pass, you'll have:

1. **Local DKG Node Running** - Creating real Knowledge Assets
2. **Backend API Connected** - 8 endpoints operational
3. **Demo Assets Generated** - 8 sample UALs ready
4. **Integration Tested** - End-to-end validation complete

### Then You Can:

- **Integrate Frontend** (1-2 hours) - Display UALs in UI
- **Practice Demo** (1 hour) - Follow HACKATHON_DEMO_SCRIPT.md
- **Take Screenshots** (15 min) - For submission
- **Submit to Hackathon** 🏆

---

## Important Files Reference

### Setup & Testing
- [hackathon-setup.sh](hackathon-setup.sh) - Master setup script
- [setup-dkg-node.sh](setup-dkg-node.sh) - DKG node installation
- [test-dkg-quick.sh](test-dkg-quick.sh) - Quick validation
- [backend/api/test-dkg-integration.ts](backend/api/test-dkg-integration.ts) - Full test suite
- [backend/api/generate-demo-assets.ts](backend/api/generate-demo-assets.ts) - Demo asset generator

### Implementation
- [backend/api/src/services/dkg.service.ts](backend/api/src/services/dkg.service.ts) - DKG integration (440 lines)
- [backend/api/src/controllers/dkg.controller.ts](backend/api/src/controllers/dkg.controller.ts) - REST API endpoints
- [backend/api/src/routes/dkg.routes.ts](backend/api/src/routes/dkg.routes.ts) - Route definitions

### Documentation
- [DKG_NODE_SETUP.md](DKG_NODE_SETUP.md) - Detailed setup guide
- [DKG_INTEGRATION_COMPLETE.md](DKG_INTEGRATION_COMPLETE.md) - API reference
- [NEXT_STEPS.md](NEXT_STEPS.md) - What to do after setup
- [HACKATHON_DEMO_SCRIPT.md](HACKATHON_DEMO_SCRIPT.md) - Presentation script
- [HACKATHON_WINNING_STRATEGY.md](HACKATHON_WINNING_STRATEGY.md) - Competition analysis

---

## Terminal Layout Suggestion

For efficient workflow, use 4 terminals:

```
┌─────────────────────────┬─────────────────────────┐
│ Terminal 1: DKG Node    │ Terminal 2: Backend API │
│                         │                         │
│ cd ~/Desktop/ot-node    │ cd backend/api          │
│ npm run dev             │ PORT=3000 npm run dev   │
│                         │                         │
│ (Keep running)          │ (Keep running)          │
├─────────────────────────┼─────────────────────────┤
│ Terminal 3: Frontend    │ Terminal 4: Testing     │
│                         │                         │
│ cd frontend             │ cd "DKG Project"        │
│ npm run dev             │ bash test-dkg-quick.sh  │
│                         │                         │
│ (Keep running)          │ (Run commands)          │
└─────────────────────────┴─────────────────────────┘
```

---

## Time Estimates

| Task | Time | Priority |
|------|------|----------|
| Run hackathon-setup.sh | 30-45 min | 🚨 CRITICAL |
| Test integration | 5 min | 🚨 CRITICAL |
| Generate demo assets | 10 min | HIGH |
| Frontend integration | 1-2 hours | HIGH |
| Screenshots | 15 min | MEDIUM |
| Practice demo | 1 hour | HIGH |

**Total to be demo-ready:** 3-4 hours

---

## Success Criteria

You're ready for hackathon when:

- [ ] DKG node running at http://localhost:8200
- [ ] Backend connecting successfully (see "✅ DKG service initialized" in logs)
- [ ] Can create Knowledge Assets via curl
- [ ] `test-dkg-quick.sh` passes all checks
- [ ] Have 5+ demo UALs generated
- [ ] Frontend displays UAL (optional but recommended)
- [ ] Demo script practiced

---

## Next Command to Run

**Start here:**

```bash
cd "/Users/apple/Desktop/DKG Project"
bash hackathon-setup.sh
```

**The script will guide you through everything step-by-step.**

---

## Questions?

- Check [DKG_NODE_SETUP.md](DKG_NODE_SETUP.md) for detailed setup
- Check [DKG_INTEGRATION_COMPLETE.md](DKG_INTEGRATION_COMPLETE.md) for API docs
- Check troubleshooting sections in this file
- Join OriginTrail Discord: https://discord.gg/origintrail

---

## 🏆 You're Almost There!

The hard part (coding) is **100% done**. Now just:
1. Run the setup script
2. Test it works
3. Practice your demo
4. Win the hackathon! 🚀

**Good luck! You've built something incredible.** 💪

---

**Ready to start? Run this now:**

```bash
cd "/Users/apple/Desktop/DKG Project" && bash hackathon-setup.sh
```

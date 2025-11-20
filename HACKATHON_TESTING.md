# Hackathon Implementation - Testing Guide

Quick guide to test all three hackathon objectives through the UI.

---

## Quick Start (1 Minute)

```bash
cd "/Users/apple/Desktop/DKG Project"
bash start-hackathon-demo.sh
```

Then open in your browser:
**http://localhost:5173/hackathon-demo**

That's it! Both backend and frontend will start automatically.

---

## What You'll See

### Navigation
Click **"Hackathon Demo"** in the left sidebar (trophy icon 🏆)

### Three Tabs for Three Objectives

1. **Objective 1: Tokenomics** - Token staking for Sybil resistance
2. **Objective 2: PageRank** - Graph-based reputation inference
3. **Objective 3: x402 Payments** - Micropayment protocol

---

## Testing Each Objective

### Objective 1: Token Economics ✅

**What it demonstrates:** TRAC staking creates economic costs for Sybil attacks

**Steps:**
1. Go to "Objective 1: Tokenomics" tab
2. Enter test address: `0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb`
3. Click **"Analyze Comprehensive Reputation"**

**Expected Results:**
- Final Reputation Score: 0-1000
- Score Breakdown showing:
  - PageRank: 30%
  - Staking: 30%
  - Social: 20%
  - On-Chain: 20%
- Sybil Risk Level: Low/Medium/High
- Tier: Bronze/Silver/Gold/Platinum

**What it proves:**
- Higher stake = Higher reputation
- Sybil attacker needs TRAC for each fake account
- Economic barrier prevents mass attacks

---

### Objective 2: PageRank Reputation ✅

**What it demonstrates:** PageRank on Guardian social graph identifies real users

**Steps:**
1. Go to "Objective 2: PageRank" tab
2. Click **"Ingest Guardian Social Graph"**
3. Wait 10-30 seconds for ingestion
4. Enter address and click **"Analyze"**

**Expected Results:**
- Graph statistics (nodes, edges)
- PageRank score calculation
- Social profiles connected to address
- Influence metrics

**What it proves:**
- Real users have authentic social connections
- Sybil clusters show artificial patterns
- PageRank identifies legitimate influencers
- Multi-platform data improves accuracy

---

### Objective 3: x402 Payments ✅

**What it demonstrates:** HTTP 402 Payment Required for premium data

**Steps:**
1. Go to "Objective 3: x402 Payments" tab
2. Click **"View Premium Catalog"**
3. See 7 premium resources available
4. Access premium endpoint (test mode enabled)

**Expected Results:**
- Premium catalog showing:
  - Comprehensive Reputation: 0.01 ETH
  - Bulk Reputation Query: 0.05 ETH
  - Top Reputation: 0.02 ETH
  - Sybil Analysis: 0.02 ETH
  - PageRank Scores: 0.03 ETH
  - Verified Content Feed: 0.01 ETH
  - Trust Graph Export: 0.1 ETH

**Test mode response:**
- Access granted (X-Test-Mode header enabled)
- Data returned immediately
- Payment challenge structure shown

**Without test mode:**
- HTTP 402 Payment Required
- Payment challenge with:
  - Challenge ID
  - Price in wei and ETH
  - Payment address
  - Expiration time

**What it proves:**
- Quality data can be monetized
- Standard HTTP 402 implementation
- Automatic payment verification
- AI agent compatibility

---

## API Testing (Advanced)

If you prefer to test via command line:

### Health Check
```bash
curl http://localhost:3000/health
```

### Comprehensive Reputation (All Objectives Combined)
```bash
curl -X GET "http://localhost:3000/api/v1/premium/reputation/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb" \
  -H "X-Test-Mode: true"
```

### Premium Catalog (Objective 3)
```bash
curl http://localhost:3000/api/v1/premium/catalog
```

### Ingest Guardian Data (Objective 2)
```bash
curl -X POST http://localhost:3000/api/v1/ingestion/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "platforms": ["twitter", "reddit", "tiktok", "youtube"],
    "limit": 1000,
    "mapToAddresses": true
  }'
```

### x402 Payment Challenge (Without Test Mode)
```bash
curl http://localhost:3000/api/v1/premium/reputation/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
```

Expected: HTTP 402 with payment challenge

---

## Running Demo Scripts

### Full Demo
```bash
cd "/Users/apple/Desktop/DKG Project"
bash run-demo.sh
```

Shows all 3 objectives in console output.

### Automated Tests
```bash
cd "/Users/apple/Desktop/DKG Project"
bash run-tests.sh
```

Runs 7 tests verifying all components work.

**Expected:**
```
🧪 Testing Hackathon Implementation
✅ Health Check
✅ Guardian MCP Service
✅ Graph Ingestion
✅ Sybil Detection
✅ x402 Payment Catalog
✅ x402 Protected Endpoint
✅ Premium Reputation Endpoint

Passed: 7/7 (100%)
🎉 ALL TESTS PASSED!
```

---

## Troubleshooting

### Backend won't start?
```bash
# Kill existing processes on port 3000
lsof -ti:3000 | xargs kill -9
cd backend/api
npm run dev
```

### Frontend won't start?
```bash
# Kill existing processes on port 5173
lsof -ti:5173 | xargs kill -9
cd frontend
npm run dev
```

### Can't see Hackathon Demo page?
- Make sure you're on http://localhost:5173
- Click "Hackathon Demo" in left sidebar
- Trophy icon should be visible

### API errors?
- Verify backend is running: `curl http://localhost:3000/health`
- Check backend logs for errors
- Ensure `.env` files are configured

---

## Environment Setup

### Backend Requirements

File: `/Users/apple/Desktop/DKG Project/backend/api/.env`

```bash
# Testnet Configuration
TESTNET_RPC_URL=https://lofar-testnet.origin-trail.network
TESTNET_CHAIN_ID=20430

# Contracts
REPUTATION_STAKING_ADDRESS=0x5A074CE9d7eFd787065467c0937010214B69978D
TRAC_TOKEN_ADDRESS=0xFfFFFFff00000000000000000000000000000001

# API
PORT=3000
NODE_ENV=development
```

### Frontend Requirements

File: `/Users/apple/Desktop/DKG Project/frontend/.env`

```bash
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_WS_URL=http://localhost:3000
```

---

## Success Criteria

Your implementation is working if:

✅ Backend starts on port 3000
✅ Frontend starts on port 5173
✅ Hackathon Demo page loads
✅ All 3 objective tabs work
✅ Comprehensive reputation API returns data
✅ x402 catalog shows 7 resources
✅ Tests pass 7/7

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend UI (React)                      │
│                  http://localhost:5173                       │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ Tokenomics   │  │  PageRank    │  │  x402 Pay    │       │
│  │  Objective 1 │  │  Objective 2 │  │  Objective 3 │       │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘       │
│         │                  │                  │               │
└─────────┼──────────────────┼──────────────────┼───────────────┘
          │                  │                  │
          │    HTTP/REST     │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend API (Express + TypeScript)             │
│                  http://localhost:3000                       │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │     Comprehensive Reputation Service                  │   │
│  │     (Core Integration - All Objectives Combined)      │   │
│  └──────────────────────────────────────────────────────┘   │
│         │                  │                  │               │
│         ▼                  ▼                  ▼               │
│  ┌──────────┐      ┌──────────┐      ┌──────────┐           │
│  │ Staking  │      │ PageRank │      │   x402   │           │
│  │ Service  │      │ Service  │      │  Service │           │
│  └────┬─────┘      └────┬─────┘      └────┬─────┘           │
│       │                 │                  │                 │
└───────┼─────────────────┼──────────────────┼─────────────────┘
        │                 │                  │
        ▼                 ▼                  ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│   Ethereum   │   │   Guardian   │   │     DKG      │
│   Contract   │   │   Agent MCP  │   │   Network    │
│ (NeuroWeb)   │   │  (Umanitek)  │   │ (OriginTrail)│
└──────────────┘   └──────────────┘   └──────────────┘
```

---

## Key Files

### Backend Core Services
- `backend/api/src/services/comprehensive-reputation.service.ts` ⭐ Core integration
- `backend/api/src/middleware/x402.middleware.ts` ⭐ Payment protocol
- `backend/api/src/routes/premium.routes.ts` ⭐ Premium endpoints

### Frontend UI
- `frontend/src/pages/HackathonDemo.tsx` ⭐ Demo page
- `frontend/src/services/api.ts` - API integration

### Testing
- `hackathon-demo.ts` - Demo script
- `test-hackathon-implementation.ts` - Test suite
- `run-demo.sh` - Quick demo runner
- `run-tests.sh` - Quick test runner

### Documentation
- `HACKATHON_SUBMISSION.md` - Full submission doc
- `HACKATHON_README.md` - Quick start guide
- `IMPLEMENTATION_COMPLETE.md` - Completion summary

---

## Next Steps

1. ✅ Test all 3 objectives through UI
2. ✅ Run automated tests
3. ✅ Record demo video
4. ✅ Update team info in HACKATHON_SUBMISSION.md
5. ✅ Submit to hackathon!

---

**Built for OriginTrail Hackathon 2025** 🚀

Demonstrating the future of decentralized reputation systems with multi-factor scoring, graph-based analysis, and fair data monetization.

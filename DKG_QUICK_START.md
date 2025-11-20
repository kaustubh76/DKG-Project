# 🚀 DKG Node Quick Start - For Hackathon

**Time**: 15-30 minutes | **Difficulty**: Medium | **Status**: Ready to Run

---

## ✅ Prerequisites Check

You have Node.js v25 ✅ (Required: v22+)

---

## 🎯 Quick Setup (Copy & Paste)

### Step 1: Clone DKG Node (5 minutes)

```bash
cd ~/Desktop
git clone https://github.com/OriginTrail/ot-node.git
cd ot-node
git checkout v8/release/testnet
```

### Step 2: Install Dependencies (3-5 minutes)

```bash
npm install --legacy-peer-deps
```

### Step 3: Get Testnet Tokens (2 minutes)

1. Visit: **https://neuroweb-testnet-faucet.origin-trail.network/**
2. Enter your address: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
3. Click "Request Tokens"
4. Wait 1-2 minutes

**Verify** you got tokens:
https://neuroweb-testnet.subscan.io/account/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD

---

## 🏃 Running the DKG Node

### Start Node (Terminal 1 - Keep Open!)

```bash
cd ~/Desktop/ot-node
npm run dev
```

**Expected Output:**
```
🚀 DKG Node starting...
📡 RPC server listening on port 8200
✅ Connected to NeuroWeb testnet
🗄️  Database initialized
✨ Node is ready!
```

### Verify Node (Terminal 2)

```bash
# Check node info
curl http://localhost:8200/info

# Should return JSON with version info
```

### Access Node Dashboard

Open browser: **http://localhost:8081/**

---

## 🔗 Connect Your Backend

**Good news**: Your backend is already configured!

The `.env` file has:
```bash
DKG_ENABLED=true
DKG_NODE_URL=http://localhost:8200
DKG_NODE_PORT=8200
```

**Restart backend** to connect:
```bash
# Terminal 3
cd "/Users/apple/Desktop/DKG Project/backend/api"
PORT=3000 npm run dev

# Look for: "✅ DKG service initialized successfully"
```

---

## 🧪 Test Knowledge Asset Creation

```bash
# Terminal 4 - Test creating a Knowledge Asset
curl -X POST http://localhost:3000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}' \
  | python3 -m json.tool
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "ual": "did:dkg:otp/2043/0x.../...",
    "reputation": {
      "baseScore": 454,
      "stakingTier": 2,
      "effectiveScore": 567
    },
    "message": "Reputation published to DKG successfully",
    "txHash": "0x...",
    "blockNumber": 12345
  }
}
```

🎉 **SUCCESS!** You've created your first Knowledge Asset on the OriginTrail DKG!

---

## 📊 What Just Happened?

Your reputation data was:
1. ✅ Converted to JSON-LD format (semantic web standard)
2. ✅ Published to OriginTrail Decentralized Knowledge Graph
3. ✅ Given a Universal Asset Locator (UAL)
4. ✅ Made verifiable and queryable on-chain

The UAL (`did:dkg:otp/2043/0x...`) is now a **permanent, verifiable reference** to this reputation score!

---

## 🎨 Full System Running

You should now have **4 services running**:

1. **DKG Node** (Terminal 1): `~/Desktop/ot-node` - Port 8200
2. **Backend API** (Terminal 2/3): Port 3000
3. **Frontend UI** (Auto-started): Port 3001
4. **Node Dashboard**: http://localhost:8081

---

## 🧪 More Tests

### Create Multiple Knowledge Assets

```bash
# Test with different addresses
addresses=("0xFc46DA4cbAbDca9f903863De571E03A39D9079aD" "0x0000000000000000000000000000000000000001")

for addr in "${addresses[@]}"; do
  echo "Creating Knowledge Asset for $addr..."
  curl -s -X POST http://localhost:3000/api/v1/dkg/publish \
    -H "Content-Type: application/json" \
    -d "{\"address\":\"$addr\"}" | python3 -m json.tool
  echo ""
  sleep 5
done
```

### Query Knowledge Asset

```bash
# Use the UAL from previous creation
UAL="did:dkg:otp/2043/0x..."  # Replace with actual UAL

curl -X GET "http://localhost:3000/api/v1/dkg/query?ual=$UAL" \
  | python3 -m json.tool
```

---

## 🐛 Troubleshooting

### Error: "Port 8200 already in use"

```bash
# Find and kill the process
lsof -i :8200
kill -9 <PID>
```

### Error: "Insufficient funds"

- Go back to the faucet
- Request more testnet NEURO tokens
- Wait 2 minutes and try again

### Error: "Database connection failed"

```bash
cd ~/Desktop/ot-node
npm run db:start
```

### Backend doesn't connect to DKG

1. Ensure DKG node is running (`curl http://localhost:8200/info`)
2. Check backend `.env` has `DKG_NODE_URL=http://localhost:8200`
3. Restart backend

---

## 📚 Knowledge Asset Structure

Your reputation data is stored as semantic web-compliant JSON-LD:

```json
{
  "@context": "https://schema.org/",
  "@type": ["Dataset", "CreativeWork"],
  "@id": "urn:dkg:reputation:0xYourAddress",
  
  "name": "Reputation Score for 0xYourAddress",
  "description": "AI-powered decentralized reputation score",
  
  "value": {
    "@type": "PropertyValue",
    "name": "Effective Reputation Score",
    "value": 567,
    "maxValue": 1000
  },
  
  "variableMeasured": [
    {
      "@type": "PropertyValue",
      "name": "Base Score",
      "value": 454
    },
    {
      "@type": "PropertyValue",
      "name": "Twitter Score",
      "value": 150
    },
    {
      "@type": "PropertyValue",
      "name": "GitHub Score",
      "value": 100
    },
    {
      "@type": "PropertyValue",
      "name": "OnChain Score",
      "value": 204
    },
    {
      "@type": "PropertyValue",
      "name": "Sybil Penalty",
      "value": 0
    }
  ],
  
  "stakingTier": {
    "@type": "PropertyValue",
    "name": "Staking Tier",
    "value": "Silver",
    "multiplier": 1.25
  },
  
  "sybilAnalysis": {
    "@type": "Assessment",
    "riskScore": 0,
    "riskLevel": "low",
    "factors": [ ... ]
  },
  
  "dateCreated": "2025-11-11T...",
  "creator": {
    "@type": "Organization",
    "name": "DKG Reputation System"
  }
}
```

This is **machine-readable** and **semantic web compliant** - exactly what Web3 needs!

---

## 🎬 For Demo/Presentation

### Show Judges:

1. **DKG Node Dashboard** (http://localhost:8081/)
   - "This is our local OriginTrail DKG node"
   
2. **Create Knowledge Asset via API**
   - Run the curl command above
   - Show the UAL returned
   
3. **Explain the Value**
   - "This reputation is now verifiable on the DKG"
   - "The UAL is permanent and can be queried by anyone"
   - "It's semantic web compliant (JSON-LD + schema.org)"
   - "This meets the hackathon requirement for DKG integration"

4. **Show the Data Structure**
   - Open DKG_QUICK_START.md
   - Scroll to "Knowledge Asset Structure"
   - "See how we follow semantic web standards"

---

## ✅ Success Checklist

Before demo, verify:

- [ ] DKG node running (`curl http://localhost:8200/info` works)
- [ ] Node dashboard accessible (http://localhost:8081/)
- [ ] Backend connected to DKG (check logs for "✅ DKG service initialized")
- [ ] Can create Knowledge Assets (test curl command succeeds)
- [ ] UAL is returned in response
- [ ] No errors in any logs
- [ ] Have 5-10 example UALs ready to show

---

## 📦 What to Submit for Hackathon

1. **GitHub Repo** with all code
2. **Video Demo** showing:
   - DKG node running
   - Creating a Knowledge Asset
   - The UAL being generated
   - Querying the asset
3. **Documentation** (this file + others)
4. **UALs** of example Knowledge Assets created

---

## 🚀 Production Deployment (Later)

For production, you'll want to:

1. Use a hosted DKG node (or run on cloud server)
2. Configure for OriginTrail Mainnet (not testnet)
3. Add authentication/API keys
4. Implement caching for frequently queried assets
5. Set up monitoring and alerts

But for the hackathon, **local testnet is perfect**! ✨

---

## 🆘 Need Help?

- **OriginTrail Discord**: https://discord.gg/origintrail (#developers channel)
- **DKG Docs**: https://docs.origintrail.io/
- **NeuroWeb Explorer**: https://neuroweb-testnet.subscan.io/
- **Your Setup Script**: `./setup-dkg-node.sh`

---

## 📝 Summary Commands

```bash
# Start everything (3 terminals)

# Terminal 1: DKG Node
cd ~/Desktop/ot-node && npm run dev

# Terminal 2: Backend
cd "/Users/apple/Desktop/DKG Project/backend/api" && PORT=3000 npm run dev

# Terminal 3: Test
curl -X POST http://localhost:3000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
```

---

**🎉 You're ready to create Knowledge Assets and win the hackathon!**

The DKG integration is the **key differentiator** that makes your project stand out. You're not just building another reputation system - you're building one that's **verifiable, semantic web compliant, and permanently stored on the OriginTrail DKG**!

Good luck! 🏆

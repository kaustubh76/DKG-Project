# DKG Node Setup Guide

**Purpose:** Set up an OriginTrail DKG node to create and query Knowledge Assets for the hackathon demo

**Time Required:** 30-45 minutes
**Status:** MANDATORY for hackathon submission

---

## Quick Summary

You have 2 options:
1. **Install and run a local DKG node** (Recommended for demo)
2. **Use an existing testnet node** (If local setup fails)

---

## Option 1: Local DKG Node Setup (Recommended)

### Prerequisites

1. **Node.js v22+** (REQUIRED)
   ```bash
   node --version
   # Should show v22.x.x or  
   ```

   If you need to upgrade:
   ```bash
   # Using nvm (recommended)
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   source ~/.zshrc  # or ~/.bashrc
   nvm install 22
   nvm use 22
   nvm alias default 22
   ```

2. **Git** installed

3. **NeuroWeb Testnet tokens** (free from faucet)

---

### Step 1: Clone DKG Node Repository

```bash
# Navigate to your projects directory
cd ~/Desktop

# Clone the DKG node repository
git clone https://github.com/OriginTrail/ot-node.git

# Navigate into the directory
cd ot-node

# Checkout latest stable version
git checkout v8/release/testnet
```

---

### Step 2: Install Dependencies

```bash
# Install packages
npm install

# If you get errors, try:
rm -rf node_modules package-lock.json
npm install
```

---

### Step 3: Configure the Node

```bash
# Copy the example configuration
cp .env.example .env

# Edit the configuration
nano .env
```

**Set these values in `.env`:**
```bash
# Node configuration
NODE_ENV=testnet
RPC_PORT=8200  # This is the port our backend will connect to

# Blockchain configuration
BLOCKCHAIN_IMPL=otp:testnet
OTP_NODE_RPC=https://lofar-testnet.origin-trail.network

# Your wallet (use the same wallet as in your backend .env)
BLOCKCHAIN_ACCOUNT_PUBLIC_KEY=0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
BLOCKCHAIN_ACCOUNT_PRIVATE_KEY=d15ba7076d9bc4d05135c6d9c22e20af053ba2b0d66f0b944ce5d66a8b3c8141

# Database
TRIPLE_STORE_IMPL=ot-blazegraph
```

Save and exit (Ctrl+X, then Y, then Enter)

---

### Step 4: Get Testnet Tokens

You need NeuroWeb testnet NEURO tokens to publish Knowledge Assets.

**Faucet:** https://neuroweb-testnet-faucet.origin-trail.network/

1. Visit the faucet
2. Enter your address: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
3. Request testnet tokens
4. Wait 1-2 minutes for tokens to arrive

**Verify you received tokens:**
```bash
# Check balance on block explorer:
# https://neuroweb-testnet.subscan.io/account/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

---

### Step 5: Start the DKG Node

```bash
# Start in development mode
npm run dev
```

**Expected output:**
```
🚀 DKG Node starting...
📡 RPC server listening on port 8200
✅ Connected to NeuroWeb testnet
🗄️  Database initialized
✨ Node is ready!
```

**Important:** Keep this terminal window open! The node must stay running.

---

### Step 6: Verify Node is Running

Open a NEW terminal window:

```bash
# Check node info
curl http://localhost:8200/info

# Should return JSON with node version and blockchain info
```

**Access the Node UI:**
- Open browser: http://localhost:8081/
- You should see the DKG Node dashboard

---

### Step 7: Update Backend Configuration

Your backend is already configured! The `.env` file has:

```bash
DKG_ENABLED=true
DKG_NODE_URL=http://localhost:8200
DKG_NODE_PORT=8200
DKG_BLOCKCHAIN=otp::testnet
DKG_PUBLIC_KEY=0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
DKG_PRIVATE_KEY=d15ba7076d9bc4d05135c6d9c22e20af053ba2b0d66f0b944ce5d66a8b3c8141
```

---

### Step 8: Test the Integration

```bash
# Start your backend (in a new terminal)
cd "/Users/apple/Desktop/DKG Project/backend/api"
PORT=3000 npm run dev
```

**Expected output:**
```
Initializing DKG service...
  Node URL: http://localhost:8200
  Port: 8200
  Blockchain: otp::testnet
✅ DKG service initialized successfully
  Node Version: 8.x.x
```

**Test creating a Knowledge Asset:**
```bash
# In another terminal
curl -X POST http://localhost:3000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}' \
  | jq .
```

**Expected response:**
```json
{
  "success": true,
  "ual": "did:dkg:otp/2043/0x.../...",
  "reputation": { ... },
  "message": "Reputation published to DKG successfully"
}
```

🎉 **Success!** You've created your first Knowledge Asset!

---

## Option 2: Hosted/Cloud DKG Node (Fallback)

If local setup doesn't work, you can use a hosted node:

### Check if Public Testnet Node Exists

```bash
# Try connecting to public testnet node
curl https://dkg-testnet.origintrail.io/info
```

If this works, update your `.env`:
```bash
DKG_NODE_URL=https://dkg-testnet.origintrail.io
DKG_NODE_PORT=443
```

**Note:** Public nodes may have rate limits or require authentication. Check OriginTrail Discord for current testnet node URLs.

---

## Troubleshooting

### Error: "Node.js version mismatch"

```bash
nvm use 22
nvm alias default 22
node --version  # Verify it's v22+
```

### Error: "Port 8200 already in use"

```bash
# Find what's using the port
lsof -i :8200

# Kill the process
kill -9 <PID>

# Or use a different port in .env:
RPC_PORT=8201
```

Then update backend `.env`:
```bash
DKG_NODE_PORT=8201
```

### Error: "Insufficient funds for transaction"

You need more testnet NEURO tokens:
1. Go to faucet again
2. Request more tokens
3. Wait 2-3 minutes
4. Try again

### Error: "Database connection failed"

```bash
# Make sure BlazegraphDB is installed and running
cd ot-node
npm run db:start
```

### Error: "DKG service not initialized"

Make sure:
1. DKG node is running (`npm run dev` in ot-node directory)
2. Port 8200 is accessible
3. Backend `.env` has correct `DKG_NODE_URL`
4. Backend is restarted after .env changes

---

## Verifying Everything Works

### Checklist:

- [ ] DKG node is running (check http://localhost:8081/)
- [ ] Node info accessible (curl http://localhost:8200/info)
- [ ] Backend connects to DKG (check backend logs for "✅ DKG service initialized")
- [ ] Can create Knowledge Assets (test with curl command above)
- [ ] UAL is returned in response
- [ ] No errors in backend or DKG node logs

---

## For the Hackathon Demo

### Before Demo:

1. **Start DKG node** (if not already running):
   ```bash
   cd ~/Desktop/ot-node
   npm run dev
   ```

2. **Start backend**:
   ```bash
   cd "/Users/apple/Desktop/DKG Project/backend/api"
   PORT=3000 npm run dev
   ```

3. **Verify DKG connection** in backend logs

### During Demo:

**Show judges:**
1. DKG Node UI (http://localhost:8081/) - "This is our local DKG node"
2. Create a Knowledge Asset via API
3. Show the UAL returned
4. Explain: "This reputation score is now verifiable on the OriginTrail DKG"

### If DKG Node Fails During Demo:

**Fallback explanation:**
> "We have the full DKG integration code ready. Due to [network/setup issue], we're experiencing connectivity problems with the node right now. In production, this would connect to a hosted DKG node. Let me show you the code and explain how it works..."

Then show:
- The DKG service code ([dkg.service.ts](backend/api/src/services/dkg.service.ts))
- The JSON-LD Knowledge Asset structure
- The SPARQL queries
- Emphasize: "The code is production-ready; we just need stable node connectivity"

---

## Knowledge Asset Structure

Your reputation data is stored as proper JSON-LD following schema.org:

```json
{
  "@context": "https://schema.org/",
  "@type": ["Dataset", "CreativeWork"],
  "@id": "urn:dkg:reputation:0xYourAddress",
  "name": "Reputation Score for 0xYourAddress",
  "description": "Decentralized reputation score...",

  "identifier": "0xYourAddress",
  "value": {
    "@type": "PropertyValue",
    "name": "Effective Reputation Score",
    "value": 681,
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
      "name": "PageRank Score",
      "value": 723
    },
    // ... more metrics
  ],

  "dateCreated": "2025-01-10T...",
  "creator": {
    "@type": "Organization",
    "name": "DKG Social Graph Reputation System"
  }
}
```

This is **semantic web compliant** and **machine-readable** - exactly what the hackathon is looking for!

---

## Next Steps After Setup

Once your DKG node is running:

1. ✅ **Test creating 5-10 Knowledge Assets** for different addresses
2. ✅ **Save the UALs** for demo purposes
3. ✅ **Test SPARQL queries** to retrieve assets
4. ✅ **Integrate with frontend** to display UALs
5. ✅ **Practice the demo** showing asset creation

---

## Resources

- **DKG Documentation:** https://docs.origintrail.io/
- **Node Services Guide:** https://docs.origintrail.io/getting-started/dkg-node-services
- **OriginTrail Discord:** https://discord.gg/origintrail (for support)
- **NeuroWeb Testnet Explorer:** https://neuroweb-testnet.subscan.io/
- **DKG Testnet Explorer:** (check Discord for link)

---

## Summary

**What you've accomplished:**
✅ Set up a local OriginTrail DKG node
✅ Connected your backend to the DKG
✅ Configured wallet and blockchain access
✅ Can create Knowledge Assets programmatically
✅ Have SPARQL querying capability
✅ Meet the HARD REQUIREMENT for the hackathon

**This is the critical piece that makes your submission valid!** 🏆

---

**Questions? Issues?**
Check the troubleshooting section or ask in OriginTrail Discord #developers channel.

**Ready to create Knowledge Assets?** Run the test command above and watch the magic happen! ✨

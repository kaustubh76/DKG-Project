# UAL Complete Guide - How UALs Actually Work

**You're right** - I was telling you to "get the UAL" but not explaining where it comes from!

---

## 🎯 Understanding UALs

### What is a UAL?

**UAL = Uniform Asset Locator**

It's like a URL, but for Knowledge Assets on the DKG blockchain.

### UAL Structure

```
did:dkg:blockchain:chainId/contractAddress/tokenId#fragment
```

**Example**:
```
did:dkg:otp:2043/0x5cac41237127f94c2d21dae0b14bfefa99880630/318322
```

**Parts Explained**:
- `did:dkg` = DID (Decentralized Identifier) for DKG
- `otp:2043` = OriginTrail Parachain, Chain ID 2043 (mainnet) or 20430 (testnet)
- `0x5cac...0630` = **NFT Smart Contract Address** (where Knowledge Asset is stored)
- `318322` = **Token ID** (specific NFT in that contract)
- `#fragment` = Optional reference to specific property

---

## 🔑 The Key Question: Where Does the UAL Come From?

**There are 2 ways to get a UAL:**

### Option A: Someone Already Published the Data ✅
The Guardian team publishes their social graph to DKG → An NFT is created → UAL is generated

**In this case**: You just need to FIND the existing UAL

### Option B: No One Has Published It Yet ❌
No Guardian data on DKG yet → You create your own demo dataset → Publish it → Get your own UAL

**In this case**: You CREATE a new UAL by publishing data

---

## 📍 Step 1: Check if Guardian Data Exists

Let's search the DKG first to see if Guardian has already published their data.

### Run the Search Script

```bash
cd backend/api
npx ts-node src/scripts/search-dkg-assets.ts
```

**This will**:
- Search DKG for Guardian-related assets
- Show you any existing UALs
- Tell you if Guardian data is available

**Expected Output** (if found):
```
✅ Found Assets:

1. UAL: did:dkg:otp:20430/0xabc.../12345
   Contract: 0xabc...
   Token ID: 12345

📋 Add to .env:
   GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp:20430/0xabc.../12345
```

**If NOT found**:
```
❌ No Guardian assets found on DKG testnet

Options:
1. Ask in Discord if Guardian will publish data
2. Create your own demo social graph dataset
```

---

## 📍 Step 2A: If Guardian Data EXISTS

### Scenario: Search found a UAL ✅

```bash
# 1. Copy the UAL from search results
GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp:20430/0xYOUR_CONTRACT/12345

# 2. Add to .env
echo "GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp:20430/..." >> backend/api/.env

# 3. Restart backend
cd backend/api && npm run dev

# 4. Test ingestion
curl -X POST http://localhost:8000/api/v1/ingestion/ingest \
  -d '{"platforms": ["twitter"], "limit": 100}'
```

**Done!** PageRank will work with real Guardian data.

---

## 📍 Step 2B: If Guardian Data DOES NOT Exist

### Scenario: Search found nothing ❌

**You have 2 options:**

### Option 1: Ask in Discord (RECOMMENDED)

Maybe Guardian data will be published soon:

**Discord**: https://discord.gg/origintrail

**Message**:
```
Hi! For Challenge 3, I searched the DKG for Guardian Agent data but didn't find it.

Has Umanitek published the Guardian social graph to DKG testnet yet?
If not, will it be available before the hackathon deadline?

UAL format expected: did:dkg:otp:20430/0x.../tokenId
```

### Option 2: Create Your Own Demo Dataset (IMMEDIATE)

This lets you complete your project NOW without waiting!

#### Step 1: Check DKG Keys

```bash
# Check if you have DKG keys in .env
cat backend/api/.env | grep DKG_
```

**If missing**, create wallet:
```bash
cd contracts
npx hardhat run scripts/create-wallet.js
```

**Then add to `.env`**:
```bash
DKG_PUBLIC_KEY=0xYourPublicKey
DKG_PRIVATE_KEY=0xYourPrivateKey
```

#### Step 2: Get Testnet NEURO (Gas Fees)

Publishing to DKG requires NEURO tokens for gas.

**Discord**: https://discord.gg/origintrail

```
!fundme_neuroweb
```

Provide your public address when asked.

#### Step 3: Run Demo Asset Creator

```bash
cd backend/api
npx ts-node src/scripts/create-demo-social-graph.ts
```

**This will**:
1. Generate 50 demo users (Twitter, Reddit, TikTok, YouTube)
2. Create 150 social connections (follows)
3. Format as JSON-LD Knowledge Asset
4. Publish to DKG (creates NFT on NeuroWeb Testnet)
5. **Return your UAL!**

**Expected Output**:
```
✅ SUCCESS! Knowledge Asset Created!

📋 Asset Details:
   UAL: did:dkg:otp:20430/0xNEW_CONTRACT/123
   NFT Contract: 0xNEW_CONTRACT_ADDRESS
   Token ID: 123

🎯 Next Steps:
   Add to .env:
   GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp:20430/0xNEW_CONTRACT/123
```

#### Step 4: Use Your New UAL

```bash
# Add to .env
echo "GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp:20430/0xYOUR_NEW_UAL" >> backend/api/.env

# Restart
npm run dev

# Test
curl -X POST http://localhost:8000/api/v1/ingestion/ingest
```

---

## 📊 How Publishing to DKG Creates a UAL

### The Publishing Process

When you call `dkg.asset.create()`:

1. **DKG creates NFT**:
   - Mints NFT on NeuroWeb Testnet
   - NFT contract address = part of UAL
   - Token ID = part of UAL

2. **Stores your data**:
   - Knowledge Asset stored on DKG nodes
   - Blockchain anchor created
   - Cryptographically signed

3. **Returns UAL**:
   ```typescript
   const result = await dkg.asset.create(data, { epochsNum: 2 });
   // result.UAL = did:dkg:otp:20430/0xContractAddress/TokenID
   ```

4. **UAL components**:
   - **Contract Address**: Where the NFT lives
   - **Token ID**: Specific NFT number
   - Together they uniquely identify your Knowledge Asset

---

## 🎯 TLDR; What You Should Do

### Immediate Actions (RIGHT NOW)

**Step 1**: Search for existing Guardian UAL
```bash
cd backend/api
npx ts-node src/scripts/search-dkg-assets.ts
```

**Step 2**: Based on results:

#### If UAL Found ✅
```bash
# Use it immediately
echo "GUARDIAN_KNOWLEDGE_BASE_UAL=FOUND_UAL" >> .env
npm run dev
```

#### If UAL NOT Found ❌

**Option A**: Ask Discord (wait for response)
```
"Has Guardian published their social graph to DKG testnet?"
```

**Option B**: Create demo data (immediate - no waiting!)
```bash
# Publish your own demo dataset
npx ts-node src/scripts/create-demo-social-graph.ts
# Use the UAL it returns
```

---

## 💡 Which Approach is Better for Hackathon?

### For Hackathon Demo

**I recommend Option 2B (Create Demo Data)** because:

✅ **No waiting** - works immediately
✅ **Shows technical skill** - you published to DKG yourself!
✅ **Production-ready code** - same code works with real Guardian data
✅ **Demonstrates architecture** - proves your system works

**Just clearly label it**:
```markdown
## Demo Data Notice

This demo uses a sample social graph dataset published to DKG.
The system architecture is identical to using real Guardian data -
simply swap the UAL to use production Guardian knowledge base.

Demo UAL: did:dkg:otp:20430/0xYOUR_DEMO_CONTRACT/123
```

### For Production

Once Guardian publishes their data:
1. Get their UAL from Discord/docs
2. Update `.env` with real Guardian UAL
3. Restart backend
4. Same code, real data!

---

## 🔧 Troubleshooting

### "Error: Insufficient funds"

**Problem**: Need NEURO tokens for gas

**Solution**:
```bash
# Discord: !fundme_neuroweb
# Provide your DKG_PUBLIC_KEY address
```

### "Error: DKG keys not found"

**Problem**: No DKG_PUBLIC_KEY or DKG_PRIVATE_KEY in .env

**Solution**:
```bash
cd contracts
npx hardhat run scripts/create-wallet.js
# Add output to backend/api/.env
```

### "Error: Cannot connect to DKG"

**Problem**: Network issue or wrong endpoint

**Solution**:
```bash
# Test connection
curl https://v6-dkg-testnet.origin-trail.network/info

# If timeout, check network/VPN
```

---

## 📋 Summary

**Where does UAL come from?**
- Publishing a Knowledge Asset to DKG creates an NFT
- The NFT's contract address + token ID = UAL
- Format: `did:dkg:blockchain:chainId/contractAddress/tokenId`

**How to get Guardian UAL?**
1. ✅ Search DKG (maybe already published)
2. ❌ If not found: Ask Discord OR create demo data

**Recommended for hackathon?**
- **Create demo data NOW** (shows initiative!)
- Swap to real Guardian UAL later if available

**Scripts I created for you**:
1. `search-dkg-assets.ts` - Find existing UALs
2. `create-demo-social-graph.ts` - Publish your own demo data

---

## 🚀 Next Step

**Run this RIGHT NOW**:

```bash
cd backend/api

# First, search for Guardian
npx ts-node src/scripts/search-dkg-assets.ts

# If not found, create demo
npx ts-node src/scripts/create-demo-social-graph.ts
```

Within 5 minutes you'll either:
- ✅ Have Guardian's UAL, OR
- ✅ Have your own demo UAL

**Either way, your PageRank feature will be working!** 🎯

---

**Last Updated**: 2025-11-27
**Status**: Clear actionable steps provided
**Time to Complete**: < 15 minutes

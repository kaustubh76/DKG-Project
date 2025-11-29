# How to Find Guardian Agent UAL - Complete Guide

**Goal**: Find the Universal Asset Locator (UAL) for Guardian Agent knowledge base on OriginTrail DKG

---

## 🎯 What is a UAL?

**UAL (Uniform Asset Locator)** = Unique identifier for Knowledge Assets on the DKG

**Format**:
```
did:dkg:blockchain:chainId/contractAddress/tokenId#fragment
```

**Example (Mainnet)**:
```
did:dkg:otp:2043/0x5cac41237127f94c2d21dae0b14bfefa99880630/318322
```

**Expected for Guardian (Testnet)**:
```
did:dkg:otp:20430/0x.../tokenId
```

---

## 📍 Method 1: Ask in Discord (FASTEST - Recommended)

### Step 1: Join OriginTrail Discord

**Link**: https://discord.gg/origintrail

### Step 2: Go to #hackathon-support Channel

### Step 3: Post This Message

```
Hi! For the OriginTrail Hackathon Challenge 3 (Social Graph Reputation),
I need the UAL for the Guardian Agent knowledge base mentioned in the docs.

According to the challenge description:
"A real-world social network dataset is available, derived from Umanitek's
Guardian Agent knowledge base on the DKG, containing Twitter, Reddit, TikTok,
and YouTube content."

Could you please provide the UAL so I can query this data?

My project is ready - just need the UAL to complete the integration!
```

### Expected Response

Something like:
```
GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp:20430/0x.../12345
```

**ETA**: Should get response within minutes to hours

---

## 📍 Method 2: Check Hackathon Documentation

### Check These Sources

1. **Hackathon GitHub Repository**
   - Look for `challenge-3.md` or similar
   - Check for `resources.md` or `datasets.md`
   - Search files for "UAL" or "Guardian"

2. **Hackathon Website**
   - Resources section
   - Challenge 3 details page
   - FAQ or Setup Guide

3. **Email from Organizers**
   - Search inbox for "Guardian" or "UAL"
   - Check hackathon registration confirmation
   - Look for setup instructions email

4. **Hackathon Slack/Discord Pins**
   - Check pinned messages in channels
   - Search for "Guardian UAL"
   - Look in announcements

---

## 📍 Method 3: DKG Explorer Search

### Option A: Web UI

1. **Go to**: https://dkg.origintrail.io/explore

2. **Switch to Testnet**:
   - Look for network selector
   - Choose "NeuroWeb Testnet" or similar

3. **Search**:
   - Enter: "Guardian Agent"
   - Or: "Umanitek"
   - Or: "social network dataset"

4. **Look for** Knowledge Assets with:
   - Twitter, Reddit, TikTok, YouTube data
   - Published by Umanitek
   - Tagged with "hackathon" or "challenge-3"

5. **Copy the UAL** from asset details

### Option B: Direct URL

Try these URLs (replace with actual testnet explorer):
```
https://dkg.origintrail.io/explore?search=Guardian
https://dkg.origintrail.io/explore?search=Umanitek
```

---

## 📍 Method 4: Query DKG Programmatically

### Using the Script I Created

```bash
cd backend/api

# Install dependencies if needed
npm install

# Run the UAL finder script
npx ts-node src/scripts/find-guardian-ual.ts
```

**This will**:
- Search DKG for Guardian-related assets
- Show all found UALs
- Give you the exact `.env` configuration needed

### Manual DKG Query (Alternative)

If you have `dkg.js` installed:

```typescript
import DKG from 'dkg.js';

const dkg = new DKG({
  environment: 'testnet',
  endpoint: 'https://v6-dkg-testnet.origin-trail.network',
  port: 8900
});

const results = await dkg.asset.search({
  query: 'Guardian Agent',
  resultType: 'entities'
});

console.log('Found UALs:', results.map(r => r.UAL));
```

---

## 📍 Method 5: Check Sample Code / Examples

### Look for Hackathon Examples

1. **Check if organizers provided**:
   - Sample code repository
   - Starter template
   - Example `.env` file

2. **Search for**:
   - `.env.example`
   - `config.example.ts`
   - `setup-guide.md`

3. **Guardian UAL might be**:
   - Already in example files
   - Commented out in config
   - In setup documentation

---

## 📍 Method 6: Network Inspection (Advanced)

### If Guardian MCP is Available

If there's a Guardian MCP demo or web interface:

1. **Open browser DevTools** (F12)

2. **Go to Network tab**

3. **Interact with Guardian demo**

4. **Look for API calls**:
   - Search for "UAL" in responses
   - Check for DKG asset references
   - Find knowledge graph queries

5. **Extract UAL** from API responses

---

## 🔧 What to Do Once You Have the UAL

### Step 1: Add to Environment

```bash
# backend/api/.env
GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp:20430/0x.../tokenId
```

### Step 2: Restart Backend

```bash
cd backend/api
npm run dev
```

### Step 3: Test DKG Connection

```bash
curl http://localhost:8000/api/v1/dkg/stats
```

### Step 4: Test Guardian Query

```bash
curl -X POST http://localhost:8000/api/v1/ingestion/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "platforms": ["twitter"],
    "limit": 100,
    "mapToAddresses": true
  }'
```

**Expected Response**:
```json
{
  "nodesCreated": 100,
  "edgesCreated": 400,
  "addressesMapped": 50,
  "duration": 5000
}
```

### Step 5: Verify Comprehensive Analysis

```bash
# Open in browser
open http://localhost:3002/comprehensive-analysis

# Click "Graph Analysis" tab
# Click "Ingest Guardian Social Graph Data"
# Should see: "✅ Ingested: 100 nodes, 400 edges"
```

---

## ❓ What If Guardian UAL Doesn't Exist?

### Scenario 1: Data Not Yet Published

If Guardian hasn't published the dataset to DKG testnet yet:

**Ask in Discord**:
```
Is the Guardian Agent dataset already published to DKG testnet?
If not, when will it be available, or should we create sample data?
```

### Scenario 2: Restricted Access

If Guardian UAL requires authentication:

**Ask in Discord**:
```
Does the Guardian UAL require access credentials?
If so, how do hackathon participants get access?
```

### Scenario 3: Use Alternative Data

If Guardian data isn't available:

**Option A: Create Sample Dataset**

1. Create a small social graph (100-1000 nodes)
2. Publish it to DKG yourself
3. Use that UAL for demo
4. Clearly label as "demonstration dataset"

**Option B: Use Public DKG Data**

1. Search DKG for any social network datasets
2. Use publicly available knowledge assets
3. Adapt your code to work with that format

**Option C: Demo Without Guardian** (Current Status)

Your system already works without Guardian:
- ✅ Tokenomics (TRAC staking)
- ✅ On-chain analysis
- ✅ 7-factor Sybil detection
- ✅ x402 payments
- ⏸️ PageRank (requires Guardian or alternative data)

You can submit with 4/5 features working (still a strong submission!)

---

## 🎯 Priority Action Plan

### Immediate (Right Now)

1. ✅ **Join Discord**: https://discord.gg/origintrail

2. ✅ **Post in #hackathon-support** (use template above)

3. ⏳ **Wait for response** (usually < 1 hour)

### While Waiting (30 min)

4. ✅ **Check hackathon docs** for UAL references

5. ✅ **Search DKG Explorer**: https://dkg.origintrail.io/explore

6. ✅ **Run the finder script**:
   ```bash
   cd backend/api
   npx ts-node src/scripts/find-guardian-ual.ts
   ```

### If No Response (After 2-4 hours)

7. ⚠️ **Follow up in Discord**:
   ```
   Still looking for Guardian Agent UAL for Challenge 3.
   Is there a resource page or docs link I should check?
   ```

8. ⚠️ **Check with teammates** (if in a team):
   - Maybe someone else has the UAL
   - Check team chat/emails

9. ⚠️ **Email organizers**:
   - Use hackathon support email
   - Subject: "Guardian UAL needed for Challenge 3"

### Fallback (If UAL Not Available)

10. 💡 **Create demo dataset**:
    - Generate sample social graph
    - Publish to DKG yourself
    - Document as "demonstration data"
    - Still shows technical capability!

---

## 📊 Expected UAL Format Reference

Based on DKG documentation and your testnet setup:

```
DID:     did
Method:  dkg
Network: otp:20430  (NeuroWeb Testnet)
Address: 0x[40 hex chars]
Token:   [numeric ID]
```

**Full Example**:
```
did:dkg:otp:20430/0x1234567890abcdef1234567890abcdef12345678/98765
```

**With Fragment** (optional - for specific property):
```
did:dkg:otp:20430/0x.../98765#socialGraph
```

---

## ✅ Validation Checklist

Once you get a UAL, verify it's correct:

- [ ] Starts with `did:dkg:`
- [ ] Contains blockchain network (e.g., `otp:20430`)
- [ ] Has valid Ethereum address (0x...)
- [ ] Has numeric token ID
- [ ] Matches testnet (not mainnet)
- [ ] Can be queried via DKG API

**Test it**:
```bash
curl "https://v6-dkg-testnet.origin-trail.network/assets/get?ual=YOUR_UAL"
```

---

## 🆘 Need Help?

### Discord Channels

- `#hackathon-support` - General hackathon help
- `#hackathon-challenge-3` - Specific to your challenge
- `#developers` - Technical DKG questions
- `#dkg-mainnet` or `#dkg-testnet` - Network-specific

### Resources

- **DKG Docs**: https://docs.origintrail.io/
- **DKG.js Docs**: https://github.com/OriginTrail/dkg.js
- **Explorer**: https://dkg.origintrail.io/
- **Discord**: https://discord.gg/origintrail

---

## 📝 Quick Reference Commands

```bash
# Join Discord
open https://discord.gg/origintrail

# Run UAL finder
cd backend/api && npx ts-node src/scripts/find-guardian-ual.ts

# Search DKG Explorer
open "https://dkg.origintrail.io/explore?search=Guardian"

# Test UAL (after getting it)
curl "https://v6-dkg-testnet.origin-trail.network/assets/get?ual=YOUR_UAL"

# Add to .env
echo "GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:..." >> backend/api/.env

# Restart backend
cd backend/api && npm run dev

# Test ingestion
curl -X POST http://localhost:8000/api/v1/ingestion/ingest \
  -d '{"platforms": ["twitter"], "limit": 100}'
```

---

## Summary

**Fastest Method**: Ask in Discord (#hackathon-support)

**Most Reliable**: Combination of Discord + Documentation search

**Fallback**: Create sample dataset if Guardian not available

**Current Status**:
- Everything else is working ✅
- Just need Guardian UAL to complete PageRank feature
- Can submit without it if necessary (4/5 features still impressive!)

---

**Next Step**: Join Discord NOW and ask for the UAL! 🚀

**Last Updated**: 2025-11-27
**Priority**: HIGH - Blocking PageRank feature

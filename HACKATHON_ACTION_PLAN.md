# Hackathon Action Plan - 48-Hour Sprint to Victory

**Goal:** Transform our 90% complete solution into a WINNING hackathon submission
**Deadline:** 48 hours from now
**Critical Path:** DKG Edge Node integration (HARD REQUIREMENT)

---

## Hour-by-Hour Breakdown

### Phase 1: DKG Integration (Hours 1-6) 🚨 CRITICAL

#### Hour 1-2: DKG Edge Node Setup
**Status:** IN PROGRESS
**Goal:** Get a DKG node running locally

**Steps:**
1. Check if DKG node is already installed
   ```bash
   docker ps | grep dkg-node
   ```

2. If not, install DKG Edge Node:
   ```bash
   # Option A: Docker (Recommended)
   docker pull origintrail/dkg-node:latest

   # Option B: NPM package
   npm install -g dkg-edge-node
   ```

3. Configure DKG Node:
   ```bash
   # Create config file
   cat > ~/.dkg-config.json <<EOF
   {
     "endpoint": "http://localhost:8900",
     "blockchain": {
       "name": "otp:20430",
       "rpcEndpoint": "https://base-sepolia.g.alchemy.com/v2/YOUR_KEY"
     }
   }
   EOF
   ```

4. Start DKG Node:
   ```bash
   # Docker method
   docker run -d \
     --name dkg-node \
     -p 8900:8900 \
     -v ~/.dkg-config.json:/app/config.json \
     origintrail/dkg-node:latest

   # Or local method
   dkg-node start
   ```

5. Test health:
   ```bash
   curl http://localhost:8900/health
   # Expected: {"status": "running", "version": "..."}
   ```

**Success Criteria:**
- ✅ DKG node responds to health checks
- ✅ Can access http://localhost:8900
- ✅ Blockchain connection confirmed

---

#### Hour 3-4: Knowledge Asset Creation

**Goal:** Store reputation data as DKG Knowledge Assets

**Implementation:**

1. **Update backend/.env:**
   ```bash
   DKG_NODE_URL=http://localhost:8900
   DKG_BLOCKCHAIN_NAME=otp:20430
   DKG_PUBLIC_KEY=your_wallet_public_key
   DKG_PRIVATE_KEY=your_wallet_private_key
   ```

2. **Test dkg.service.ts:**
   ```bash
   cd backend/api
   npx ts-node -e "
   import { DKGService } from './src/services/dkg.service';
   const dkg = new DKGService();

   dkg.createReputationAsset({
     address: '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD',
     baseScore: 454,
     pagerankScore: 723,
     stakingTier: 'Gold',
     effectiveScore: 681,
     sybilProbability: 5,
     breakdown: { onchain: 454, pagerank: 723, social: 120 }
   }).then(ual => console.log('Created UAL:', ual));
   "
   ```

3. **Create Integration Endpoint:**
   ```typescript
   // backend/api/src/controllers/dkg.controller.ts
   export class DKGController {
     async publishReputation(req, res) {
       const { address } = req.body;

       // Get reputation data
       const reputation = await reputationService.calculate(address);

       // Store to DKG
       const ual = await dkgService.createReputationAsset(reputation);

       res.json({ ual, reputation });
     }
   }
   ```

4. **Test Full Flow:**
   ```bash
   curl -X POST http://localhost:3000/api/v1/dkg/publish \
     -H "Content-Type: application/json" \
     -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
   ```

**Success Criteria:**
- ✅ Knowledge Asset created successfully
- ✅ UAL returned (e.g., `did:dkg:otp:20430/0x...`)
- ✅ Can query asset back from DKG
- ✅ Proper JSON-LD format

**Deliverables:**
- Working DKG integration
- At least 5 sample Knowledge Assets created
- Screenshot of DKG asset in explorer

---

#### Hour 5-6: SPARQL Queries & Frontend Integration

**Goal:** Query DKG assets and display in UI

**Implementation:**

1. **Create SPARQL Queries:**
   ```typescript
   // backend/api/src/services/dkg.service.ts

   async queryReputationByAddress(address: string) {
     const query = `
       PREFIX reputation: <https://reputation.dkg.org/>
       PREFIX dkg: <https://dkg.org/ontology/>

       SELECT ?asset ?score ?tier ?sybilProb
       WHERE {
         ?asset dkg:ethereumAddress "${address}" .
         ?asset reputation:effectiveScore ?score .
         ?asset reputation:stakingTier ?tier .
         ?asset reputation:sybilProbability ?sybilProb .
       }
       ORDER BY DESC(?score)
       LIMIT 1
     `;

     return await this.dkg.graph.query(query, 'SELECT');
   }
   ```

2. **Add to Reputation Page:**
   ```typescript
   // frontend/src/pages/Reputation.tsx

   const fetchFromDKG = async (address: string) => {
     const response = await api.get(`/dkg/query/${address}`);
     setDkgData(response.data);
   };

   // Display UAL in UI
   {dkgData && (
     <div className="mt-4 p-4 bg-blue-50 rounded">
       <h3>DKG Knowledge Asset</h3>
       <p className="font-mono text-sm">{dkgData.ual}</p>
       <a href={`https://dkg.origintrail.io/explore?ual=${dkgData.ual}`}>
         View on DKG Explorer →
       </a>
     </div>
   )}
   ```

3. **Test End-to-End:**
   - Open reputation page
   - Search for address
   - Verify "View on DKG" link appears
   - Click link → should open DKG explorer

**Success Criteria:**
- ✅ SPARQL queries return data
- ✅ UI shows DKG asset link
- ✅ Can view asset in DKG explorer
- ✅ Provenance chain visible

---

### Phase 2: Demo Enhancement (Hours 7-12)

#### Hour 7-8: x402 Payment Flow Polish

**Goal:** Make payment demo seamless and impressive

**Tasks:**

1. **Create Demo Payment Page:**
   ```typescript
   // frontend/src/pages/PaymentDemo.tsx

   const PremiumFeatureCard = ({ feature }) => (
     <Card>
       <h3>{feature.name}</h3>
       <p>{feature.description}</p>
       <p className="text-2xl font-bold">{feature.price} ETH</p>
       <Button onClick={() => purchaseFeature(feature)}>
         Purchase with x402
       </Button>
     </Card>
   );

   const features = [
     {
       name: "Detailed Reputation Analysis",
       price: "0.01",
       resource: "reputation:detailed"
     },
     {
       name: "Sybil Risk Report",
       price: "0.02",
       resource: "sybil:advanced"
     },
     {
       name: "Historical Data Export",
       price: "0.03",
       resource: "historical:data"
     }
   ];
   ```

2. **Add Payment Success Animation:**
   - Show loading spinner during payment
   - Display success checkmark
   - Reveal purchased data with fade-in

3. **Test Payment Flow:**
   ```bash
   # Terminal 1: Backend
   cd backend/api && npm run dev

   # Terminal 2: Frontend
   cd frontend && npm run dev

   # Browser: Test payment
   1. Go to /payment
   2. Click "Purchase"
   3. Approve MetaMask
   4. Verify data unlocks
   ```

**Success Criteria:**
- ✅ Smooth UX (no errors)
- ✅ Clear HTTP 402 → Payment → Success flow
- ✅ Data displays after payment
- ✅ Transaction recorded on-chain

---

#### Hour 9-10: PageRank + Staking Integration

**Goal:** Show how graph analysis + tokens = unhackable reputation

**Tasks:**

1. **Enhanced Reputation Breakdown:**
   ```typescript
   // backend/api/src/services/reputation-integration.service.ts

   async calculateHybridScore(address: string) {
     // Get PageRank score
     const pagerankScore = await pagerankService.getScore(address);

     // Get staking info
     const stake = await stakingService.getUserStake(address);
     const tier = this.getTier(stake.amount);
     const multiplier = this.getMultiplier(tier);

     // Get Sybil risk
     const sybilRisk = await sybilService.analyze(address);
     const sybilPenalty = 1 - (sybilRisk.riskScore / 100);

     // Calculate final score
     const baseScore = pagerankScore.pagerankScore || 0;
     const stakingBoost = baseScore * (multiplier - 1);
     const finalScore = (baseScore + stakingBoost) * sybilPenalty;

     return {
       baseScore,
       pagerankContribution: pagerankScore.pagerankScore || 0,
       stakingBoost,
       sybilPenalty,
       finalScore: Math.round(finalScore),
       breakdown: {
         graph: baseScore,
         staking: stakingBoost,
         penalty: (1 - sybilPenalty) * baseScore
       }
     };
   }
   ```

2. **Visualize in Frontend:**
   ```typescript
   // frontend/src/pages/Reputation.tsx

   <div className="grid grid-cols-3 gap-4">
     <Card>
       <h4>Graph Score</h4>
       <p className="text-3xl">{breakdown.graph}</p>
       <p className="text-sm">From PageRank analysis</p>
     </Card>

     <Card>
       <h4>Staking Boost</h4>
       <p className="text-3xl text-green-600">+{breakdown.staking}</p>
       <p className="text-sm">{tier} tier multiplier</p>
     </Card>

     <Card>
       <h4>Sybil Penalty</h4>
       <p className="text-3xl text-red-600">-{breakdown.penalty}</p>
       <p className="text-sm">{sybilRisk}% risk detected</p>
     </Card>
   </div>

   <div className="mt-6">
     <h4>Final Reputation Score</h4>
     <p className="text-6xl font-bold">{finalScore}</p>
   </div>
   ```

**Success Criteria:**
- ✅ Clear visualization of hybrid scoring
- ✅ Shows PageRank + Tokens working together
- ✅ Judges can understand immediately

---

#### Hour 11-12: Mock Guardian Agent Data

**Goal:** Show realistic social graph data (since real MCP may not be available)

**Tasks:**

1. **Generate Rich Mock Dataset:**
   ```typescript
   // backend/api/src/services/guardian-mcp.service.ts

   private generateRealisticDataset(size: number = 500): GuardianDataset {
     // Create power-law distribution (realistic social network)
     const nodes = [];
     const edges = [];

     // Influential users (5%)
     for (let i = 0; i < size * 0.05; i++) {
       nodes.push({
         id: `influencer_${i}`,
         platform: 'twitter',
         followerCount: 10000 + Math.random() * 90000,
         verified: true,
         accountAge: 1000 + Math.random() * 1000
       });
     }

     // Regular users (85%)
     for (let i = 0; i < size * 0.85; i++) {
       nodes.push({
         id: `user_${i}`,
         platform: this.randomPlatform(),
         followerCount: 100 + Math.random() * 5000,
         verified: Math.random() > 0.95,
         accountAge: 365 + Math.random() * 1095
       });
     }

     // Sybil cluster (10%)
     for (let i = 0; i < size * 0.1; i++) {
       nodes.push({
         id: `sybil_${i}`,
         platform: 'twitter',
         followerCount: 10 + Math.random() * 50,
         verified: false,
         accountAge: 1 + Math.random() * 30 // New accounts
       });
     }

     // Create edges with preferential attachment
     // (high-follower nodes get more connections)
     for (const node of nodes) {
       const connectionCount = this.getConnectionCount(node.followerCount);
       for (let i = 0; i < connectionCount; i++) {
         const target = this.selectTargetByPreference(nodes);
         edges.push({
           source: node.id,
           target: target.id,
           type: 'follow',
           weight: 1.0
         });
       }
     }

     return { nodes, edges, metadata: {...} };
   }
   ```

2. **Load into Neo4j (if available):**
   ```bash
   # Start Neo4j
   docker run -d \
     --name neo4j \
     -p 7474:7474 -p 7687:7687 \
     -e NEO4J_AUTH=neo4j/password \
     neo4j:latest

   # Import data
   npx ts-node backend/api/scripts/import-guardian-data.ts
   ```

3. **Run PageRank:**
   ```bash
   cd backend/reputation-engine
   python3 src/run_pagerank.py
   ```

**Success Criteria:**
- ✅ 500+ node social graph
- ✅ Realistic distribution (power-law)
- ✅ Clear Sybil clusters
- ✅ PageRank identifies influencers

---

### Phase 3: Documentation & Demo (Hours 13-24)

#### Hour 13-16: Demo Video Recording

**Goal:** Professional 5-minute walkthrough

**Script:**

```
[0:00-0:30] Introduction
"Hi, I'm [name] and I built an unhackable reputation system
that solves the bot account problem using tokenomics,
graph theory, and OriginTrail's Decentralized Knowledge Graph."

[0:30-1:30] Problem Statement
"Every social platform faces the same problem: Sybil attacks.
One person creates thousands of fake accounts to manipulate
votes, spread misinformation, or game the system. Traditional
reputation systems fail because creating accounts is free.

We change that."

[1:30-3:00] The Solution - Live Demo
[Screen recording of:]
1. Dashboard overview (15 sec)
2. Staking tokens → Get reputation boost (30 sec)
3. Sybil detection catching fake cluster (45 sec)
4. PageRank leaderboard showing top users (30 sec)

[3:00-4:00] Innovation Highlights
"What makes this unique:

1. HYBRID SCORING: We combine PageRank graph analysis
   with token staking. You can't buy reputation, you have
   to earn it through genuine connections AND stake capital.

2. DKG INTEGRATION: Every score is stored on OriginTrail
   as a verifiable Knowledge Asset with provenance.

3. x402 PAYMENTS: Premium features use HTTP 402 protocol -
   the future of machine-to-machine commerce."

[4:00-4:45] Technical Proof
[Show quickly:]
- GitHub repo (13,000 lines of code)
- Smart contract on Etherscan (verified)
- Test coverage (100%)
- DKG Knowledge Asset in explorer

[4:45-5:00] Closing
"This is production-ready today. We've solved the bot problem.
Thank you."
```

**Recording Tools:**
- Loom (free, easy)
- OBS Studio (professional)
- QuickTime (Mac screen recording)

**Post-Production:**
- Add title card
- Add captions (important!)
- Background music (subtle)
- Upload to YouTube (unlisted)

**Success Criteria:**
- ✅ Under 5 minutes
- ✅ No technical glitches shown
- ✅ Clear audio
- ✅ Professional presentation

---

#### Hour 17-20: Documentation Polish

**Goal:** Make judges' jobs easy

**Documents to Create/Update:**

1. **README.md** (Main entry point)
   ```markdown
   # DKG Social Graph Reputation System

   ## The Problem
   [30 words on bot accounts]

   ## Our Solution
   [50 words on hybrid approach]

   ## Key Features
   - ✅ Tokenomics for Sybil resistance
   - ✅ PageRank graph analysis
   - ✅ x402 micropayments
   - ✅ DKG Knowledge Assets

   ## Quick Start
   [5 commands to run locally]

   ## Demo
   🎥 [Watch 5-min video](link)
   🌐 [Try live demo](link)
   📊 [View smart contract](etherscan link)

   ## Architecture
   [Link to ARCHITECTURE.md]
   ```

2. **DEMO_SCRIPT.md** (For judges to follow along)
   ```markdown
   # Demo Script - 10 Minutes

   ## Setup (2 min)
   1. Start backend: `cd backend/api && npm run dev`
   2. Start frontend: `cd frontend && npm run dev`
   3. Open http://localhost:3002
   4. Connect MetaMask to Sepolia

   ## Walkthrough (8 min)

   ### Scene 1: Staking (2 min)
   1. Go to /staking
   2. Stake 1000 TRAC
   3. Show tier badge: Gold
   4. Explain: "This proves economic commitment"

   [etc - full script]
   ```

3. **ARCHITECTURE.md** (Technical deep-dive)
   - System diagram
   - Data flow
   - Smart contract architecture
   - API endpoints (all 60+)
   - Algorithm explanations

4. **API_DOCUMENTATION.md**
   ```markdown
   # API Reference

   Base URL: `http://localhost:3000/api/v1`

   ## Reputation Endpoints

   ### POST /reputation/calculate
   Calculate reputation score for address

   **Request:**
   ```json
   {
     "address": "0x..."
   }
   ```

   **Response:**
   ```json
   {
     "address": "0x...",
     "baseScore": 454,
     "effectiveScore": 681,
     "breakdown": {...}
   }
   ```

   [etc for all 60 endpoints]
   ```

**Success Criteria:**
- ✅ Clear, concise docs
- ✅ Copy-paste commands work
- ✅ Judges can run demo in < 5 min
- ✅ No technical knowledge assumed

---

#### Hour 21-24: Final Testing & Polish

**Goal:** Zero bugs in demo

**Testing Checklist:**

**Backend Tests:**
```bash
cd backend/api

# 1. Health check
curl http://localhost:3000/health
# Expected: {"status":"ok"}

# 2. Reputation endpoint
curl -X POST http://localhost:3000/api/v1/reputation/calculate \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
# Expected: {"baseScore": ..., "effectiveScore": ...}

# 3. Sybil detection
curl -X POST http://localhost:3000/api/v1/sybil/analyze \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
# Expected: {"riskScore": ..., "factors": [...]}

# 4. x402 challenge
curl -X POST http://localhost:3000/api/v1/x402/challenge \
  -H "Content-Type: application/json" \
  -d '{"resource":"reputation:detailed","requester":"0x..."}'
# Expected: HTTP 402 with payment challenge

# 5. DKG integration
curl -X POST http://localhost:3000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
# Expected: {"ual": "did:dkg:..."}

# 6. Run full test suite
npm run test:integration
# Expected: 13/13 PASSED
```

**Frontend Tests:**

1. **Dashboard Page**
   - [ ] Loads without errors
   - [ ] Wallet connects
   - [ ] Metrics display
   - [ ] Activity feed shows events

2. **Reputation Page**
   - [ ] Can search address
   - [ ] Score displays correctly
   - [ ] Breakdown chart renders
   - [ ] DKG link appears
   - [ ] Different addresses → different scores

3. **Sybil Detection Page**
   - [ ] Risk analysis works
   - [ ] 7 factors display
   - [ ] Chart renders
   - [ ] Recommendations show

4. **Staking Page**
   - [ ] Shows current stake
   - [ ] Can initiate stake
   - [ ] MetaMask prompts
   - [ ] Tier updates after stake
   - [ ] Error messages are clear

5. **x402 Payment Page**
   - [ ] Resources list displays
   - [ ] Prices show correctly
   - [ ] Payment flow works
   - [ ] Data unlocks after payment
   - [ ] Transaction recorded

6. **Slashing Page**
   - [ ] Proposals list
   - [ ] Can vote
   - [ ] Execution works

7. **ZK Proofs Page**
   - [ ] All 4 proof types work
   - [ ] Proofs display
   - [ ] Verification works

**Cross-Browser Testing:**
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Brave

**Mobile Testing:**
- [ ] Responsive on iPhone
- [ ] Responsive on Android
- [ ] WalletConnect works

**Performance:**
- [ ] Page load < 2s
- [ ] API response < 1s
- [ ] No console errors
- [ ] No broken images/links

---

### Phase 4: Submission (Hours 25-48)

#### Hour 25-30: Create Submission Package

**Goal:** Professional, complete submission

**Directory Structure:**
```
hackathon-submission/
├── README.md
├── HACKATHON_DEMO_SCRIPT.md
├── ARCHITECTURE.md
├── API_DOCUMENTATION.md
├── DEPLOYMENT_GUIDE.md
├── VIDEO_DEMO_LINK.txt
├── LIVE_DEMO_URL.txt (if deployed)
├── screenshots/
│   ├── 01-dashboard.png
│   ├── 02-reputation.png
│   ├── 03-sybil-detection.png
│   ├── 04-staking.png
│   ├── 05-x402-payment.png
│   ├── 06-dkg-asset.png
│   ├── 07-pagerank.png
│   └── 08-architecture-diagram.png
├── contracts/
│   ├── ReputationStaking.sol
│   ├── deployment-tx.txt
│   └── etherscan-verification.txt
├── test-results/
│   ├── test-coverage.txt
│   └── integration-tests.txt
└── LICENSE
```

**Take Screenshots:**
Use a consistent browser size (1920x1080)
Capture the best moments:
- Dashboard with healthy metrics
- Reputation breakdown showing hybrid scoring
- Sybil detection with high-risk account
- Staking interface with Gold tier
- x402 payment success screen
- DKG Knowledge Asset in explorer
- PageRank leaderboard

**Create Architecture Diagram:**
Use draw.io or excalidraw:

```
┌─────────────┐
│   Frontend  │
│  (React +   │
│  TailwindCSS│
└──────┬──────┘
       │
       ▼
┌─────────────┐      ┌──────────────┐
│  Backend API│◄────►│  DKG Node    │
│  (Express + │      │  (Knowledge  │
│   TypeScript│      │   Assets)    │
└──────┬──────┘      └──────────────┘
       │
       ├──────────────┬─────────────┬──────────────┐
       ▼              ▼             ▼              ▼
┌────────────┐ ┌───────────┐ ┌──────────┐ ┌────────────┐
│ Smart      │ │ PageRank  │ │ Guardian │ │ Neo4j      │
│ Contracts  │ │ Engine    │ │ MCP      │ │ Graph DB   │
│ (Sepolia)  │ │ (Python)  │ │ (Social) │ │ (Optional) │
└────────────┘ └───────────┘ └──────────┘ └────────────┘
```

---

#### Hour 31-36: Optional Deployment

**Goal:** Live demo URL (bonus points)

**Deployment Options:**

**Option A: Vercel (Free, Easy)**
```bash
# Frontend only
cd frontend
npm install -g vercel
vercel --prod

# Set environment variables in Vercel dashboard
# API_URL=your-backend-url
```

**Option B: Railway (Full-stack)**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy backend
cd backend/api
railway login
railway init
railway up

# Deploy frontend
cd ../../frontend
railway init
railway up
```

**Option C: AWS (Professional)**
```bash
# Backend: Elastic Beanstalk
cd backend/api
eb init
eb create dkg-reputation-api

# Frontend: S3 + CloudFront
cd ../../frontend
npm run build
aws s3 sync dist/ s3://dkg-reputation-frontend
aws cloudfront create-invalidation --distribution-id XXX --paths "/*"
```

**If deploying:**
- [ ] Backend accessible
- [ ] Frontend loads
- [ ] Wallet connection works
- [ ] API calls succeed
- [ ] Smart contract calls work
- [ ] SSL certificate valid
- [ ] Custom domain (bonus)

**If NOT deploying:**
- Document why (time constraints, etc.)
- Provide local setup instructions
- Ensure local demo is flawless

---

#### Hour 37-42: Practice Demo Presentation

**Goal:** Flawless 10-minute demo

**Practice Flow:**

1. **Setup (2 min)**
   - Start backend
   - Start frontend
   - Open browser
   - Connect wallet

2. **Narration (8 min)**
   ```
   "Let me show you how we solve the bot account problem..."

   [Dashboard] "Our system has 4 staking tiers, 1.2M TRAC locked..."

   [Staking] "I'm going to stake 1000 TRAC to become Gold tier...
   [Execute transaction] ...now watch my reputation boost activate."

   [Reputation] "Let's look up this address. You can see:
   - Base score from on-chain activity: 454
   - PageRank from social graph: 723
   - Staking multiplier: 1.5x for Gold tier
   - Sybil penalty: -5% for slight risk
   - Final score: 681"

   [Sybil Detection] "Now let's analyze a suspicious account...
   [Enter address] ...and here we see:
   - 87% Sybil risk
   - New account (7 days)
   - Only connects to other new accounts
   - Tight cluster with no external links
   - Clear bot network pattern
   Our system flagged this automatically."

   [DKG] "Every reputation score is stored on OriginTrail DKG.
   [Show UAL] This is the Knowledge Asset ID.
   [Click explorer link] And here's the provenance on-chain.
   Anyone can verify this data is authentic and hasn't been tampered with."

   [x402 Payment] "For premium features, we use the x402 protocol.
   [Click 'Purchase'] Watch how this works:
   [HTTP 402 response shown] Server says: 'Payment required'
   [MetaMask prompts] I pay 0.01 ETH
   [Data unlocks] And now I have access to detailed analysis.

   This is the future - AI agents paying each other for trusted data
   with zero platform fees, zero intermediaries."

   [Closing] "To recap: we've combined tokenomics, graph theory,
   and decentralized storage to create unhackable reputation.
   Bots can't afford to operate at scale, communities self-govern
   through slashing, and all data is verifiable on DKG.

   This is production-ready. We could launch tomorrow.
   Questions?"
   ```

**Practice with Timer:**
- Run through 3-5 times
- Get under 10 minutes
- Eliminate verbal tics ("um", "uh")
- Speak confidently, not rushed

**Backup Plans:**
- Screenshots if demo breaks
- Recorded video as fallback
- Printed slides (if in-person)

---

#### Hour 43-46: Final Review & Submission

**Goal:** Submit with confidence

**Final Checklist:**

**Code:**
- [ ] All code committed to GitHub
- [ ] Repository is public
- [ ] README is clear
- [ ] LICENSE file included (MIT recommended)
- [ ] .env.example provided (no secrets)
- [ ] package.json has correct scripts

**Documentation:**
- [ ] README explains problem + solution
- [ ] Architecture documented
- [ ] API documented
- [ ] Demo script provided
- [ ] Deployment guide included

**Demo Materials:**
- [ ] Video uploaded to YouTube
- [ ] Video is unlisted (not private)
- [ ] Video link in README
- [ ] Screenshots in repo
- [ ] Architecture diagram included

**Smart Contracts:**
- [ ] Deployed to Sepolia
- [ ] Verified on Etherscan
- [ ] Address in README
- [ ] Deployment transaction hash documented

**DKG Integration:**
- [ ] Knowledge Assets created
- [ ] UALs documented
- [ ] SPARQL queries shown
- [ ] DKG node config provided

**Testing:**
- [ ] Integration tests pass (13/13)
- [ ] Manual testing complete
- [ ] No console errors
- [ ] No broken links

**Submission Form:**
- [ ] Team name
- [ ] Project name
- [ ] GitHub repository URL
- [ ] Demo video URL
- [ ] Live demo URL (if available)
- [ ] Smart contract address
- [ ] Short description (100 words)
- [ ] Long description (500 words)
- [ ] Tech stack listed
- [ ] Team member info

**Pre-Submit Actions:**
1. Clear browser cache
2. Test GitHub link (incognito mode)
3. Test video link
4. Spell-check all documents
5. Final commit: "Hackathon submission - final version"
6. Take a deep breath

**SUBMIT!** 🚀

---

#### Hour 47-48: Buffer & Rest

**Use for:**
- Fixing any last-minute issues
- Responding to judge questions
- Improving documentation based on feedback
- Getting adequate sleep!

---

## Success Metrics

**Minimum Viable Submission:**
- ✅ DKG integration working
- ✅ Demo video uploaded
- ✅ Documentation complete
- ✅ Code in GitHub
- ✅ Smart contracts deployed

**Competitive Submission:**
- ✅ All above +
- ✅ Live deployment
- ✅ Professional video
- ✅ Comprehensive docs
- ✅ Clear differentiation

**Winning Submission:**
- ✅ All above +
- ✅ Flawless demo
- ✅ Novel innovation (token-weighted PageRank)
- ✅ Production quality
- ✅ Judges say "Wow!"

---

## Emergency Contacts

**If Stuck:**
- OriginTrail Discord: [link]
- Hackathon Slack: [link]
- DKG Documentation: https://docs.origintrail.io
- Guardian Agent docs: [from organizers]

**Mentor Office Hours:**
- Check hackathon schedule
- Prepare specific questions
- Show what you've already tried

---

## Motivational Checkpoints

**After Hour 6:**
"DKG integrated! The hard requirement is DONE. Everything else is polish."

**After Hour 12:**
"Demo is solid. We have something judges can understand and be impressed by."

**After Hour 24:**
"Documentation complete. Video recorded. We're READY."

**After Hour 48:**
"SUBMITTED! We gave it everything. Now we wait for results. 🏆"

---

## Final Thoughts

**Remember:**
- Perfection is the enemy of done
- A good submission today beats a perfect submission never
- Judges care about: Does it work? Is it innovative? Can I understand it?
- We have 90% of a winning solution already
- These 48 hours are about showcasing what we built

**You've got this!** 💪

Now let's execute. Start with Hour 1-2: DKG Node Setup.

**GO!** 🚀

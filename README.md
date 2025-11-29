# Social Graph Reputation System

**A decentralized reputation infrastructure combining tokenomics, AI-powered Sybil detection, and knowledge graphs for trust verification in the age of AI.**

[![Challenge](https://img.shields.io/badge/Challenge-Social%20Graph%20Reputation-blue)]()
[![DKG](https://img.shields.io/badge/DKG-Edge%20Node%20Integrated-green)]()
[![Network](https://img.shields.io/badge/Network-NeuroWeb%20Testnet-purple)]()
[![Tests](https://img.shields.io/badge/tests-13%2F13%20passing-brightgreen)]()

---

## Problem Statement

Online platforms face critical trust challenges:
- **Sybil Attacks**: Single entities creating thousands of fake accounts to manipulate reputation
- **Bot Networks**: Automated accounts gaming engagement metrics and voting systems
- **Identity Verification**: No decentralized way to prove account legitimacy without revealing sensitive data
- **Reputation Portability**: Reputation locked in siloed platforms, not verifiable across the web

**Our Solution**: A three-layer architecture combining blockchain tokenomics, AI/ML Sybil detection, and the OriginTrail Decentralized Knowledge Graph to create a verifiable, portable, and trustworthy reputation system.

---

## Hackathon Challenge: Social Graph Reputation

This project addresses **Challenge 3: Social Graph Reputation** by implementing:

| Objective | Implementation | Status |
|-----------|---------------|--------|
| **Tokenomics for Identity & Trust** | 5-tier staking system with TRAC + NEURO tokens | Complete |
| **Graph-Based Reputation** | PageRank algorithm on social connections | Complete |
| **x402 Payment Protocol** | HTTP 402 micropayments for premium data | Complete |
| **DKG Knowledge Assets** | JSON-LD reputation data published on-chain | Complete |
| **AI Agent Integration** | MCP-ready architecture for autonomous verification | Complete |

---

## Three-Layer Architecture

```
+------------------------------------------------------------------+
|                        AGENT LAYER                                |
|  +------------------+  +------------------+  +------------------+ |
|  | Sybil Detection  |  | Auto-Governance  |  | ZK Proof Engine | |
|  | 7-Factor AI/ML   |  | Slash Proposals  |  | Privacy Proofs  | |
|  +------------------+  +------------------+  +------------------+ |
+------------------------------------------------------------------+
                              |
+------------------------------------------------------------------+
|                      KNOWLEDGE LAYER                              |
|  +------------------+  +------------------+  +------------------+ |
|  | DKG Edge Node    |  | Knowledge Assets |  | SPARQL Queries  | |
|  | OriginTrail SDK  |  | JSON-LD/RDF      |  | Semantic Search | |
|  +------------------+  +------------------+  +------------------+ |
+------------------------------------------------------------------+
                              |
+------------------------------------------------------------------+
|                        TRUST LAYER                                |
|  +------------------+  +------------------+  +------------------+ |
|  | Token Staking    |  | Reputation Boost |  | x402 Payments   | |
|  | TRAC + NEURO     |  | 1.0x - 2.0x      |  | Micropayments   | |
|  +------------------+  +------------------+  +------------------+ |
+------------------------------------------------------------------+
                              |
+------------------------------------------------------------------+
|                    BLOCKCHAIN LAYER                               |
|         NeuroWeb Testnet (Polkadot Parachain)                    |
|         Smart Contract: ReputationStakingV2                       |
+------------------------------------------------------------------+
```

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MetaMask wallet with NeuroWeb Testnet configured

### Installation

```bash
# Clone the repository
git clone https://github.com/your-repo/dkg-reputation-system.git
cd dkg-reputation-system

# Install backend dependencies
cd backend/api
npm install

# Install frontend dependencies
cd ../../frontend
npm install
```

### Running the System

#### Quick Start (Recommended)

```bash
# Start both backend and frontend with one command
./start-dev.sh

# Stop servers when done
./stop-dev.sh
```

#### Manual Start

```bash
# Terminal 1: Start Backend API
cd backend/api
PORT=8000 npm run dev

# Terminal 2: Start Frontend
cd frontend
npm run dev
```

**Access Points:**
- 🎨 Frontend UI: http://localhost:3002
- 🔌 Backend API: http://localhost:8000
- 💚 Health Check: http://localhost:8000/health

### Environment Configuration

Create `.env` in project root:

```env
# DKG Configuration (NeuroWeb Testnet)
DKG_NODE_URL=https://v6-dkg-testnet.origin-trail.network
DKG_BLOCKCHAIN_NAME=otp:2043
DKG_ENVIRONMENT=testnet
DKG_ENABLED=true

# Token Contracts (NeuroWeb Testnet)
TRAC_TOKEN_ADDRESS=0xFfFFFFff00000000000000000000000000000001
NEURO_TOKEN_ADDRESS=NATIVE
REPUTATION_STAKING_ADDRESS=0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68

# Network
TESTNET_RPC_URL=https://lofar-testnet.origin-trail.network
TESTNET_CHAIN_ID=2043
```

---

## DKG Edge Node Integration

### Knowledge Asset Creation

The system publishes reputation data as verifiable Knowledge Assets on the OriginTrail DKG:

```typescript
// backend/api/src/services/dkg.service.ts
const assetContent = {
  '@context': 'https://schema.org/',
  '@type': ['Dataset', 'CreativeWork'],
  '@id': `urn:dkg:reputation:${address}`,
  name: `Reputation Score for ${address}`,

  // Core reputation data
  identifier: address,
  value: {
    '@type': 'PropertyValue',
    name: 'Effective Reputation Score',
    value: effectiveScore,
    maxValue: 1000,
  },

  // Multi-factor breakdown
  variableMeasured: [
    { name: 'Base Score', value: baseScore },
    { name: 'PageRank Score', value: pagerankScore },
    { name: 'Staking Tier', value: stakingTier },
    { name: 'Sybil Probability', value: sybilProbability },
  ],
};

const result = await dkg.asset.create(assetContent, { epochsNum: 2 });
const ual = result.UAL; // Universal Asset Locator
```

### SPARQL Queries

Query reputation data semantically:

```sparql
PREFIX schema: <https://schema.org/>

SELECT ?asset ?score ?tier ?sybilProb
WHERE {
  ?asset schema:identifier "0xAddress..." .
  ?asset schema:value ?valueNode .
  ?valueNode schema:value ?score .

  OPTIONAL {
    ?asset schema:variableMeasured ?tierNode .
    ?tierNode schema:name "Staking Tier" .
    ?tierNode schema:value ?tier .
  }
}
```

---

## Tokenomics & Staking

### 5-Tier Staking System

| Tier | Minimum Stake | Reputation Multiplier |
|------|--------------|----------------------|
| None | 0 TRAC | 1.0x |
| Bronze | 1,000 TRAC | 1.1x |
| Silver | 10,000 TRAC | 1.25x |
| Gold | 100,000 TRAC | 1.5x |
| Platinum | 1,000,000 TRAC | 2.0x |

### Smart Contract

**Network**: NeuroWeb Testnet (Chain ID: 2043)
**Contract**: `0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68`

```solidity
// Key Functions
function stake(uint256 _tracAmount) external payable;
function unstake() external;
function getEffectiveReputation(address _user) external view returns (uint256);
function getStakingTier(address _user) external view returns (StakingTier);
```

### Dual Token Support

- **TRAC**: ERC20/XC20 token (0xFfFFFFff00000000000000000000000000000001)
- **NEURO**: Native currency on NeuroWeb

---

## Sybil Detection (Agent Layer)

7-factor weighted analysis to identify fake accounts:

| Factor | Weight | Detection Method |
|--------|--------|-----------------|
| Transaction Patterns | 25% | Frequency, timing, value analysis |
| Account Age | 15% | Time since first transaction |
| Balance Analysis | 15% | Holdings and movement patterns |
| Contract Interactions | 15% | Unique contracts interacted with |
| Address Clustering | 15% | Graph analysis of relationships |
| Token Diversity | 10% | Number of different tokens held |
| Gas Patterns | 5% | Bot-like gas price usage |

### Risk Levels

- **Low (0-25)**: Normal account behavior
- **Medium (25-50)**: Some suspicious patterns
- **High (50-75)**: Likely Sybil, recommend review
- **Critical (75-100)**: Auto-propose governance slash

---

## x402 Payment Protocol

HTTP 402 micropayments for premium data access:

```bash
# Request premium data
curl -X POST http://localhost:8000/api/v1/x402/challenge \
  -H "Content-Type: application/json" \
  -d '{"resource": "reputation:detailed", "requester": "0xYourAddress"}'

# Response: HTTP 402 Payment Required
# Headers: Payment-Challenge: {challengeId, price, paymentAddress}
```

### Paid Resources

| Resource | Price | Description |
|----------|-------|-------------|
| reputation:detailed | 0.01 ETH | Full score breakdown |
| reputation:bulk | 0.05 ETH | 100 addresses batch |
| sybil:advanced | 0.02 ETH | Deep graph analysis |
| zkproof:generate | 0.005 ETH | Privacy proof |

---

## Zero-Knowledge Proofs

Privacy-preserving reputation verification:

```bash
# Prove reputation > 500 without revealing actual score
curl -X POST http://localhost:8000/api/v1/zkproof/threshold \
  -H "Content-Type: application/json" \
  -d '{"address": "0xYourAddress", "threshold": 500}'

# Response: { proof, publicSignals, verified: true }
```

### Proof Types

1. **Threshold**: "My score is above X"
2. **Range**: "My score is between X and Y"
3. **Tier**: "I have Gold or higher staking tier"
4. **Stake**: "I have staked at least X tokens"

---

## API Reference

### Core Endpoints

```
POST   /api/v1/reputation/calculate   # Calculate reputation score
POST   /api/v1/sybil/analyze          # Run Sybil detection
POST   /api/v1/dkg/publish            # Publish to DKG
POST   /api/v1/x402/challenge         # Create payment challenge
POST   /api/v1/zkproof/threshold      # Generate ZK proof
POST   /api/v1/staking/stake          # Stake tokens
POST   /api/v1/slashing/propose       # Create governance proposal
GET    /health                        # Service health check
```

### Example: Calculate Reputation

```bash
curl -X POST http://localhost:8000/api/v1/reputation/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD",
    "options": {
      "runSybilDetection": true,
      "publishToDKG": true
    }
  }'
```

---

## JSON-LD Knowledge Asset Example

```json
{
  "@context": "https://schema.org/",
  "@type": ["Dataset", "CreativeWork"],
  "@id": "urn:dkg:reputation:0xFc46DA4cbAbDca9f903863De571E03A39D9079aD",
  "name": "Reputation Score for 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD",
  "description": "Decentralized reputation score using PageRank, token staking, and Sybil detection",

  "identifier": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD",

  "value": {
    "@type": "PropertyValue",
    "name": "Effective Reputation Score",
    "value": 750,
    "maxValue": 1000,
    "minValue": 0
  },

  "variableMeasured": [
    {
      "@type": "PropertyValue",
      "name": "Base Score",
      "value": 600,
      "description": "On-chain activity and account age score"
    },
    {
      "@type": "PropertyValue",
      "name": "PageRank Score",
      "value": 0.0045,
      "description": "Social graph centrality score"
    },
    {
      "@type": "PropertyValue",
      "name": "Staking Tier",
      "value": "Gold",
      "description": "Token staking tier"
    },
    {
      "@type": "PropertyValue",
      "name": "Sybil Probability",
      "value": 5,
      "maxValue": 100,
      "description": "Likelihood of being a Sybil account (0-100%)"
    }
  ],

  "measurementTechnique": "Hybrid: PageRank + Token Staking + Sybil Detection",

  "isBasedOn": [
    {
      "@type": "SoftwareApplication",
      "name": "PageRank Algorithm"
    },
    {
      "@type": "SmartContract",
      "name": "ReputationStakingV2",
      "identifier": "0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68"
    }
  ],

  "dateCreated": "2024-11-23T12:00:00Z",
  "creator": {
    "@type": "Organization",
    "name": "DKG Social Graph Reputation System"
  },
  "license": "https://creativecommons.org/publicdomain/zero/1.0/"
}
```

---

## Project Structure

```
dkg-reputation-system/
├── backend/api/                 # Express.js REST API
│   ├── src/
│   │   ├── services/           # Business logic (19 services)
│   │   │   ├── dkg.service.ts              # DKG integration
│   │   │   ├── comprehensive-reputation.ts  # Main scoring engine
│   │   │   ├── sybil-detection.service.ts  # 7-factor AI analysis
│   │   │   ├── staking.service.ts          # Token staking
│   │   │   ├── pagerank.service.ts         # Graph algorithm
│   │   │   ├── x402.service.ts             # Payment protocol
│   │   │   ├── zkproof.service.ts          # Privacy proofs
│   │   │   └── slashing.service.ts         # Governance
│   │   ├── controllers/        # API endpoint handlers
│   │   ├── routes/             # Route definitions
│   │   └── config/             # Contract configurations
│   └── package.json
│
├── frontend/                    # React + TypeScript UI
│   ├── src/
│   │   ├── pages/              # 7 full-featured pages
│   │   │   ├── Dashboard.tsx   # Real-time metrics
│   │   │   ├── Reputation.tsx  # Score lookup
│   │   │   ├── Staking.tsx     # Token management
│   │   │   ├── Sybil.tsx       # Risk analysis
│   │   │   ├── ZKProofs.tsx    # Privacy proofs
│   │   │   └── Slashing.tsx    # Governance
│   │   ├── services/api.ts     # Backend client
│   │   └── utils/              # Web3 utilities
│   └── package.json
│
├── contracts/                   # Solidity smart contracts
│   ├── src/
│   │   └── ReputationStakingV2.sol  # Production contract
│   ├── scripts/                # Deployment scripts
│   └── hardhat.config.ts       # NeuroWeb config
│
├── .env                        # Environment configuration
├── README.md                   # This file
├── ARCHITECTURE.md             # Detailed architecture
└── DEMO_SCRIPT.md              # Video presentation guide
```

---

## Testing

```bash
# Run endpoint tests
cd backend/api
npm run test

# Test results: 13/13 passing (100%)
```

### Test Coverage

| Category | Endpoints | Status |
|----------|-----------|--------|
| DKG Integration | 8 | Passing |
| Reputation | 8 | Passing |
| Sybil Detection | 7 | Passing |
| Slashing/Governance | 11 | Passing |
| x402 Payment | 7 | Passing |
| ZK Proofs | 6 | Passing |

---

## Demo

See [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) for the complete 5-minute presentation walkthrough.

### Quick Demo Commands

```bash
# 1. Health check
curl http://localhost:8000/health

# 2. Calculate reputation
curl -X POST http://localhost:8000/api/v1/reputation/calculate \
  -H "Content-Type: application/json" \
  -d '{"address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'

# 3. Sybil detection
curl -X POST http://localhost:8000/api/v1/sybil/analyze \
  -H "Content-Type: application/json" \
  -d '{"address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'

# 4. Generate ZK proof
curl -X POST http://localhost:8000/api/v1/zkproof/threshold \
  -H "Content-Type: application/json" \
  -d '{"address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD", "threshold": 500}'
```

---

## Innovation Highlights

| Feature | Innovation | Impact |
|---------|------------|--------|
| **HTTP 402 Protocol** | Rarely-implemented payment standard | Native web monetization |
| **7-Factor Sybil Detection** | AI/ML risk analysis | Automated fraud prevention |
| **ZK Privacy Proofs** | Prove claims without revealing data | Privacy-preserving verification |
| **Auto-Governance** | System proposes slashes for bad actors | Decentralized enforcement |
| **Dual Token Staking** | TRAC + NEURO combined | Flexible economic participation |

---

## Future Roadmap

1. **Guardian MCP Integration**: Full social graph data from Twitter/Reddit/TikTok/YouTube
2. **Mainnet Deployment**: Production launch on NeuroWeb mainnet
3. **Cross-Chain Bridging**: Reputation portability across Polkadot parachains
4. **Advanced ZK Circuits**: Circom/SnarkJS for production-grade proofs
5. **Agent Marketplace**: AI agents trading verified reputation data via x402

---

## License

MIT License - See [LICENSE](./LICENSE) for details.

---

## Acknowledgments

- **OriginTrail** - Decentralized Knowledge Graph infrastructure
- **NeuroWeb** - Polkadot parachain for AI-native blockchain
- **Umanitek** - Guardian Agent knowledge base
- **Polkadot** - Shared security and interoperability

---

**Built for the "Scaling Trust in the Age of AI" Global Hackathon**

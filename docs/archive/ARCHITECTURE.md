# System Architecture

**Social Graph Reputation System - Technical Architecture Documentation**

---

## Overview

This document describes the three-layer architecture implementing decentralized reputation scoring for the OriginTrail DKG ecosystem. The system combines AI/ML agents, semantic knowledge graphs, and blockchain tokenomics to create a verifiable trust layer.

---

## Architecture Diagram

```
                                    +------------------+
                                    |   Frontend UI    |
                                    |   React + TS     |
                                    +--------+---------+
                                             |
                                             | HTTP/WebSocket
                                             v
+----------------------------------------------------------------------------------------+
|                                    AGENT LAYER                                          |
|                                                                                         |
|  +------------------+    +------------------+    +------------------+    +------------+ |
|  | Sybil Detection  |    | Auto-Governance  |    | ZK Proof Engine  |    | PageRank   | |
|  | Service          |    | Service          |    | Service          |    | Service    | |
|  |                  |    |                  |    |                  |    |            | |
|  | - 7-factor ML    |    | - Slash propose  |    | - Threshold      |    | - Graph    | |
|  | - Risk scoring   |    | - Vote counting  |    | - Range          |    |   analysis | |
|  | - Pattern detect |    | - Auto-execute   |    | - Tier           |    | - Centrality| |
|  | - Clustering     |    | - Evidence track |    | - Stake          |    |   scores   | |
|  +--------+---------+    +--------+---------+    +--------+---------+    +-----+------+ |
|           |                       |                       |                    |        |
+-----------|-----+-----------------+---------------+-------|--------------------+--------+
            |     |                                 |       |
            v     v                                 v       v
+----------------------------------------------------------------------------------------+
|                                   KNOWLEDGE LAYER                                       |
|                                                                                         |
|  +------------------+    +------------------+    +------------------+                   |
|  | DKG Service      |    | Guardian MCP     |    | Graph Ingestion  |                   |
|  | (dkg.js SDK)     |    | Service          |    | Service          |                   |
|  |                  |    |                  |    |                  |                   |
|  | - Create assets  |    | - Social data    |    | - Neo4j storage  |                   |
|  | - Query assets   |    | - Twitter/Reddit |    | - Node creation  |                   |
|  | - Update assets  |    | - TikTok/YouTube |    | - Edge creation  |                   |
|  | - SPARQL queries |    | - Content fetch  |    | - Graph queries  |                   |
|  +--------+---------+    +--------+---------+    +--------+---------+                   |
|           |                       |                       |                             |
|           v                       v                       v                             |
|  +------------------------------------------------------------------------+            |
|  |                    OriginTrail DKG (NeuroWeb Testnet)                   |            |
|  |                    Knowledge Assets (JSON-LD/RDF)                       |            |
|  |                    UAL: did:dkg:otp:2043/0x.../...                      |            |
|  +------------------------------------------------------------------------+            |
|                                                                                         |
+----------------------------------------------------------------------------------------+
            |
            v
+----------------------------------------------------------------------------------------+
|                                    TRUST LAYER                                          |
|                                                                                         |
|  +------------------+    +------------------+    +------------------+                   |
|  | Staking Service  |    | Web3 Service     |    | x402 Service     |                   |
|  |                  |    |                  |    |                  |                   |
|  | - TRAC staking   |    | - Contract calls |    | - HTTP 402       |                   |
|  | - NEURO staking  |    | - Balance checks |    | - Challenges     |                   |
|  | - Tier calc      |    | - Tx signing     |    | - Verification   |                   |
|  | - Multipliers    |    | - Provider mgmt  |    | - Revenue track  |                   |
|  +--------+---------+    +--------+---------+    +--------+---------+                   |
|           |                       |                       |                             |
|           v                       v                       v                             |
|  +------------------------------------------------------------------------+            |
|  |                    Smart Contract: ReputationStakingV2                  |            |
|  |                    Network: NeuroWeb Testnet (Chain ID: 2043)          |            |
|  |                    Address: 0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68 |            |
|  +------------------------------------------------------------------------+            |
|                                                                                         |
+----------------------------------------------------------------------------------------+
            |
            v
+----------------------------------------------------------------------------------------+
|                                  BLOCKCHAIN LAYER                                       |
|                                                                                         |
|  +------------------+    +------------------+    +------------------+                   |
|  | NeuroWeb         |    | TRAC Token       |    | NEURO Token      |                   |
|  | (Polkadot)       |    | (XC20)           |    | (Native)         |                   |
|  |                  |    |                  |    |                  |                   |
|  | - Shared security|    | - 0xFfFF...0001  |    | - Gas currency   |                   |
|  | - Interoperability|   | - ERC20 compat   |    | - Staking token  |                   |
|  +------------------+    +------------------+    +------------------+                   |
|                                                                                         |
+----------------------------------------------------------------------------------------+
```

---

## Layer Details

### 1. Agent Layer

The Agent Layer contains AI/ML components that analyze data and make autonomous decisions.

#### Sybil Detection Service
**File**: `backend/api/src/services/sybil-detection.service.ts`

7-factor weighted risk analysis:

```
Risk Score = Sum(Factor_i * Weight_i)

Factors:
1. Transaction Patterns (25%) - Frequency, timing, value distribution
2. Account Age (15%) - Days since first transaction
3. Balance Analysis (15%) - Holdings and movement patterns
4. Contract Interactions (15%) - Unique contracts interacted with
5. Address Clustering (15%) - Graph-based relationship analysis
6. Token Diversity (10%) - Number of different tokens held
7. Gas Patterns (5%) - Bot-like gas price usage
```

#### Auto-Governance Service
**File**: `backend/api/src/services/slashing.service.ts`

Automated governance workflow:
1. Sybil detection flags high-risk account (score > 75)
2. System auto-proposes slash with evidence
3. Token holders vote (stake-weighted)
4. If approved (>51% quorum), execute slash on-chain

#### ZK Proof Engine
**File**: `backend/api/src/services/zkproof.service.ts`

Privacy-preserving verification:
- **Threshold Proof**: Prove score > X without revealing actual score
- **Range Proof**: Prove score between X and Y
- **Tier Proof**: Prove staking tier achievement
- **Stake Proof**: Prove minimum stake amount

#### PageRank Service
**File**: `backend/api/src/services/pagerank.service.ts`

Graph-based reputation:
```
PR(A) = (1-d) + d * Sum(PR(T_i) / C(T_i))

Where:
- d = damping factor (0.85)
- T_i = pages linking to A
- C(T_i) = outbound links from T_i
```

---

### 2. Knowledge Layer

The Knowledge Layer manages semantic data storage and retrieval using the OriginTrail DKG.

#### DKG Service
**File**: `backend/api/src/services/dkg.service.ts`

Core operations:
- `createReputationAsset()` - Publish reputation as Knowledge Asset
- `getAsset(ual)` - Retrieve by Universal Asset Locator
- `updateAsset(ual, data)` - Update existing asset
- `query(sparql)` - Execute SPARQL queries

Knowledge Asset Structure:
```json
{
  "@context": "https://schema.org/",
  "@type": ["Dataset", "CreativeWork"],
  "@id": "urn:dkg:reputation:{address}",
  "identifier": "{ethereum_address}",
  "value": {
    "@type": "PropertyValue",
    "value": 750,
    "maxValue": 1000
  },
  "variableMeasured": [
    {"name": "Base Score", "value": 600},
    {"name": "PageRank Score", "value": 0.0045},
    {"name": "Staking Tier", "value": "Gold"},
    {"name": "Sybil Probability", "value": 5}
  ]
}
```

#### Guardian MCP Service
**File**: `backend/api/src/services/guardian-mcp.service.ts`

Social graph data integration:
- Twitter followers/following relationships
- Reddit post/comment interactions
- TikTok engagement metrics
- YouTube channel connections

#### Graph Ingestion Service
**File**: `backend/api/src/services/graph-ingestion.service.ts`

Neo4j graph database operations:
- Create social network nodes
- Create relationship edges
- Query graph patterns
- Calculate clustering coefficients

---

### 3. Trust Layer

The Trust Layer implements economic incentives and blockchain verification.

#### Staking Service
**File**: `backend/api/src/services/staking.service.ts`

5-tier staking system:

| Tier | Minimum | Multiplier |
|------|---------|------------|
| None | 0 | 1.0x |
| Bronze | 1,000 TRAC | 1.1x |
| Silver | 10,000 TRAC | 1.25x |
| Gold | 100,000 TRAC | 1.5x |
| Platinum | 1,000,000 TRAC | 2.0x |

#### Web3 Service
**File**: `backend/api/src/services/web3.service.ts`

Blockchain interactions:
- Read staking data from contract
- Check token balances (TRAC/NEURO)
- Get transaction counts
- Estimate gas costs

#### x402 Service
**File**: `backend/api/src/services/x402.service.ts`

HTTP 402 Payment Protocol:
```
Client                              Server
   |                                   |
   |-------- GET /premium-data ------->|
   |                                   |
   |<------ 402 Payment Required ------|
   |        Payment-Challenge: {...}   |
   |                                   |
   |-------- Pay on blockchain ------->|
   |                                   |
   |-------- GET /premium-data ------->|
   |        Payment-Proof: {txHash}    |
   |                                   |
   |<-------- 200 OK + Data -----------|
```

---

## Data Flow

### Reputation Calculation Flow

```
1. User requests reputation for address 0x...

2. AGENT LAYER:
   ├── Sybil Detection: Analyze 7 risk factors
   ├── PageRank: Calculate graph centrality
   └── ZK Engine: Prepare privacy proofs

3. KNOWLEDGE LAYER:
   ├── DKG Query: Fetch existing reputation asset
   ├── Guardian MCP: Get social graph data
   └── Graph Service: Query Neo4j relationships

4. TRUST LAYER:
   ├── Staking Service: Get stake amount and tier
   ├── Web3 Service: Verify on-chain data
   └── x402: Check payment status for premium data

5. COMPREHENSIVE SERVICE:
   ├── Combine all scores with weights:
   │   - PageRank: 30%
   │   - Staking: 30%
   │   - Social: 20%
   │   - On-chain: 20%
   ├── Apply Sybil penalty (up to -50%)
   └── Calculate final score (0-1000)

6. PUBLISH:
   └── Create/Update Knowledge Asset on DKG
       └── Return UAL to user
```

### Governance Flow

```
1. Sybil Detection flags account (risk > 75)

2. Auto-Governance proposes slash:
   ├── Target: 0xSuspiciousAddress
   ├── Amount: 50% of stake
   ├── Evidence: Sybil analysis report
   └── Voting period: 7 days

3. Token holders vote:
   ├── Vote weight = staked tokens
   ├── Quorum required: 51%
   └── Votes recorded on-chain

4. If approved:
   ├── Execute slash via smart contract
   ├── Update reputation on DKG
   └── Emit SlashExecuted event

5. If rejected:
   ├── Proposal marked as rejected
   └── Target account remains intact
```

---

## API Architecture

### RESTful Endpoints

```
/api/v1/
├── reputation/
│   ├── POST /calculate          # Calculate reputation
│   ├── GET  /score/:address     # Get cached score
│   ├── GET  /leaderboard        # Top reputations
│   └── GET  /history/:address   # Score history
│
├── sybil/
│   ├── POST /analyze            # Run Sybil detection
│   ├── GET  /risk/:address      # Get risk score
│   └── GET  /flagged            # List flagged accounts
│
├── dkg/
│   ├── POST /publish            # Create Knowledge Asset
│   ├── GET  /asset/:ual         # Get by UAL
│   ├── POST /update/:ual        # Update asset
│   └── POST /sparql             # SPARQL query
│
├── staking/
│   ├── GET  /user/:address      # Get user stake
│   ├── GET  /tiers              # Get tier definitions
│   └── GET  /stats              # Staking statistics
│
├── slashing/
│   ├── POST /propose            # Create proposal
│   ├── POST /vote               # Cast vote
│   ├── GET  /proposals          # List proposals
│   └── POST /execute/:id        # Execute approved
│
├── x402/
│   ├── POST /challenge          # Create payment challenge
│   ├── POST /verify             # Verify payment
│   └── GET  /resources          # List paid resources
│
├── zkproof/
│   ├── POST /threshold          # Threshold proof
│   ├── POST /range              # Range proof
│   ├── POST /tier               # Tier proof
│   └── POST /stake              # Stake proof
│
└── /health                      # Service health check
```

### WebSocket Events

```
Connection: ws://localhost:8000

Events:
├── reputation:updated    # New reputation calculated
├── stake:changed         # Staking amount changed
├── proposal:created      # New governance proposal
├── proposal:voted        # Vote cast on proposal
├── proposal:executed     # Slash executed
└── sybil:flagged        # Account flagged as suspicious
```

---

## Security Considerations

### Smart Contract Security
- **ReentrancyGuard**: Prevent reentrancy attacks on stake/unstake
- **Pausable**: Owner can pause contract in emergency
- **Access Control**: Only authorized oracle can update reputation
- **Time Locks**: 30-day lock period on stakes

### API Security
- **Rate Limiting**: 100 requests per 15 minutes
- **Input Validation**: All inputs validated and sanitized
- **CORS**: Configured for allowed origins
- **Helmet**: Security headers enabled

### Data Integrity
- **DKG Anchoring**: All reputation data anchored on blockchain
- **Cryptographic Proofs**: ZK proofs for privacy-preserving verification
- **Audit Trail**: All changes logged with timestamps

---

## Scalability

### Horizontal Scaling
- Stateless API design allows multiple instances
- Redis for distributed caching
- Neo4j cluster for graph data

### Performance Optimizations
- 5-minute cache TTL for reputation scores
- Batch processing for multiple addresses
- Pre-calculated PageRank scores

### Future Enhancements
- GraphQL API for flexible queries
- TheGraph subgraphs for event indexing
- IPFS for large data storage
- Multi-chain deployment

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js, TypeScript |
| Database | Neo4j (graph), Redis (cache), PostgreSQL (relational) |
| Blockchain | NeuroWeb (Polkadot), ethers.js v6 |
| DKG | OriginTrail dkg.js SDK |
| Smart Contracts | Solidity, Hardhat, OpenZeppelin |
| Real-time | Socket.IO |

---

## Deployment

### Production Checklist

- [ ] Configure production DKG node URL
- [ ] Set mainnet contract addresses
- [ ] Enable HTTPS/TLS
- [ ] Configure production Redis
- [ ] Set up monitoring (Grafana/Sentry)
- [ ] Configure backup strategy
- [ ] Load testing completed
- [ ] Security audit completed

### Environment Variables

```env
# Production
NODE_ENV=production
DKG_ENVIRONMENT=mainnet
DKG_NODE_URL=https://v6-dkg-mainnet.origin-trail.network
TESTNET_RPC_URL=https://mainnet.origin-trail.network
```

---

**Document Version**: 1.0
**Last Updated**: November 2024

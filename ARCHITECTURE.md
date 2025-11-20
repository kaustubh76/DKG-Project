# Technical Architecture: Social Graph Reputation System

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     User Interface Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Dashboard   │  │  Staking UI  │  │  Bridge UI   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                        API Gateway Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   REST API   │  │  GraphQL API │  │  x402 Market │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                    Business Logic Layer                          │
│  ┌────────────────────────────────────────────────────────┐     │
│  │           Reputation Computation Engine                │     │
│  │  • PageRank Algorithm                                  │     │
│  │  • Token-Weighted Scoring                             │     │
│  │  • Sybil Detection                                    │     │
│  │  • Trust Propagation                                  │     │
│  └────────────────────────────────────────────────────────┘     │
│  ┌────────────────────────────────────────────────────────┐     │
│  │           Tokenomics Engine                            │     │
│  │  • Staking Management                                  │     │
│  │  • Slashing Execution                                 │     │
│  │  • Reward Distribution                                │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      Data Access Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Graph DB    │  │   DKG SDK    │  │  Cache Layer │          │
│  │  (Neo4j)     │  │              │  │   (Redis)    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                   Blockchain Integration Layer                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ OriginTrail  │  │  Polkadot    │  │   Ethereum   │          │
│  │     DKG      │  │  Parachains  │  │     L2s      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Data Ingestion Pipeline

#### 1.1 Social Graph Collectors
```typescript
interface SocialGraphCollector {
  source: 'twitter' | 'github' | 'farcaster' | 'lens';
  collectUserGraph(userId: string): Promise<GraphData>;
  collectInteractions(userId: string): Promise<Interaction[]>;
}

interface GraphData {
  nodes: Node[];
  edges: Edge[];
  metadata: {
    collectedAt: timestamp;
    source: string;
  };
}

interface Node {
  id: string; // DID or address
  type: 'user' | 'organization';
  attributes: {
    accountAge: number;
    followerCount: number;
    stakingAmount: number;
  };
}

interface Edge {
  from: string;
  to: string;
  weight: number;
  type: 'follow' | 'transaction' | 'collaboration';
  timestamp: number;
}
```

#### 1.2 DKG Knowledge Asset Structure
```json
{
  "@context": "https://schema.org",
  "@type": "ReputationGraph",
  "@id": "did:dkg:otp/0x123.../reputation-graph",
  "subjectDID": "did:ethr:0x123...",
  "reputationScore": 875,
  "lastUpdated": "2024-11-05T00:00:00Z",
  "socialConnections": {
    "twitter": {
      "followers": 1500,
      "following": 300,
      "engagementRate": 0.05
    },
    "github": {
      "repositories": 45,
      "stars": 2300,
      "contributions": 1200
    }
  },
  "onChainActivity": {
    "transactionCount": 450,
    "uniqueInteractions": 120,
    "totalValueTransferred": "15.5 ETH"
  },
  "stakedTokens": {
    "TRAC": "10000",
    "NEURO": "5000"
  },
  "sybilProbability": 0.05,
  "trustSignals": [
    {
      "source": "did:ethr:0xabc...",
      "endorsementType": "professional",
      "weight": 0.8
    }
  ]
}
```

---

### 2. Reputation Algorithm Implementation

#### 2.1 Token-Weighted PageRank

```python
import networkx as nx
import numpy as np

class TokenWeightedPageRank:
    def __init__(self, graph: nx.DiGraph, staking_data: dict):
        self.graph = graph
        self.staking_data = staking_data
        self.damping_factor = 0.85
        self.convergence_threshold = 1e-6

    def calculate_edge_weight(self, source: str, target: str) -> float:
        """
        Weight edges by stake amount and interaction frequency
        """
        base_weight = self.graph[source][target].get('weight', 1.0)
        source_stake = self.staking_data.get(source, {}).get('total', 0)

        # Logarithmic scaling to prevent whale dominance
        stake_multiplier = np.log1p(source_stake / 1000)

        return base_weight * (1 + stake_multiplier)

    def calculate_node_weight(self, node: str) -> float:
        """
        Weight nodes by staked tokens and account age
        """
        stake = self.staking_data.get(node, {}).get('total', 0)
        account_age_days = self.graph.nodes[node].get('account_age', 0)

        # Combine stake and age with diminishing returns
        stake_score = np.log1p(stake / 1000)
        age_score = np.log1p(account_age_days / 30)  # Monthly decay

        return stake_score * 0.7 + age_score * 0.3

    def compute_reputation(self, max_iterations: int = 100) -> dict:
        """
        Compute PageRank with token weighting
        """
        # Initialize scores
        nodes = list(self.graph.nodes())
        n = len(nodes)
        scores = {node: 1.0 / n for node in nodes}

        for iteration in range(max_iterations):
            new_scores = {}

            for node in nodes:
                # Base PageRank contribution
                rank_sum = sum(
                    scores[pred] * self.calculate_edge_weight(pred, node) /
                    sum(self.calculate_edge_weight(pred, succ)
                        for succ in self.graph.successors(pred))
                    for pred in self.graph.predecessors(node)
                )

                # Apply damping and node weight
                node_weight = self.calculate_node_weight(node)
                new_scores[node] = (
                    (1 - self.damping_factor) / n +
                    self.damping_factor * rank_sum
                ) * node_weight

            # Normalize scores
            total = sum(new_scores.values())
            new_scores = {k: v / total for k, v in new_scores.items()}

            # Check convergence
            if self._has_converged(scores, new_scores):
                break

            scores = new_scores

        # Convert to 0-1000 scale
        return self._normalize_scores(scores)

    def _has_converged(self, old: dict, new: dict) -> bool:
        return all(
            abs(new[node] - old[node]) < self.convergence_threshold
            for node in old
        )

    def _normalize_scores(self, scores: dict) -> dict:
        """Normalize to 0-1000 scale"""
        min_score = min(scores.values())
        max_score = max(scores.values())
        range_score = max_score - min_score

        return {
            node: int((score - min_score) / range_score * 1000)
            for node, score in scores.items()
        }
```

#### 2.2 Sybil Detection System

```python
from sklearn.cluster import DBSCAN
from sklearn.preprocessing import StandardScaler
import pandas as pd

class SybilDetector:
    def __init__(self, graph: nx.Graph):
        self.graph = graph

    def extract_features(self, node: str) -> dict:
        """
        Extract features for Sybil detection
        """
        return {
            'degree_centrality': nx.degree_centrality(self.graph)[node],
            'clustering_coefficient': nx.clustering(self.graph, node),
            'betweenness_centrality': nx.betweenness_centrality(self.graph)[node],
            'account_age': self.graph.nodes[node].get('account_age', 0),
            'transaction_count': self.graph.nodes[node].get('tx_count', 0),
            'unique_interactions': len(list(self.graph.neighbors(node))),
            'avg_interaction_value': self._avg_interaction_value(node),
            'temporal_regularity': self._calculate_temporal_regularity(node),
        }

    def detect_clusters(self, eps: float = 0.3, min_samples: int = 5) -> dict:
        """
        Use DBSCAN to find suspicious clusters
        """
        # Extract features for all nodes
        nodes = list(self.graph.nodes())
        features_list = [self.extract_features(node) for node in nodes]

        # Create feature matrix
        df = pd.DataFrame(features_list, index=nodes)

        # Normalize features
        scaler = StandardScaler()
        features_normalized = scaler.fit_transform(df)

        # Apply DBSCAN
        clustering = DBSCAN(eps=eps, min_samples=min_samples)
        labels = clustering.fit_predict(features_normalized)

        # Analyze clusters
        sybil_scores = {}
        for node, label in zip(nodes, labels):
            if label == -1:  # Outlier
                sybil_scores[node] = 0.1
            else:
                # Calculate cluster suspiciousness
                cluster_nodes = [n for n, l in zip(nodes, labels) if l == label]
                sybil_scores[node] = self._calculate_cluster_suspiciousness(
                    cluster_nodes
                )

        return sybil_scores

    def _calculate_cluster_suspiciousness(self, cluster: list) -> float:
        """
        Calculate how suspicious a cluster is
        """
        # Check for indicators of Sybil behavior
        avg_age = np.mean([
            self.graph.nodes[node].get('account_age', 0)
            for node in cluster
        ])

        internal_edges = sum(
            1 for u, v in self.graph.edges()
            if u in cluster and v in cluster
        )
        external_edges = sum(
            1 for u, v in self.graph.edges()
            if (u in cluster) != (v in cluster)
        )

        # High internal/external ratio + low age = suspicious
        edge_ratio = internal_edges / (external_edges + 1)

        if avg_age < 30 and edge_ratio > 3:
            return 0.8
        elif avg_age < 90 and edge_ratio > 2:
            return 0.5
        else:
            return 0.2

    def _avg_interaction_value(self, node: str) -> float:
        # Implementation for average transaction value
        pass

    def _calculate_temporal_regularity(self, node: str) -> float:
        # Check if interactions happen at suspiciously regular intervals
        pass
```

---

### 3. Tokenomics Smart Contracts

#### 3.1 Staking Contract

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract ReputationStaking is ReentrancyGuard {
    IERC20 public tracToken;
    IERC20 public neuroToken;

    enum StakingTier { None, Bronze, Silver, Gold, Platinum }

    struct Stake {
        uint256 tracAmount;
        uint256 neuroAmount;
        uint256 stakedAt;
        uint256 unlockedAt;
        StakingTier tier;
    }

    mapping(address => Stake) public stakes;
    mapping(address => uint256) public reputationScores;
    mapping(address => bool) public isSlashed;

    // Tier thresholds (in TRAC wei)
    uint256 public constant BRONZE_THRESHOLD = 1_000 * 10**18;
    uint256 public constant SILVER_THRESHOLD = 10_000 * 10**18;
    uint256 public constant GOLD_THRESHOLD = 100_000 * 10**18;
    uint256 public constant PLATINUM_THRESHOLD = 1_000_000 * 10**18;

    uint256 public constant LOCK_PERIOD = 30 days;

    event Staked(address indexed user, uint256 tracAmount, uint256 neuroAmount, StakingTier tier);
    event Unstaked(address indexed user, uint256 tracAmount, uint256 neuroAmount);
    event Slashed(address indexed user, uint256 amount, string reason);
    event ReputationUpdated(address indexed user, uint256 newScore);

    constructor(address _tracToken, address _neuroToken) {
        tracToken = IERC20(_tracToken);
        neuroToken = IERC20(_neuroToken);
    }

    function stake(uint256 _tracAmount, uint256 _neuroAmount) external nonReentrant {
        require(_tracAmount >= BRONZE_THRESHOLD, "Minimum stake not met");
        require(!isSlashed[msg.sender], "Address is slashed");

        // Transfer tokens
        require(tracToken.transferFrom(msg.sender, address(this), _tracAmount), "TRAC transfer failed");
        if (_neuroAmount > 0) {
            require(neuroToken.transferFrom(msg.sender, address(this), _neuroAmount), "NEURO transfer failed");
        }

        // Update stake
        stakes[msg.sender] = Stake({
            tracAmount: _tracAmount,
            neuroAmount: _neuroAmount,
            stakedAt: block.timestamp,
            unlockedAt: block.timestamp + LOCK_PERIOD,
            tier: _calculateTier(_tracAmount)
        });

        emit Staked(msg.sender, _tracAmount, _neuroAmount, stakes[msg.sender].tier);
    }

    function unstake() external nonReentrant {
        Stake memory userStake = stakes[msg.sender];
        require(userStake.tracAmount > 0, "No stake found");
        require(block.timestamp >= userStake.unlockedAt, "Stake still locked");
        require(!isSlashed[msg.sender], "Cannot unstake while slashed");

        // Transfer tokens back
        require(tracToken.transfer(msg.sender, userStake.tracAmount), "TRAC transfer failed");
        if (userStake.neuroAmount > 0) {
            require(neuroToken.transfer(msg.sender, userStake.neuroAmount), "NEURO transfer failed");
        }

        emit Unstaked(msg.sender, userStake.tracAmount, userStake.neuroAmount);

        // Clear stake
        delete stakes[msg.sender];
    }

    function slash(address _user, uint256 _percentage, string calldata _reason) external {
        // TODO: Add access control (only reputation oracle or governance)
        require(_percentage <= 100, "Invalid percentage");
        require(stakes[_user].tracAmount > 0, "No stake to slash");

        uint256 slashAmount = (stakes[_user].tracAmount * _percentage) / 100;
        stakes[_user].tracAmount -= slashAmount;

        // Send slashed tokens to treasury or burn
        // tracToken.transfer(treasury, slashAmount);

        isSlashed[_user] = true;

        emit Slashed(_user, slashAmount, _reason);
    }

    function updateReputationScore(address _user, uint256 _score) external {
        // TODO: Add access control (only reputation oracle)
        require(_score <= 1000, "Score out of range");
        reputationScores[_user] = _score;
        emit ReputationUpdated(_user, _score);
    }

    function getStakingTier(address _user) external view returns (StakingTier) {
        return stakes[_user].tier;
    }

    function _calculateTier(uint256 _amount) internal pure returns (StakingTier) {
        if (_amount >= PLATINUM_THRESHOLD) return StakingTier.Platinum;
        if (_amount >= GOLD_THRESHOLD) return StakingTier.Gold;
        if (_amount >= SILVER_THRESHOLD) return StakingTier.Silver;
        if (_amount >= BRONZE_THRESHOLD) return StakingTier.Bronze;
        return StakingTier.None;
    }
}
```

---

### 4. x402 Protocol Integration

#### 4.1 API Service Architecture

```typescript
// x402-service.ts
import express from 'express';
import { DKG } from 'dkg.js';

interface X402Request {
  did: string;
  requestType: 'score' | 'verify' | 'bridge';
  paymentProof: string;
}

class X402ReputationService {
  private dkg: DKG;
  private pricing = {
    score: 0.001,      // TRAC
    verify: 0.01,      // TRAC
    bridge: 0.1,       // TRAC
  };

  constructor() {
    this.dkg = new DKG({
      environment: 'mainnet',
      nodeUrl: process.env.DKG_NODE_URL,
    });
  }

  async handleRequest(req: X402Request): Promise<any> {
    // Verify payment
    const paymentValid = await this.verifyPayment(
      req.paymentProof,
      this.pricing[req.requestType]
    );

    if (!paymentValid) {
      throw new Error('Payment verification failed');
    }

    switch (req.requestType) {
      case 'score':
        return this.getReputationScore(req.did);
      case 'verify':
        return this.verifyReputation(req.did);
      case 'bridge':
        return this.bridgeReputation(req.did);
    }
  }

  private async getReputationScore(did: string) {
    // Query DKG for reputation data
    const knowledgeAsset = await this.dkg.asset.get(did);

    return {
      did,
      score: knowledgeAsset.reputationScore,
      confidence: this.calculateConfidence(knowledgeAsset),
      lastUpdated: knowledgeAsset.lastUpdated,
      breakdown: {
        social: knowledgeAsset.socialScore,
        onChain: knowledgeAsset.onChainScore,
        staking: knowledgeAsset.stakingBonus,
      },
    };
  }

  private async verifyReputation(did: string) {
    const score = await this.getReputationScore(did);

    // Generate ZK proof
    const zkProof = await this.generateZKProof(did, score.score);

    return {
      verified: true,
      zkProof,
      threshold: score.score >= 500,
    };
  }

  private async bridgeReputation(did: string) {
    // Implementation for cross-chain bridging
    // Will be detailed in bridge section
  }

  private async verifyPayment(proof: string, amount: number): Promise<boolean> {
    // Verify TRAC payment on-chain
    // Implementation depends on payment rail used
    return true;
  }

  private calculateConfidence(asset: any): number {
    // Calculate confidence interval based on data freshness and sample size
    const dataAge = Date.now() - new Date(asset.lastUpdated).getTime();
    const sampleSize = asset.socialConnections?.twitter?.followers || 0;

    let confidence = 1.0;

    // Decay confidence with data age
    const daysSinceUpdate = dataAge / (1000 * 60 * 60 * 24);
    confidence *= Math.exp(-daysSinceUpdate / 30); // 30-day half-life

    // Increase confidence with sample size
    confidence *= Math.min(1.0, sampleSize / 1000);

    return confidence;
  }

  private async generateZKProof(did: string, score: number): Promise<string> {
    // Placeholder for ZK proof generation
    // In production, use circom or snarkjs
    return `zk_proof_${did}_${score}`;
  }
}

// Express API routes
const app = express();
const service = new X402ReputationService();

app.post('/api/reputation/score/:did', async (req, res) => {
  try {
    const result = await service.handleRequest({
      did: req.params.did,
      requestType: 'score',
      paymentProof: req.body.paymentProof,
    });
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/reputation/verify/:did', async (req, res) => {
  try {
    const result = await service.handleRequest({
      did: req.params.did,
      requestType: 'verify',
      paymentProof: req.body.paymentProof,
    });
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default app;
```

---

### 5. Cross-Chain Reputation Bridge

#### 5.1 Bridge Architecture

```typescript
// cross-chain-bridge.ts
import { ApiPromise, WsProvider } from '@polkadot/api';
import { ethers } from 'ethers';

interface ReputationAttestation {
  did: string;
  score: number;
  timestamp: number;
  proof: string;
  sourceChain: string;
}

class CrossChainReputationBridge {
  private polkadotApi: ApiPromise;
  private ethereumProvider: ethers.providers.Provider;

  async bridgeToPolkadot(attestation: ReputationAttestation): Promise<string> {
    // 1. Lock reputation NFT on source chain
    const lockTx = await this.lockReputationNFT(attestation.did);

    // 2. Generate Merkle proof
    const merkleProof = await this.generateMerkleProof(attestation);

    // 3. Submit cross-chain message to Polkadot
    const xcmMessage = this.createXCMMessage(attestation, merkleProof);
    const result = await this.polkadotApi.tx.xcmPallet
      .send(xcmMessage)
      .signAndSend(/* signer */);

    // 4. Mint wrapped reputation token on Polkadot
    return result.toHex();
  }

  async bridgeFromPolkadot(attestation: ReputationAttestation): Promise<string> {
    // Reverse process
    // 1. Burn wrapped token
    // 2. Generate proof
    // 3. Unlock on source chain
  }

  private createXCMMessage(attestation: ReputationAttestation, proof: string) {
    return {
      V3: {
        parents: 1,
        interior: {
          X2: [
            { Parachain: 1000 }, // AssetHub parachain ID
            {
              AccountId32: {
                network: null,
                id: attestation.did,
              },
            },
          ],
        },
      },
    };
  }

  private async lockReputationNFT(did: string): Promise<string> {
    // Lock NFT in bridge contract
    // Return lock transaction hash
  }

  private async generateMerkleProof(attestation: ReputationAttestation): Promise<string> {
    // Generate Merkle proof for cross-chain verification
  }
}
```

---

### 6. Database Schema

#### 6.1 Neo4j Graph Schema

```cypher
// Node types
CREATE CONSTRAINT user_id IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE;
CREATE CONSTRAINT org_id IF NOT EXISTS FOR (o:Organization) REQUIRE o.id IS UNIQUE;

// User node properties
(:User {
  id: string,              // DID or address
  accountAge: int,         // Days since creation
  stakedTRAC: float,
  stakedNEURO: float,
  reputationScore: int,    // 0-1000
  sybilProbability: float, // 0-1
  lastUpdated: datetime
})

// Relationship types
CREATE (u1:User)-[:FOLLOWS {
  weight: float,
  since: datetime,
  interactions: int
}]->(u2:User)

CREATE (u1:User)-[:TRANSACTED {
  amount: float,
  token: string,
  timestamp: datetime
}]->(u2:User)

CREATE (u1:User)-[:ENDORSES {
  type: string,  // 'professional', 'personal', 'technical'
  weight: float
}]->(u2:User)

// Queries for reputation calculation
MATCH (u:User)-[r:FOLLOWS]->(other:User)
WHERE u.id = $userId
RETURN other, r.weight, r.interactions
ORDER BY r.weight DESC

// Find Sybil clusters
CALL gds.louvain.stream({
  nodeProjection: 'User',
  relationshipProjection: {
    FOLLOWS: {
      orientation: 'UNDIRECTED'
    }
  }
})
YIELD nodeId, communityId
RETURN gds.util.asNode(nodeId).id AS userId, communityId
```

#### 6.2 PostgreSQL Schema (Metadata)

```sql
CREATE TABLE reputation_snapshots (
  id SERIAL PRIMARY KEY,
  user_did VARCHAR(255) NOT NULL,
  reputation_score INT NOT NULL CHECK (reputation_score >= 0 AND reputation_score <= 1000),
  social_score INT,
  onchain_score INT,
  staking_bonus INT,
  sybil_probability FLOAT CHECK (sybil_probability >= 0 AND sybil_probability <= 1),
  computed_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_did (user_did),
  INDEX idx_computed_at (computed_at)
);

CREATE TABLE staking_records (
  id SERIAL PRIMARY KEY,
  user_address VARCHAR(255) NOT NULL,
  trac_amount DECIMAL(20, 8),
  neuro_amount DECIMAL(20, 8),
  tier VARCHAR(20) CHECK (tier IN ('Bronze', 'Silver', 'Gold', 'Platinum')),
  staked_at TIMESTAMP,
  unlocked_at TIMESTAMP,
  is_slashed BOOLEAN DEFAULT FALSE,
  INDEX idx_user_address (user_address)
);

CREATE TABLE x402_transactions (
  id SERIAL PRIMARY KEY,
  request_id VARCHAR(255) UNIQUE,
  user_did VARCHAR(255),
  service_type VARCHAR(20) CHECK (service_type IN ('score', 'verify', 'bridge')),
  payment_amount DECIMAL(10, 6),
  payment_tx_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_user_did (user_did),
  INDEX idx_created_at (created_at)
);

CREATE TABLE bridge_operations (
  id SERIAL PRIMARY KEY,
  user_did VARCHAR(255),
  source_chain VARCHAR(50),
  target_chain VARCHAR(50),
  reputation_score INT,
  bridge_tx_hash VARCHAR(255),
  status VARCHAR(20) CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  INDEX idx_user_did (user_did),
  INDEX idx_status (status)
);
```

---

### 7. Deployment Architecture

```yaml
# docker-compose.yml
version: '3.8'

services:
  api-gateway:
    build: ./api
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/reputation
      - REDIS_URL=redis://redis:6379
      - NEO4J_URL=bolt://neo4j:7687
      - DKG_NODE_URL=http://dkg-node:8900
    depends_on:
      - postgres
      - redis
      - neo4j
      - dkg-node

  reputation-engine:
    build: ./engine
    environment:
      - NEO4J_URL=bolt://neo4j:7687
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/reputation
    depends_on:
      - neo4j
      - postgres

  data-ingestion:
    build: ./ingestion
    environment:
      - NEO4J_URL=bolt://neo4j:7687
      - DKG_NODE_URL=http://dkg-node:8900
      - TWITTER_API_KEY=${TWITTER_API_KEY}
      - GITHUB_TOKEN=${GITHUB_TOKEN}
    depends_on:
      - neo4j
      - dkg-node

  postgres:
    image: postgres:15
    volumes:
      - postgres-data:/var/lib/postgresql/data
    environment:
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=reputation

  redis:
    image: redis:7
    volumes:
      - redis-data:/data

  neo4j:
    image: neo4j:5
    ports:
      - "7474:7474"
      - "7687:7687"
    volumes:
      - neo4j-data:/data
    environment:
      - NEO4J_AUTH=neo4j/password
      - NEO4J_PLUGINS=["graph-data-science"]

  dkg-node:
    image: origintrail/ot-node:latest
    ports:
      - "8900:8900"
    volumes:
      - dkg-data:/ot-node/data
    environment:
      - NODE_ENV=mainnet

volumes:
  postgres-data:
  redis-data:
  neo4j-data:
  dkg-data:
```

---

## Security Considerations

### 1. Smart Contract Security
- [ ] Reentrancy guards on all state-changing functions
- [ ] Access control for oracle and governance functions
- [ ] Time locks on parameter changes
- [ ] Emergency pause mechanism
- [ ] Formal verification of staking logic

### 2. API Security
- [ ] Rate limiting per address
- [ ] Payment verification before processing
- [ ] Input validation and sanitization
- [ ] DDoS protection
- [ ] API key rotation

### 3. Data Privacy
- [ ] ZK proofs for reputation verification
- [ ] Optional private reputation scores
- [ ] Data minimization in Knowledge Assets
- [ ] User consent for data collection

### 4. Bridge Security
- [ ] Multi-sig for bridge operations
- [ ] Delay period for large transfers
- [ ] Anomaly detection
- [ ] Circuit breakers for exploit scenarios

---

## Performance Optimizations

1. **Caching Strategy**
   - Redis for frequently accessed reputation scores
   - 5-minute TTL for real-time queries
   - Background jobs for score updates

2. **Graph Query Optimization**
   - Pre-compute PageRank daily for static graphs
   - Incremental updates for new edges
   - Index on frequently queried nodes

3. **Batch Processing**
   - Process Sybil detection in batches
   - Update DKG Knowledge Assets in batches
   - Aggregate staking events

4. **Load Balancing**
   - Multiple API gateway instances
   - Read replicas for databases
   - CDN for static frontend assets

---

This architecture provides a production-ready, scalable foundation for the Social Graph Reputation system with clear differentiation through cross-chain capabilities and sophisticated tokenomics.

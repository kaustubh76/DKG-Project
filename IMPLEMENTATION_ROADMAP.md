# Implementation Roadmap: Social Graph Reputation System

## Project Structure

```
dkg-reputation-system/
├── backend/
│   ├── api/                          # REST & GraphQL API
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   │   ├── reputation.controller.ts
│   │   │   │   ├── staking.controller.ts
│   │   │   │   └── bridge.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── dkg.service.ts
│   │   │   │   ├── x402.service.ts
│   │   │   │   └── payment.service.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.ts
│   │   │   │   └── rateLimit.middleware.ts
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── reputation-engine/            # Graph algorithms
│   │   ├── src/
│   │   │   ├── algorithms/
│   │   │   │   ├── pagerank.py
│   │   │   │   ├── sybil_detection.py
│   │   │   │   └── trust_propagation.py
│   │   │   ├── models/
│   │   │   │   ├── graph.py
│   │   │   │   └── reputation.py
│   │   │   └── main.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   ├── data-ingestion/               # Social graph collectors
│   │   ├── src/
│   │   │   ├── collectors/
│   │   │   │   ├── twitter.collector.ts
│   │   │   │   ├── github.collector.ts
│   │   │   │   └── onchain.collector.ts
│   │   │   ├── processors/
│   │   │   │   └── graph.processor.ts
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   └── bridge/                       # Cross-chain bridge
│       ├── src/
│       │   ├── polkadot/
│       │   │   └── xcm.handler.ts
│       │   ├── ethereum/
│       │   │   └── l2.handler.ts
│       │   └── index.ts
│       └── package.json
│
├── contracts/                        # Smart contracts
│   ├── src/
│   │   ├── ReputationStaking.sol
│   │   ├── ReputationNFT.sol
│   │   ├── BridgeVault.sol
│   │   └── ReputationGovernance.sol
│   ├── test/
│   ├── scripts/
│   │   └── deploy.ts
│   ├── hardhat.config.ts
│   └── package.json
│
├── frontend/                         # React dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/
│   │   │   ├── StakingInterface/
│   │   │   ├── GraphVisualization/
│   │   │   └── BridgeUI/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── App.tsx
│   ├── package.json
│   └── Dockerfile
│
├── infrastructure/
│   ├── docker-compose.yml
│   ├── kubernetes/
│   │   ├── api-deployment.yaml
│   │   ├── engine-deployment.yaml
│   │   └── ingestion-deployment.yaml
│   └── terraform/
│
├── docs/
│   ├── API.md
│   ├── TOKENOMICS.md
│   ├── BRIDGE_SPEC.md
│   └── USER_GUIDE.md
│
├── scripts/
│   ├── setup.sh
│   ├── deploy.sh
│   └── seed-data.sh
│
├── STRATEGY.md
├── ARCHITECTURE.md
├── README.md
└── package.json
```

---

## Day-by-Day Implementation Plan

### Phase 1: Foundation (Days 1-7)

#### Day 1: Environment Setup ✅

**Morning (4 hours):**
```bash
# 1. Install dependencies
npm init -y
npm install typescript ts-node @types/node

# 2. Install DKG SDK
npm install dkg.js

# 3. Install blockchain libraries
npm install ethers @polkadot/api

# 4. Install graph libraries
pip install networkx pandas numpy scikit-learn

# 5. Install databases
docker pull neo4j:5
docker pull postgres:15
docker pull redis:7

# 6. Start services
docker-compose up -d
```

**Afternoon (4 hours):**
- [ ] Set up DKG Edge Node
- [ ] Create OriginTrail wallet and fund with testnet TRAC
- [ ] Configure environment variables
- [ ] Test DKG connection
- [ ] Initialize Git repository

**Deliverables:**
- Running DKG node
- Connected to testnet
- Basic project structure

---

#### Day 2-3: Data Ingestion Pipeline

**Day 2 Morning: Twitter Collector**
```typescript
// collectors/twitter.collector.ts
import { TwitterApi } from 'twitter-api-v2';

interface TwitterGraph {
  userId: string;
  followers: string[];
  following: string[];
  tweets: number;
  accountAge: number;
}

class TwitterCollector {
  private client: TwitterApi;

  constructor(apiKey: string) {
    this.client = new TwitterApi(apiKey);
  }

  async collectUserGraph(username: string): Promise<TwitterGraph> {
    const user = await this.client.v2.userByUsername(username);

    const followers = await this.client.v2.followers(user.data.id, {
      max_results: 1000
    });

    const following = await this.client.v2.following(user.data.id, {
      max_results: 1000
    });

    return {
      userId: user.data.id,
      followers: followers.data.map(f => f.id),
      following: following.data.map(f => f.id),
      tweets: user.data.public_metrics.tweet_count,
      accountAge: this.calculateAccountAge(user.data.created_at),
    };
  }

  private calculateAccountAge(createdAt: string): number {
    const created = new Date(createdAt);
    const now = new Date();
    return Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
  }
}

export default TwitterCollector;
```

**Day 2 Afternoon: GitHub Collector**
```typescript
// collectors/github.collector.ts
import { Octokit } from '@octokit/rest';

interface GitHubGraph {
  username: string;
  followers: string[];
  following: string[];
  repositories: number;
  stars: number;
  contributions: number;
}

class GitHubCollector {
  private octokit: Octokit;

  constructor(token: string) {
    this.octokit = new Octokit({ auth: token });
  }

  async collectUserGraph(username: string): Promise<GitHubGraph> {
    const user = await this.octokit.users.getByUsername({ username });

    const followers = await this.octokit.paginate(
      this.octokit.users.listFollowersForUser,
      { username, per_page: 100 }
    );

    const following = await this.octokit.paginate(
      this.octokit.users.listFollowingForUser,
      { username, per_page: 100 }
    );

    const repos = await this.octokit.paginate(
      this.octokit.repos.listForUser,
      { username, per_page: 100 }
    );

    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

    // Get contributions from last year
    const contributions = await this.getContributions(username);

    return {
      username,
      followers: followers.map(f => f.login),
      following: following.map(f => f.login),
      repositories: user.data.public_repos,
      stars: totalStars,
      contributions,
    };
  }

  private async getContributions(username: string): Promise<number> {
    // Query GitHub GraphQL for contribution data
    const query = `
      query {
        user(login: "${username}") {
          contributionsCollection {
            contributionCalendar {
              totalContributions
            }
          }
        }
      }
    `;

    const result = await this.octokit.graphql(query);
    return result.user.contributionsCollection.contributionCalendar.totalContributions;
  }
}

export default GitHubCollector;
```

**Day 3: On-Chain Collector + DKG Storage**
```typescript
// collectors/onchain.collector.ts
import { ethers } from 'ethers';

interface OnChainGraph {
  address: string;
  transactionCount: number;
  uniqueInteractions: string[];
  totalValueTransferred: string;
  contractInteractions: number;
}

class OnChainCollector {
  private provider: ethers.providers.Provider;

  constructor(rpcUrl: string) {
    this.provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  }

  async collectAddressGraph(address: string): Promise<OnChainGraph> {
    const txCount = await this.provider.getTransactionCount(address);

    // Get recent transactions (you'd want to use an indexer like The Graph in production)
    const latestBlock = await this.provider.getBlockNumber();
    const history = await this.getTransactionHistory(address, latestBlock - 10000, latestBlock);

    const uniqueInteractions = new Set(
      history.map(tx => tx.to || tx.from).filter(addr => addr !== address)
    );

    const totalValue = history.reduce(
      (sum, tx) => sum.add(tx.value),
      ethers.BigNumber.from(0)
    );

    const contractInteractions = history.filter(tx => tx.to && await this.isContract(tx.to)).length;

    return {
      address,
      transactionCount: txCount,
      uniqueInteractions: Array.from(uniqueInteractions),
      totalValueTransferred: ethers.utils.formatEther(totalValue),
      contractInteractions,
    };
  }

  private async getTransactionHistory(
    address: string,
    fromBlock: number,
    toBlock: number
  ): Promise<ethers.providers.TransactionResponse[]> {
    // Simplified - use Etherscan API or The Graph in production
    return [];
  }

  private async isContract(address: string): Promise<boolean> {
    const code = await this.provider.getCode(address);
    return code !== '0x';
  }
}

export default OnChainCollector;
```

**Day 3: DKG Knowledge Asset Creation**
```typescript
// services/dkg.service.ts
import DKG from 'dkg.js';

interface ReputationAsset {
  did: string;
  socialData: any;
  onChainData: any;
  timestamp: number;
}

class DKGService {
  private dkg: DKG;

  constructor(nodeUrl: string, privateKey: string) {
    this.dkg = new DKG({
      endpoint: nodeUrl,
      port: 8900,
      blockchain: {
        name: 'otp:20430',
        publicKey: privateKey,
      },
    });
  }

  async createReputationAsset(data: ReputationAsset): Promise<string> {
    const assetContent = {
      '@context': 'https://schema.org',
      '@type': 'ReputationGraph',
      '@id': `did:dkg:otp/${data.did}/reputation`,
      subjectDID: data.did,
      socialConnections: data.socialData,
      onChainActivity: data.onChainData,
      createdAt: new Date(data.timestamp).toISOString(),
    };

    const result = await this.dkg.asset.create(
      {
        public: assetContent,
      },
      {
        epochsNum: 2, // Store for 2 epochs
      }
    );

    return result.UAL;
  }

  async updateReputationAsset(ual: string, newData: Partial<ReputationAsset>): Promise<string> {
    const existing = await this.dkg.asset.get(ual);

    const updated = {
      ...existing.public,
      ...newData,
      lastUpdated: new Date().toISOString(),
    };

    const result = await this.dkg.asset.update(ual, {
      public: updated,
    });

    return result.UAL;
  }

  async getReputationAsset(ual: string): Promise<any> {
    return await this.dkg.asset.get(ual);
  }

  async queryReputationByDID(did: string): Promise<any[]> {
    const query = `
      SELECT ?asset WHERE {
        ?asset <http://schema.org/subjectDID> "${did}" .
      }
    `;

    return await this.dkg.graph.query(query, 'SELECT');
  }
}

export default DKGService;
```

**Deliverables Day 2-3:**
- Working data collectors for Twitter, GitHub, on-chain
- DKG integration for storing reputation graphs
- Sample data for 10+ users

---

#### Day 4-5: Basic Reputation Algorithm

**Day 4: PageRank Implementation**
```python
# algorithms/pagerank.py
import networkx as nx
import numpy as np
from typing import Dict, List, Tuple

class TokenWeightedPageRank:
    """
    Implements token-weighted PageRank for reputation scoring
    """

    def __init__(
        self,
        graph: nx.DiGraph,
        staking_data: Dict[str, float],
        damping: float = 0.85,
        max_iter: int = 100,
        tol: float = 1e-6
    ):
        self.graph = graph
        self.staking_data = staking_data
        self.damping = damping
        self.max_iter = max_iter
        self.tol = tol

    def calculate_edge_weight(self, source: str, target: str) -> float:
        """
        Calculate edge weight based on interaction frequency and stake
        """
        edge_data = self.graph[source][target]
        base_weight = edge_data.get('weight', 1.0)

        # Get stake amount for source (logarithmic to prevent whale dominance)
        source_stake = self.staking_data.get(source, 0)
        stake_multiplier = np.log1p(source_stake / 1000.0)

        # Combine base weight with stake multiplier
        return base_weight * (1.0 + stake_multiplier * 0.3)

    def calculate_node_weight(self, node: str) -> float:
        """
        Calculate node importance based on stake and age
        """
        node_data = self.graph.nodes[node]

        # Stake component (logarithmic scaling)
        stake = self.staking_data.get(node, 0)
        stake_score = np.log1p(stake / 1000.0)

        # Age component (logarithmic scaling in months)
        account_age = node_data.get('account_age', 0)
        age_score = np.log1p(account_age / 30.0)

        # Combine with weights (stake more important than age)
        return stake_score * 0.7 + age_score * 0.3

    def compute_pagerank(self) -> Dict[str, float]:
        """
        Compute token-weighted PageRank scores
        """
        nodes = list(self.graph.nodes())
        n = len(nodes)
        node_index = {node: i for i, node in enumerate(nodes)}

        # Initialize scores uniformly
        scores = np.ones(n) / n

        # Build weighted adjacency matrix
        adj_matrix = np.zeros((n, n))
        for source, target in self.graph.edges():
            i, j = node_index[source], node_index[target]
            adj_matrix[i][j] = self.calculate_edge_weight(source, target)

        # Normalize by out-degree
        out_degrees = adj_matrix.sum(axis=1)
        out_degrees[out_degrees == 0] = 1  # Avoid division by zero
        adj_matrix = adj_matrix / out_degrees[:, np.newaxis]

        # Apply node weights
        node_weights = np.array([self.calculate_node_weight(node) for node in nodes])
        node_weights = node_weights / node_weights.sum()  # Normalize

        # Power iteration
        for iteration in range(self.max_iter):
            prev_scores = scores.copy()

            # PageRank update
            scores = (1 - self.damping) * node_weights + \
                     self.damping * adj_matrix.T.dot(prev_scores)

            # Check convergence
            if np.abs(scores - prev_scores).sum() < self.tol:
                print(f"Converged in {iteration + 1} iterations")
                break

        # Normalize scores
        scores = scores / scores.sum()

        return {node: score for node, score in zip(nodes, scores)}

    def normalize_scores(self, scores: Dict[str, float], scale: int = 1000) -> Dict[str, int]:
        """
        Normalize scores to 0-scale range
        """
        values = list(scores.values())
        min_val, max_val = min(values), max(values)
        range_val = max_val - min_val

        if range_val == 0:
            return {node: scale // 2 for node in scores}

        return {
            node: int((score - min_val) / range_val * scale)
            for node, score in scores.items()
        }

    def compute_reputation_scores(self) -> Dict[str, int]:
        """
        Compute final reputation scores (0-1000 scale)
        """
        pagerank_scores = self.compute_pagerank()
        normalized_scores = self.normalize_scores(pagerank_scores)

        return normalized_scores


# Example usage
if __name__ == "__main__":
    # Create sample graph
    G = nx.DiGraph()

    # Add nodes with attributes
    G.add_node('alice', account_age=365)
    G.add_node('bob', account_age=180)
    G.add_node('charlie', account_age=90)
    G.add_node('dave', account_age=30)

    # Add edges with weights
    G.add_edge('alice', 'bob', weight=5.0)
    G.add_edge('alice', 'charlie', weight=3.0)
    G.add_edge('bob', 'charlie', weight=4.0)
    G.add_edge('charlie', 'dave', weight=2.0)
    G.add_edge('dave', 'alice', weight=1.0)

    # Staking data (TRAC amounts)
    staking_data = {
        'alice': 10000,
        'bob': 5000,
        'charlie': 1000,
        'dave': 500,
    }

    # Compute reputation
    pr = TokenWeightedPageRank(G, staking_data)
    scores = pr.compute_reputation_scores()

    print("Reputation Scores:")
    for node, score in sorted(scores.items(), key=lambda x: x[1], reverse=True):
        print(f"{node}: {score}/1000")
```

**Day 5: Integration + API**
```typescript
// api/controllers/reputation.controller.ts
import express from 'express';
import { PythonShell } from 'python-shell';
import DKGService from '../services/dkg.service';
import { GraphDatabase } from '../services/graph-db.service';

class ReputationController {
  private dkgService: DKGService;
  private graphDB: GraphDatabase;

  async getReputationScore(req: express.Request, res: express.Response) {
    try {
      const { did } = req.params;

      // Check cache first
      const cached = await this.getCachedScore(did);
      if (cached) {
        return res.json(cached);
      }

      // Get graph data from Neo4j
      const graphData = await this.graphDB.getUserGraph(did);

      // Get staking data from DKG
      const stakingData = await this.getStakingData();

      // Run Python PageRank algorithm
      const scores = await this.runPageRank(graphData, stakingData);

      // Get comprehensive reputation data
      const reputation = {
        did,
        score: scores[did],
        breakdown: {
          social: await this.calculateSocialScore(did),
          onChain: await this.calculateOnChainScore(did),
          staking: await this.calculateStakingBonus(did),
        },
        rank: await this.calculateRank(did, scores[did]),
        lastUpdated: new Date().toISOString(),
      };

      // Cache the result
      await this.cacheScore(did, reputation);

      // Store in DKG
      await this.dkgService.updateReputationAsset(did, reputation);

      res.json(reputation);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  private async runPageRank(graphData: any, stakingData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      PythonShell.run('algorithms/pagerank.py', {
        mode: 'json',
        pythonOptions: ['-u'],
        args: [JSON.stringify(graphData), JSON.stringify(stakingData)]
      }, (err, results) => {
        if (err) reject(err);
        else resolve(results[0]);
      });
    });
  }

  async getLeaderboard(req: express.Request, res: express.Response) {
    const { limit = 100, offset = 0 } = req.query;

    const leaderboard = await this.graphDB.query(`
      MATCH (u:User)
      WHERE u.reputationScore IS NOT NULL
      RETURN u.id AS did, u.reputationScore AS score
      ORDER BY u.reputationScore DESC
      SKIP ${offset}
      LIMIT ${limit}
    `);

    res.json(leaderboard);
  }
}

export default ReputationController;
```

**Deliverables Day 4-5:**
- Working PageRank algorithm with token weighting
- API endpoint for reputation scores
- Neo4j integration
- Basic caching

---

#### Day 6-7: Staking Smart Contract

**Day 6: Contract Development**
```solidity
// contracts/ReputationStaking.sol
// (See ARCHITECTURE.md for full implementation)

// Deploy script
// scripts/deploy.ts
import { ethers } from "hardhat";

async function main() {
  const TRAC_ADDRESS = process.env.TRAC_TOKEN_ADDRESS;
  const NEURO_ADDRESS = process.env.NEURO_TOKEN_ADDRESS;

  const ReputationStaking = await ethers.getContractFactory("ReputationStaking");
  const staking = await ReputationStaking.deploy(TRAC_ADDRESS, NEURO_ADDRESS);

  await staking.deployed();

  console.log(`ReputationStaking deployed to ${staking.address}`);

  // Verify on Etherscan
  if (process.env.ETHERSCAN_API_KEY) {
    await run("verify:verify", {
      address: staking.address,
      constructorArguments: [TRAC_ADDRESS, NEURO_ADDRESS],
    });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

**Day 7: Testing + Integration**
```typescript
// contracts/test/ReputationStaking.test.ts
import { expect } from "chai";
import { ethers } from "hardhat";

describe("ReputationStaking", function () {
  let staking: any;
  let tracToken: any;
  let neuroToken: any;
  let owner: any;
  let user1: any;

  beforeEach(async function () {
    [owner, user1] = await ethers.getSigners();

    // Deploy mock tokens
    const MockToken = await ethers.getContractFactory("MockERC20");
    tracToken = await MockToken.deploy("TRAC", "TRAC");
    neuroToken = await MockToken.deploy("NEURO", "NEURO");

    // Deploy staking contract
    const ReputationStaking = await ethers.getContractFactory("ReputationStaking");
    staking = await ReputationStaking.deploy(tracToken.address, neuroToken.address);

    // Mint tokens to user1
    await tracToken.mint(user1.address, ethers.utils.parseEther("100000"));
    await neuroToken.mint(user1.address, ethers.utils.parseEther("10000"));
  });

  it("Should allow staking TRAC tokens", async function () {
    const stakeAmount = ethers.utils.parseEther("10000");

    await tracToken.connect(user1).approve(staking.address, stakeAmount);
    await staking.connect(user1).stake(stakeAmount, 0);

    const stake = await staking.stakes(user1.address);
    expect(stake.tracAmount).to.equal(stakeAmount);
    expect(stake.tier).to.equal(2); // Silver tier
  });

  it("Should prevent unstaking before lock period", async function () {
    const stakeAmount = ethers.utils.parseEther("10000");

    await tracToken.connect(user1).approve(staking.address, stakeAmount);
    await staking.connect(user1).stake(stakeAmount, 0);

    await expect(
      staking.connect(user1).unstake()
    ).to.be.revertedWith("Stake still locked");
  });

  it("Should slash malicious actors", async function () {
    const stakeAmount = ethers.utils.parseEther("10000");

    await tracToken.connect(user1).approve(staking.address, stakeAmount);
    await staking.connect(user1).stake(stakeAmount, 0);

    // Slash 50%
    await staking.connect(owner).slash(user1.address, 50, "Sybil attack detected");

    const stake = await staking.stakes(user1.address);
    expect(stake.tracAmount).to.equal(ethers.utils.parseEther("5000"));
    expect(await staking.isSlashed(user1.address)).to.be.true;
  });
});
```

**Deliverables Day 6-7:**
- Deployed staking contract (testnet)
- Comprehensive tests (>90% coverage)
- Integration with reputation API
- Staking UI prototype

---

### Phase 2: Advanced Features (Days 8-14)

#### Day 8-9: Sybil Detection
- Implement DBSCAN clustering
- Temporal pattern analysis
- Integration with slashing mechanism
- Alert system for suspicious clusters

#### Day 10-11: x402 Marketplace
- Build paid API endpoints
- TRAC micropayments integration
- Rate limiting per tier
- Agent-to-agent trading interface

#### Day 12-13: Cross-Chain Bridge (Phase 1)
- Deploy bridge contracts
- Polkadot XCM integration
- Reputation NFT minting
- Cross-chain proof generation

#### Day 14: Integration Testing
- End-to-end testing
- Load testing
- Security audit checklist
- Performance optimization

---

### Phase 3: Polish & Differentiation (Days 15-21)

#### Day 15-16: Advanced Cross-Chain
- Extend to Ethereum L2s
- Cosmos IBC integration
- ZK proof implementation
- DeFi integration examples

#### Day 17-18: AI Agent Integration
- Build reputation trading agent
- Prediction model training
- Agent marketplace
- Hydra framework integration

#### Day 19-20: UI/UX
- Dashboard development
- 3D graph visualization
- Staking interface
- Bridge UI
- Mobile responsiveness

#### Day 21: Final Polish
- Documentation
- Demo video
- Pitch deck
- Code cleanup
- Submission preparation

---

## Critical Success Factors

### Week 1 Checkpoints
- [ ] Day 3: Data flowing into Neo4j
- [ ] Day 5: First reputation score calculated
- [ ] Day 7: Staking contract deployed

### Week 2 Checkpoints
- [ ] Day 10: Sybil detection working
- [ ] Day 12: x402 marketplace live
- [ ] Day 14: Cross-chain bridge operational

### Week 3 Checkpoints
- [ ] Day 17: All advanced features complete
- [ ] Day 19: UI fully functional
- [ ] Day 21: Ready for submission

---

## Risk Mitigation

### If Behind Schedule:
1. **Cut AI agents** - Can be added post-hackathon
2. **Simplify UI** - Focus on functionality over aesthetics
3. **Reduce chain support** - 2 chains minimum (DKG + Polkadot)

### If Ahead of Schedule:
1. **Add more chains** - Cosmos, Avalanche subnets
2. **Implement ZK proofs** - For private reputation
3. **Build governance** - Reputation disputes mechanism

---

## Next Immediate Steps

1. **Today**: Set up development environment
2. **Tomorrow**: Start data ingestion
3. **Day 3**: First DKG Knowledge Asset
4. **Day 4**: First reputation score

Let's start building! 🚀

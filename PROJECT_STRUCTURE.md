# Project Structure

## Overview

This document describes the complete project structure for the Cross-Chain Reputation System.

## Directory Layout

```
dkg-reputation-system/
├── backend/                          # Backend services
│   ├── api/                         # REST API service
│   │   ├── src/
│   │   │   ├── controllers/        # Request handlers
│   │   │   │   ├── reputation.controller.ts
│   │   │   │   ├── staking.controller.ts
│   │   │   │   └── bridge.controller.ts
│   │   │   ├── services/           # Business logic
│   │   │   │   ├── dkg.service.ts
│   │   │   │   ├── graphdb.service.ts
│   │   │   │   └── cache.service.ts
│   │   │   ├── middleware/         # Express middleware
│   │   │   │   ├── errorHandler.ts
│   │   │   │   └── rateLimiter.ts
│   │   │   ├── routes/             # API routes
│   │   │   │   ├── reputation.routes.ts
│   │   │   │   ├── staking.routes.ts
│   │   │   │   ├── bridge.routes.ts
│   │   │   │   └── health.routes.ts
│   │   │   ├── models/             # Data models
│   │   │   ├── utils/              # Utilities
│   │   │   │   └── logger.ts
│   │   │   └── index.ts            # Entry point
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── Dockerfile
│   │
│   ├── reputation-engine/           # Python graph algorithms
│   │   ├── src/
│   │   │   ├── algorithms/
│   │   │   │   ├── pagerank.py    # Token-weighted PageRank
│   │   │   │   ├── sybil_detection.py  # Sybil clustering
│   │   │   │   └── trust_propagation.py
│   │   │   ├── models/
│   │   │   │   ├── graph.py       # Graph database model
│   │   │   │   └── reputation.py
│   │   │   ├── utils/
│   │   │   └── main.py            # Entry point
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   ├── data-ingestion/             # Data collectors
│   │   ├── src/
│   │   │   ├── collectors/
│   │   │   │   ├── twitter.collector.ts
│   │   │   │   ├── github.collector.ts
│   │   │   │   └── onchain.collector.ts
│   │   │   ├── processors/
│   │   │   │   └── graph.processor.ts
│   │   │   ├── utils/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   └── bridge/                     # Cross-chain bridge
│       ├── src/
│       │   ├── polkadot/
│       │   │   └── xcm.handler.ts
│       │   ├── ethereum/
│       │   │   └── l2.handler.ts
│       │   ├── cosmos/
│       │   │   └── ibc.handler.ts
│       │   ├── utils/
│       │   └── index.ts
│       ├── package.json
│       └── Dockerfile
│
├── contracts/                       # Smart contracts
│   ├── src/
│   │   ├── ReputationStaking.sol   # Staking contract
│   │   ├── ReputationNFT.sol       # Reputation NFTs
│   │   ├── BridgeVault.sol         # Cross-chain vault
│   │   └── ReputationGovernance.sol
│   ├── test/                        # Contract tests
│   │   ├── ReputationStaking.test.ts
│   │   └── BridgeVault.test.ts
│   ├── scripts/
│   │   └── deploy.ts               # Deployment script
│   ├── hardhat.config.ts
│   └── package.json
│
├── frontend/                        # React dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/
│   │   │   ├── StakingInterface/
│   │   │   ├── GraphVisualization/
│   │   │   └── BridgeUI/
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── services/               # API clients
│   │   ├── utils/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── App.tsx
│   ├── package.json
│   └── Dockerfile
│
├── infrastructure/                  # DevOps & Infrastructure
│   ├── kubernetes/
│   │   ├── api-deployment.yaml
│   │   ├── engine-deployment.yaml
│   │   └── ingestion-deployment.yaml
│   ├── terraform/                  # IaC for cloud resources
│   ├── grafana/                    # Monitoring dashboards
│   └── prometheus/                 # Metrics collection
│
├── docs/                           # Documentation
│   ├── API.md
│   ├── TOKENOMICS.md
│   ├── BRIDGE_SPEC.md
│   └── USER_GUIDE.md
│
├── scripts/                        # Utility scripts
│   ├── setup.sh                   # Initial setup
│   ├── start-dev.sh               # Start development
│   └── deploy.sh                  # Deployment
│
├── tests/                          # Integration tests
│   └── integration/
│
├── .env.example                    # Environment template
├── .gitignore
├── docker-compose.yml              # Local development
├── package.json                    # Root package.json
├── README.md                       # Main documentation
├── STRATEGY.md                     # Strategy document
├── ARCHITECTURE.md                 # Technical architecture
├── IMPLEMENTATION_ROADMAP.md       # Execution plan
├── COMPETITIVE_ANALYSIS.md         # Competition analysis
├── QUICK_START.md                  # Quick reference
├── PROJECT_SUMMARY.md              # Overview
└── START_HERE.md                   # Entry point
```

## Component Descriptions

### Backend Services

#### API Service (Node.js/TypeScript)
- REST API for reputation queries
- GraphQL support (optional)
- x402 protocol integration
- Rate limiting and authentication
- Caching layer (Redis)

**Key Files:**
- `index.ts` - Express app setup
- `controllers/` - Request handlers
- `services/` - Business logic (DKG, GraphDB, Cache)
- `routes/` - API endpoints

#### Reputation Engine (Python)
- Token-weighted PageRank calculation
- Sybil detection (DBSCAN clustering)
- Trust propagation algorithms
- Periodic score updates

**Key Files:**
- `main.py` - Main execution loop
- `algorithms/pagerank.py` - PageRank implementation
- `algorithms/sybil_detection.py` - Sybil detection
- `models/graph.py` - Neo4j interface

#### Data Ingestion (Node.js/TypeScript)
- Social graph data collectors
- Twitter, GitHub, on-chain data
- Graph preprocessing
- DKG Knowledge Asset creation

**Key Files:**
- `collectors/` - Data source adapters
- `processors/` - Data transformation

#### Bridge Service (Node.js/TypeScript)
- Cross-chain reputation bridging
- Polkadot XCM integration
- Ethereum L2 bridges
- Cosmos IBC (optional)

**Key Files:**
- `polkadot/xcm.handler.ts` - Polkadot integration
- `ethereum/l2.handler.ts` - Ethereum L2s

### Smart Contracts

#### ReputationStaking.sol
- Multi-token staking (TRAC + NEURO)
- Tiered staking system
- Slashing mechanism
- Reward distribution

#### ReputationNFT.sol
- NFT representation of reputation
- Transferable across chains
- Metadata with reputation score

#### BridgeVault.sol
- Cross-chain asset locking
- Proof verification
- Bridge security

### Frontend

#### React Dashboard
- User reputation visualization
- Staking interface
- Cross-chain bridge UI
- 3D graph visualization (Three.js/D3.js)

**Key Components:**
- `Dashboard/` - Main dashboard
- `StakingInterface/` - Stake management
- `GraphVisualization/` - Social graph viz
- `BridgeUI/` - Cross-chain bridge

### Infrastructure

#### Docker Compose
Local development environment with:
- Neo4j (graph database)
- PostgreSQL (metadata)
- Redis (cache)
- DKG Node (optional)

#### Kubernetes
Production deployment manifests

#### Monitoring
- Grafana dashboards
- Prometheus metrics
- Log aggregation

## Development Workflow

### 1. Initial Setup
```bash
# Clone repository
git clone <repo-url>
cd dkg-reputation-system

# Install dependencies
npm run install:all

# Start infrastructure
npm run docker:up

# Copy environment variables
cp .env.example .env
# Edit .env with your credentials
```

### 2. Development
```bash
# Start all services in development mode
npm run dev

# Or start individual services
npm run dev:api          # API service
npm run dev:engine       # Reputation engine
npm run dev:ingestion    # Data ingestion
npm run dev:frontend     # Frontend
```

### 3. Testing
```bash
# Run all tests
npm test

# Run specific tests
npm run test:contracts   # Smart contract tests
npm run test:api        # API tests
npm run test:integration # Integration tests
```

### 4. Deployment
```bash
# Build all services
npm run build

# Deploy smart contracts
npm run deploy:contracts

# Deploy to cloud (manual or CI/CD)
```

## File Status

### ✅ Created
- Project structure (all directories)
- Root configuration files
- Backend API structure
- API routes and controllers
- Services (DKG, GraphDB, Cache)
- Middleware (error handling, rate limiting)
- Logger utility
- Python reputation engine skeleton
- Smart contract configuration
- Docker compose setup
- Environment template

### 🔨 To Create (Next Steps)
- Algorithm implementations (PageRank, Sybil detection)
- Data collector implementations
- Smart contract code
- Frontend components
- Bridge implementations
- Test files
- Setup scripts
- Documentation

## Quick Start Commands

```bash
# Initial setup
npm run setup

# Start development
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Deploy
npm run deploy
```

## Next Steps

1. **Implement PageRank Algorithm** (Day 4-5)
   - Complete `backend/reputation-engine/src/algorithms/pagerank.py`
   - Add tests

2. **Build Data Collectors** (Day 2-3)
   - Twitter collector
   - GitHub collector
   - On-chain collector

3. **Smart Contracts** (Day 6-7)
   - Complete ReputationStaking.sol
   - Write tests
   - Deploy to testnet

4. **Frontend** (Day 19-20)
   - Dashboard components
   - Graph visualization
   - Wallet integration

## Resources

- **DKG Documentation**: https://docs.origintrail.io/
- **Neo4j Documentation**: https://neo4j.com/docs/
- **Polkadot XCM**: https://wiki.polkadot.network/docs/learn-xcm

---

**For detailed implementation, see [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md)**

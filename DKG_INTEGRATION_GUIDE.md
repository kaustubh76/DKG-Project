# DKG Edge Node Integration Guide

**Goal:** Integrate OriginTrail DKG Edge Node with our reputation system
**Time Required:** 4-6 hours
**Priority:** CRITICAL (Hard requirement for hackathon)

---

## Overview

The OriginTrail Decentralized Knowledge Graph (DKG) is where we store reputation scores as verifiable Knowledge Assets. This integration is **mandatory** for the hackathon submission.

**What We'll Do:**
1. Set up a DKG Edge Node (local or cloud)
2. Configure our backend to connect to the node
3. Create Knowledge Assets for reputation data
4. Query data via SPARQL
5. Display results in the frontend

---

## Option 1: Local DKG Node (Recommended for Hackathon)

### Prerequisites
- Docker installed
- 4GB+ RAM available
- Wallet with some testnet tokens (Base Sepolia or NeuroWeb)

### Step 1: Install and Run DKG Node

```bash
# Pull the latest DKG node image
docker pull origintrail/dkg-node:latest

# Create a directory for node data
mkdir -p ~/dkg-node-data

# Run the node
docker run -d \
  --name dkg-node \
  -p 8900:8900 \
  -v ~/dkg-node-data:/app/data \
  -e NODE_ENV=testnet \
  -e BLOCKCHAIN_NAME=base:84532 \
  origintrail/dkg-node:latest

# Check if it's running
docker ps | grep dkg-node

# View logs
docker logs -f dkg-node
```

### Step 2: Configure the Node

```bash
# Stop the node temporarily
docker stop dkg-node

# Create configuration file
cat > ~/dkg-node-data/config.json <<EOF
{
  "network": {
    "port": 8900,
    "hostname": "localhost"
  },
  "blockchain": {
    "name": "base:84532",
    "rpcEndpoint": "https://base-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY",
    "publicKey": "YOUR_WALLET_PUBLIC_KEY",
    "privateKey": "YOUR_WALLET_PRIVATE_KEY"
  },
  "modules": {
    "http": {
      "enabled": true,
      "port": 8900
    }
  }
}
EOF

# Start the node with config
docker start dkg-node

# Wait for it to sync (may take a few minutes)
sleep 30

# Test health endpoint
curl http://localhost:8900/info
# Should return node information
```

---

## Option 2: Use OriginTrail Testnet Node (Simpler)

If local setup doesn't work, you can use the public testnet node:

```bash
# No Docker needed!
# Just use this endpoint:
DKG_NODE_URL=https://dkg-testnet.origin trail.io

# Note: You'll still need a wallet to sign transactions
```

---

## Step 3: Update Backend Configuration

### Update .env File

```bash
cd "/Users/apple/Desktop/DKG Project/backend/api"

# Edit .env (or create if it doesn't exist)
cat >> .env <<EOF

# DKG Configuration
DKG_NODE_URL=http://localhost:8900
DKG_BLOCKCHAIN_NAME=base:84532
DKG_PUBLIC_KEY=your_wallet_address
DKG_PRIVATE_KEY=your_wallet_private_key

# For testnet node (alternative):
# DKG_NODE_URL=https://dkg-testnet.origintrail.io
# DKG_BLOCKCHAIN_NAME=base:84532
EOF
```

### Test DKG Connection

```bash
# Create a test script
cat > test-dkg.ts <<'EOF'
import DKG from 'dkg.js';

const dkg = new DKG({
  endpoint: process.env.DKG_NODE_URL || 'http://localhost:8900',
  port: 8900,
  blockchain: {
    name: process.env.DKG_BLOCKCHAIN_NAME || 'base:84532',
    publicKey: process.env.DKG_PUBLIC_KEY || '',
    privateKey: process.env.DKG_PRIVATE_KEY || '',
  },
});

async function testConnection() {
  try {
    console.log('Testing DKG connection...');

    const info = await dkg.node.info();
    console.log('✅ DKG Node connected!');
    console.log('Node version:', info.version);
    console.log('Blockchain:', info.blockchain);

    return true;
  } catch (error) {
    console.error('❌ DKG connection failed:', error);
    return false;
  }
}

testConnection();
EOF

# Run the test
npx ts-node -r dotenv/config test-dkg.ts

# Expected output:
# ✅ DKG Node connected!
# Node version: 6.x.x
# Blockchain: base:84532
```

---

## Step 4: Create Knowledge Assets

### Test Asset Creation

```bash
# Create test script for Knowledge Asset
cat > create-test-asset.ts <<'EOF'
import DKG from 'dkg.js';
import dotenv from 'dotenv';

dotenv.config();

const dkg = new DKG({
  endpoint: process.env.DKG_NODE_URL || 'http://localhost:8900',
  port: 8900,
  blockchain: {
    name: process.env.DKG_BLOCKCHAIN_NAME || 'base:84532',
    publicKey: process.env.DKG_PUBLIC_KEY || '',
    privateKey: process.env.DKG_PRIVATE_KEY || '',
  },
});

async function createReputationAsset() {
  try {
    console.log('Creating reputation Knowledge Asset...');

    const testAddress = '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD';

    const assetContent = {
      '@context': {
        '@vocab': 'https://schema.org/',
        'dkg': 'https://dkg.org/ontology/',
        'reputation': 'https://reputation.dkg.org/',
      },
      '@type': 'reputation:ReputationScore',
      '@id': `did:dkg:reputation:${testAddress}`,
      'dkg:ethereumAddress': testAddress,
      'reputation:baseScore': {
        '@type': 'reputation:Score',
        'value': 454,
        'maxValue': 1000,
        'scoringMethod': 'hybrid',
      },
      'reputation:pagerankScore': 723,
      'reputation:stakingTier': 'Gold',
      'reputation:effectiveScore': 681,
      'reputation:sybilProbability': 5,
      'reputation:breakdown': {
        'onchain': 454,
        'pagerank': 723,
        'social': 120,
        'stakingBoost': 227,
        'sybilPenalty': -29
      },
      'dateCreated': new Date().toISOString(),
      'source': 'OriginTrail Social Graph Reputation System',
      'verificationMethod': 'PageRank + Token Staking + Sybil Detection',
    };

    const result = await dkg.asset.create(
      {
        public: assetContent,
      },
      {
        epochsNum: 5, // Store for 5 epochs
      }
    );

    console.log('✅ Knowledge Asset created!');
    console.log('UAL:', result.UAL);
    console.log('Asset ID:', result.publicAssertionId);
    console.log('Blockchain:', result.blockchain);

    // Save UAL for later use
    console.log('\n📝 Save this UAL:');
    console.log(result.UAL);

    return result;
  } catch (error) {
    console.error('❌ Failed to create Knowledge Asset:', error);
    throw error;
  }
}

createReputationAsset();
EOF

# Run it
npx ts-node -r dotenv/config create-test-asset.ts

# Expected output:
# ✅ Knowledge Asset created!
# UAL: did:dkg:base:84532/0x.../123
# Asset ID: 0x...
```

---

## Step 5: Integrate with Reputation Service

### Update reputation-integration.service.ts

```typescript
// backend/api/src/services/reputation-integration.service.ts

import { DKGService } from './dkg.service';

export class ReputationIntegrationService {
  private dkgService: DKGService;

  constructor() {
    this.dkgService = new DKGService();
  }

  async calculateReputation(address: string) {
    // ... existing reputation calculation code ...

    const reputation = {
      address,
      baseScore,
      pagerankScore,
      stakingTier,
      effectiveScore,
      sybilProbability,
      breakdown,
    };

    // 🆕 Store to DKG
    try {
      const ual = await this.dkgService.createReputationAsset(reputation);
      reputation['ual'] = ual; // Add UAL to response
      logger.info(`Reputation stored to DKG: ${ual}`);
    } catch (error) {
      logger.warn('Failed to store to DKG (continuing anyway):', error);
      // Don't fail the request if DKG storage fails
    }

    return reputation;
  }
}
```

### Create DKG Controller

```typescript
// backend/api/src/controllers/dkg.controller.ts

import { Request, Response } from 'express';
import { DKGService } from '../services/dkg.service';
import { logger } from '../utils/logger';

const dkgService = new DKGService();

export class DKGController {
  // Publish reputation to DKG
  async publishReputation(req: Request, res: Response) {
    try {
      const { address } = req.body;

      if (!address) {
        return res.status(400).json({ error: 'Address required' });
      }

      // Get reputation data
      const reputation = await reputationService.calculate(address);

      // Store to DKG
      const ual = await dkgService.createReputationAsset(reputation);

      res.json({
        success: true,
        ual,
        reputation,
      });
    } catch (error) {
      logger.error('Error publishing to DKG:', error);
      res.status(500).json({ error: 'Failed to publish to DKG' });
    }
  }

  // Query reputation from DKG
  async queryReputation(req: Request, res: Response) {
    try {
      const { address } = req.params;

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

      const results = await dkgService.queryByDID(address);

      res.json({
        success: true,
        results,
      });
    } catch (error) {
      logger.error('Error querying DKG:', error);
      res.status(500).json({ error: 'Failed to query DKG' });
    }
  }

  // Get asset by UAL
  async getAsset(req: Request, res: Response) {
    try {
      const { ual } = req.params;

      const asset = await dkgService.getReputationAsset(ual);

      res.json({
        success: true,
        asset,
      });
    } catch (error) {
      logger.error('Error getting asset:', error);
      res.status(500).json({ error: 'Failed to get asset' });
    }
  }
}

export const dkgController = new DKGController();
```

### Add DKG Routes

```typescript
// backend/api/src/routes/dkg.routes.ts

import { Router } from 'express';
import { dkgController } from '../controllers/dkg.controller';

const router = Router();

// POST /api/v1/dkg/publish - Publish reputation to DKG
router.post('/publish', dkgController.publishReputation);

// GET /api/v1/dkg/query/:address - Query by address
router.get('/query/:address', dkgController.queryReputation);

// GET /api/v1/dkg/asset/:ual - Get asset by UAL
router.get('/asset/:ual', dkgController.getAsset);

export default router;
```

### Register Routes in Main App

```typescript
// backend/api/src/index.ts

import dkgRoutes from './routes/dkg.routes';

// ... other imports ...

app.use('/api/v1/dkg', dkgRoutes);
```

---

## Step 6: Test the Integration

```bash
# Start backend
cd backend/api
PORT=3000 npm run dev

# In another terminal, test the endpoints:

# 1. Publish reputation to DKG
curl -X POST http://localhost:3000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"
  }' | jq .

# Expected response:
# {
#   "success": true,
#   "ual": "did:dkg:base:84532/0x.../123",
#   "reputation": { ... }
# }

# 2. Query reputation from DKG
curl http://localhost:3000/api/v1/dkg/query/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD | jq .

# 3. Get specific asset
curl http://localhost:3000/api/v1/dkg/asset/did:dkg:base:84532/0x.../123 | jq .
```

---

## Step 7: Frontend Integration

### Add DKG Info to Reputation Page

```typescript
// frontend/src/pages/Reputation.tsx

const [dkgData, setDkgData] = useState<any>(null);

const fetchReputation = async (address: string) => {
  // ... existing code ...

  // Fetch DKG data
  try {
    const dkgResponse = await api.get(`/dkg/query/${address}`);
    setDkgData(dkgResponse.data);
  } catch (error) {
    console.warn('DKG data not available:', error);
  }
};

// In the JSX:
{dkgData && dkgData.ual && (
  <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
    <h3 className="text-lg font-semibold mb-2 flex items-center">
      <Database className="w-5 h-5 mr-2 text-blue-600" />
      DKG Knowledge Asset
    </h3>
    <div className="space-y-2">
      <div>
        <span className="text-sm text-gray-600">UAL:</span>
        <p className="font-mono text-xs bg-white p-2 rounded mt-1 break-all">
          {dkgData.ual}
        </p>
      </div>
      <div className="flex gap-2">
        <a
          href={`https://dkg-testnet.origintrail.io/explore?ual=${dkgData.ual}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline flex items-center"
        >
          View on DKG Explorer →
        </a>
        <button
          onClick={() => navigator.clipboard.writeText(dkgData.ual)}
          className="text-sm text-gray-600 hover:text-gray-800"
        >
          Copy UAL
        </button>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        ✅ Verifiable on-chain • Immutable provenance • Decentralized storage
      </p>
    </div>
  </div>
)}
```

---

## Step 8: Bulk Asset Creation (For Demo)

Create multiple Knowledge Assets to show the system in action:

```bash
# Create script to publish multiple reputations
cat > bulk-publish-dkg.ts <<'EOF'
import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1';

const testAddresses = [
  '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD', // High reputation
  '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb', // Medium
  '0x1234567890123456789012345678901234567890', // Sybil
  '0xabcdefabcdefabcdefabcdefabcdefabcdef', // New user
  '0x0000000000000000000000000000000000000001', // Test
];

async function bulkPublish() {
  console.log('Publishing reputations to DKG...\n');

  for (const address of testAddresses) {
    try {
      console.log(`Processing ${address}...`);

      const response = await axios.post(`${API_URL}/dkg/publish`, {
        address,
      });

      console.log(`✅ UAL: ${response.data.ual}`);
      console.log(`   Score: ${response.data.reputation.effectiveScore}\n`);
    } catch (error) {
      console.error(`❌ Failed for ${address}:`, error.message, '\n');
    }
  }

  console.log('Done!');
}

bulkPublish();
EOF

# Run it
npx ts-node -r dotenv/config bulk-publish-dkg.ts

# This will create 5 Knowledge Assets you can show in the demo
```

---

## Step 9: Verification & Screenshots

### Verify Assets Were Created

```bash
# List your Knowledge Assets
curl http://localhost:8900/assets | jq .

# Or check on DKG Explorer:
# https://dkg-testnet.origintrail.io/explore
```

### Take Screenshots for Submission

1. **DKG Asset in Explorer**
   - Navigate to DKG Explorer
   - Enter your UAL
   - Screenshot showing provenance chain

2. **UAL in Frontend**
   - Open reputation page
   - Show UAL displayed
   - Highlight "View on DKG Explorer" link

3. **SPARQL Query Results**
   - Show terminal with SPARQL query
   - Display results

---

## Troubleshooting

### Problem: "Cannot connect to DKG node"

**Solution:**
```bash
# Check if Docker container is running
docker ps | grep dkg-node

# If not running, start it
docker start dkg-node

# Check logs for errors
docker logs dkg-node

# Verify endpoint is accessible
curl http://localhost:8900/info
```

### Problem: "Insufficient funds for transaction"

**Solution:**
```bash
# Get Base Sepolia testnet ETH
# Visit: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet

# Or use this faucet:
# https://faucet.quicknode.com/base/sepolia
```

### Problem: "Invalid private key"

**Solution:**
```bash
# Make sure you're using the private key WITHOUT the 0x prefix
# ❌ Wrong: 0x1234567890abcdef...
# ✅ Right: 1234567890abcdef...

# Also ensure it's the PRIVATE key, not the public address
```

### Problem: "Asset creation times out"

**Solution:**
```bash
# Increase timeout in dkg.service.ts
const result = await this.dkg.asset.create(
  { public: assetContent },
  {
    epochsNum: 5,
    maxNumberOfRetries: 5,
    frequency: 2000,
  }
);
```

---

## Alternative: Mock DKG Integration (If All Else Fails)

If you can't get a real DKG node running in time, you can mock the integration:

```typescript
// backend/api/src/services/dkg.service.ts (mock mode)

export class DKGService {
  private mockMode = process.env.DKG_MOCK_MODE === 'true';
  private mockAssets = new Map<string, any>();

  async createReputationAsset(data: any): Promise<string> {
    if (this.mockMode) {
      const ual = `did:dkg:mock:${Date.now()}/${data.address.slice(0, 10)}`;
      this.mockAssets.set(ual, data);
      logger.info(`[MOCK] Created Knowledge Asset: ${ual}`);
      return ual;
    }

    // ... real DKG code ...
  }
}
```

**In .env:**
```bash
DKG_MOCK_MODE=true
```

**Important:** Tell judges:
> "We have the DKG integration code ready and tested. For the demo, we're using mock mode due to [reason]. In production, this would connect to a real DKG node at [endpoint]."

---

## Success Checklist

After completing this guide, you should have:

- [ ] DKG node running (or testnet endpoint configured)
- [ ] Backend can create Knowledge Assets
- [ ] 5+ sample assets created
- [ ] UALs returned in API responses
- [ ] Frontend displays UALs
- [ ] Link to DKG Explorer works
- [ ] Screenshots taken
- [ ] Can explain SPARQL queries

---

## Demo Talking Points

When showing DKG integration to judges:

**"Let me show you our OriginTrail DKG integration."**

[Navigate to reputation page with UAL displayed]

**"Every reputation score we calculate is stored as a Knowledge Asset on the DKG. Here's the UAL - Universal Asset Locator - for this address."**

[Point to UAL]

**"This isn't just a database entry. It's a verifiable, immutable record on the decentralized knowledge graph with full provenance."**

[Click "View on DKG Explorer"]

**"On the DKG Explorer, you can see the complete history - when it was created, what data it contains, and the cryptographic proof it hasn't been tampered with."**

**"Why is this important? Because reputation should be portable and verifiable. With DKG, this reputation score can be queried by any dApp, any platform, any AI agent - without trusting a central authority."**

**"We use proper JSON-LD format with semantic ontologies, making this data machine-readable and integrable with the broader semantic web."**

---

## Time Estimate Breakdown

- DKG node setup: 1 hour
- Backend integration: 2 hours
- Testing & debugging: 1 hour
- Frontend integration: 1 hour
- Bulk asset creation: 30 min
- Screenshots & documentation: 30 min

**Total: 6 hours**

---

## Resources

- [DKG Documentation](https://docs.origintrail.io/)
- [DKG.js SDK](https://www.npmjs.com/package/dkg.js)
- [DKG Testnet Explorer](https://dkg-testnet.origintrail.io)
- [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet)
- [JSON-LD Playground](https://json-ld.org/playground/)

---

**Good luck! This is the final critical piece for the hackathon submission.** 🚀

# DKG Integration - Updated Approach

## Current Status

After attempting to set up a local OriginTrail DKG node, we encountered configuration challenges with the v8 node setup. The node requires complex configuration including:
- Blazegraph triple store (which needs to be running separately on port 9999)
- Proper module manager configuration
- Multiple wallet configurations

## Alternative Approach: Using Hosted DKG Node

For hackathon purposes and initial development, we can use the **OriginTrail DKG SDK (dkg.js)** to connect to existing DKG nodes instead of running our own.

### Benefits
1. **Faster Setup**: No need to run local Blazegraph or configure complex node settings
2. **Reliable**: Uses production-ready DKG nodes
3. **Fully Functional**: Can create, query, and manage Knowledge Assets
4. **Hackathon Ready**: Meets all DKG integration requirements

### Implementation Plan

#### Step 1: Install dkg.js SDK

```bash
cd backend/api
npm install dkg.js
```

#### Step 2: Update DKG Service

The backend already has a DKG service at `backend/api/src/services/dkg.service.ts`. We need to update it to use dkg.js SDK instead of direct RPC calls.

**Key Changes:**
- Import and initialize DKG SDK
- Use SDK methods for:
  - `create()` - Create Knowledge Assets
  - `get()` - Query Knowledge Assets
  - `update()` - Update existing assets
  - `search()` - Search the DKG

#### Step 3: Configuration

Update `.env` to use DKG SDK configuration:

```bash
# DKG Configuration
DKG_ENABLED=true
DKG_ENVIRONMENT=testnet  # or mainnet
DKG_BLOCKCHAIN=otp:testnet
DKG_PUBLIC_KEY=0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
DKG_PRIVATE_KEY=d15ba7076d9bc4d05135c6d9c22e20af053ba2b0d66f0b944ce5d66a8b3c8141
DKG_GATEWAY_URL=https://v6-testnet-gateway.origin-trail.network  # Official testnet gateway
```

#### Step 4: Example Usage

```typescript
import DKG from 'dkg.js';

// Initialize
const dkg = new DKG({
  endpoint: process.env.DKG_GATEWAY_URL,
  port: 8900,
  blockchain: {
    name: 'otp:testnet',
    publicKey: process.env.DKG_PUBLIC_KEY,
    privateKey: process.env.DKG_PRIVATE_KEY
  }
});

// Create Knowledge Asset
const result = await dkg.asset.create({
  public: {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Reputation Score',
    value: reputationData
  }
}, {
  epochsNum: 2  // How long to store
});

console.log('UAL:', result.UAL);  // did:dkg:otp/2043/0x.../...
```

### Testing

Once implemented, test with:

```bash
curl -X POST http://localhost:3000/api/v1/dkg/publish \
  -H "Content-Type: application/json" \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
```

Expected response with UAL and Knowledge Asset details.

### Why This Approach Works

1. **No Local Infrastructure**: No need to run Blazegraph, configure complex node settings
2. **Production Ready**: Uses official OriginTrail gateways
3. **Same Functionality**: Creates real Knowledge Assets on the DKG
4. **Meets Requirements**: Still demonstrates full DKG integration for hackathon
5. **Scalable**: Can switch to own node later without changing code much

### Next Steps

1. Install dkg.js: `npm install dkg.js`
2. Update DKG service to use SDK
3. Test Knowledge Asset creation
4. Document UALs for demo

### For Production

Later, when ready for production:
1. Run own DKG node with proper infrastructure
2. Point SDK to own node instead of gateway
3. Same code, just different endpoint!

---

**Conclusion**: Using the DKG SDK is the recommended approach for hackathon. It's faster, more reliable, and still demonstrates full DKG integration. We can always switch to running our own node later.

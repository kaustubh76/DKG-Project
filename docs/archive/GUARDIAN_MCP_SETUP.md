# Guardian MCP Integration Setup

**Status**: ⚠️ Configuration Required

This guide explains how to configure Guardian MCP service to enable social graph PageRank analysis.

---

## Overview

The Guardian MCP (Model Context Protocol) service provides access to social graph data from:
- Twitter
- Reddit
- TikTok
- YouTube

This data powers the **PageRank** reputation scoring and graph-based Sybil detection.

---

## Current Status

✅ **Working Features** (Without Guardian MCP):
- Token Economics (TRAC Staking)
- On-chain Activity Analysis
- 7-Factor Sybil Detection
- x402 Micropayments
- DKG Knowledge Asset Storage
- Zero-Knowledge Proofs

⚠️ **Requires Guardian MCP**:
- Social Graph PageRank
- Cross-platform Social Analysis
- Graph-based Community Detection

---

## Configuration Steps

### 1. Obtain Guardian MCP Access

Contact the Guardian Agent team for:
- MCP endpoint URL
- API key for authentication
- Social platform credentials

### 2. Update Backend Environment

Edit `backend/api/.env`:

```bash
# Guardian MCP Configuration
GUARDIAN_MCP_ENDPOINT=https://guardian-mcp.example.com
GUARDIAN_API_KEY=your-api-key-here

# Social Platform API Keys (if required)
TWITTER_API_KEY=your-twitter-key
REDDIT_API_KEY=your-reddit-key
TIKTOK_API_KEY=your-tiktok-key
YOUTUBE_API_KEY=your-youtube-key
```

### 3. Restart Backend

```bash
cd backend/api
npm run dev
```

### 4. Test Guardian Connection

```bash
# Test Guardian MCP health
curl http://localhost:8000/api/v1/ingestion/stats

# Should return:
# {
#   "neo4jAvailable": true,
#   "totalNodes": 0,
#   "totalEdges": 0
# }
```

### 5. Ingest Social Graph Data

Via frontend UI:
1. Navigate to "Comprehensive Analysis" page
2. Click "Graph Analysis" tab
3. Click "Ingest Guardian Social Graph Data"
4. Should see: "✅ Ingested: X nodes, Y edges"

Or via API:
```bash
curl -X POST http://localhost:8000/api/v1/ingestion/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "platforms": ["twitter", "reddit", "tiktok", "youtube"],
    "limit": 1000,
    "mapToAddresses": true
  }'
```

---

## Architecture

### Data Flow

```
Social Platforms → Guardian MCP → Backend Ingestion Service
                                         ↓
                                   Neo4j Graph DB
                                         ↓
                                 PageRank Algorithm
                                         ↓
                             Reputation Score (0-1000)
                                         ↓
                                    DKG Storage
```

### Services Involved

1. **guardian-mcp.service.ts**: Fetches social graph from Guardian Agent
2. **graph-ingestion.service.ts**: Processes and stores data in Neo4j
3. **graphdb.service.ts**: Neo4j database interface
4. **pagerank.service.ts**: Calculates graph-based reputation
5. **comprehensive-reputation.service.ts**: Integrates all scoring factors

---

## Neo4j Database

Guardian data is stored in Neo4j graph database for PageRank calculation.

### Installation (if not installed)

**macOS:**
```bash
brew install neo4j
brew services start neo4j
```

**Linux:**
```bash
wget -O - https://debian.neo4j.com/neotechnology.gpg.key | sudo apt-key add -
echo 'deb https://debian.neo4j.com stable latest' | sudo tee /etc/apt/sources.list.d/neo4j.list
sudo apt-get update
sudo apt-get install neo4j
sudo systemctl start neo4j
```

### Configuration

Edit `backend/api/.env`:

```bash
# Neo4j Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your-secure-password
```

Access Neo4j Browser: http://localhost:7474

---

## Testing PageRank

Once Guardian MCP is configured:

### 1. Ingest Data
```bash
curl -X POST http://localhost:8000/api/v1/ingestion/ingest \
  -H "Content-Type: application/json" \
  -d '{"platforms": ["twitter"], "limit": 100}'
```

### 2. Calculate PageRank
```bash
curl -X POST http://localhost:8000/api/v1/reputation/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0xYourAddress",
    "useGuardianData": true,
    "calculatePageRank": true
  }'
```

### 3. Check Results
Response should include:
```json
{
  "finalScore": 750,
  "pagerankScore": 450,
  "socialScore": 200,
  "dataSourcesUsed": ["Guardian MCP", "PageRank Algorithm", "Social Graph"]
}
```

---

## Troubleshooting

### Error: "Guardian MCP service unavailable"

**Cause**: Backend cannot connect to Guardian MCP endpoint

**Solution**:
1. Verify `GUARDIAN_MCP_ENDPOINT` in `.env`
2. Check API key is valid
3. Ensure network connectivity
4. Check Guardian MCP service is running

### Error: "no edge defined"

**Cause**: No social graph edges in Neo4j database

**Solution**:
1. Run data ingestion first (see step 5 above)
2. Verify Neo4j is running: `http://localhost:7474`
3. Check ingestion stats: `GET /api/v1/ingestion/stats`

### Low PageRank Scores

**Cause**: Insufficient graph data

**Solution**:
1. Increase ingestion limit (e.g., 1000+ nodes)
2. Include all platforms: `["twitter", "reddit", "tiktok", "youtube"]`
3. Enable address mapping: `"mapToAddresses": true`

---

## Production Considerations

### Rate Limiting

Guardian MCP may have rate limits. Configure in `backend/api/.env`:

```bash
GUARDIAN_RATE_LIMIT=100  # requests per minute
GUARDIAN_BATCH_SIZE=50   # nodes per batch
```

### Caching

PageRank calculations are cached for 5 minutes by default.

Adjust in `comprehensive-reputation.service.ts`:
```typescript
private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
```

### Cost Optimization

- Store only top 100 scores to DKG (reduces gas costs)
- Run batch calculations for multiple addresses
- Use incremental ingestion (update only new data)

---

## Alternative: Manual Social Graph Data

If Guardian MCP is not available, you can manually create social graph data:

### 1. Prepare CSV Data

Create `social_graph.csv`:
```csv
user_id,platform,eth_address,followers,following
alice_twitter,twitter,0x123...,1000,500
bob_reddit,reddit,0x456...,2000,300
```

### 2. Import to Neo4j

```cypher
LOAD CSV WITH HEADERS FROM 'file:///social_graph.csv' AS row
CREATE (u:User {
  id: row.user_id,
  platform: row.platform,
  eth_address: row.eth_address,
  follower_count: toInteger(row.followers),
  following_count: toInteger(row.following)
})
```

### 3. Create Edges

```cypher
// Example: Create follow relationships
MATCH (a:User), (b:User)
WHERE a.user_id IN ['alice_twitter'] AND b.user_id IN ['bob_reddit']
CREATE (a)-[:FOLLOWS]->(b)
```

---

## Status Check

Run this command to check Guardian MCP integration status:

```bash
curl http://localhost:8000/api/v1/ingestion/stats
```

**Expected Response (Configured)**:
```json
{
  "neo4jAvailable": true,
  "totalNodes": 1000,
  "totalEdges": 4000,
  "platforms": ["twitter", "reddit", "tiktok", "youtube"],
  "nodesWithAddresses": 500,
  "nodesWithStake": 50,
  "lastIngestion": "2025-11-27T12:00:00.000Z"
}
```

**Response (Not Configured)**:
```json
{
  "neo4jAvailable": false,
  "totalNodes": 0,
  "totalEdges": 0,
  "platforms": []
}
```

---

## Support

For Guardian MCP access or issues:
- Guardian Agent Documentation: [Link TBD]
- Discord: [Link TBD]
- Email: [Contact TBD]

---

**Last Updated**: 2025-11-27
**Status**: Awaiting Guardian MCP Configuration

# Guardian Agent Knowledge Base - DKG Access Guide

**Discovery**: Based on hackathon documentation, Guardian Agent data is **already published on the OriginTrail DKG**!

---

## 🎯 Key Insight

**You DON'T need separate Guardian MCP credentials!**

The Guardian Agent social network dataset is:
- ✅ Already published on the OriginTrail DKG
- ✅ Accessible via DKG Edge Node SPARQL queries
- ✅ Available to all hackathon participants

From the hackathon docs:
> "A real-world social network dataset is available, derived from Umanitek's Guardian Agent knowledge base on the DKG... you can load directly into an Edge Node or query via the DKG API."

---

## 📖 What is the Guardian Agent Dataset?

**Content**:
- Twitter, Reddit, TikTok, and YouTube data
- User accounts and relationships
- Content items and interactions
- Trust assertions between users
- Potentially: harmful content flags (from Umanitek's Guardian AI)

**Format**: JSON-LD / RDF triples (DKG-compatible)

**Purpose**: Real-world social graph for testing reputation algorithms

---

## 🔍 How to Access

### Option 1: Query via DKG API (Recommended)

The Guardian dataset has a **Universal Asset Locator (UAL)** on the DKG.

**Steps**:

1. **Find the Guardian UAL** (check hackathon Discord/docs)
   ```bash
   # The UAL will look something like:
   # did:dkg:otp/2043/0x1234.../0xabcd...
   ```

2. **Query using DKG.js SDK**:
   ```typescript
   import DKG from 'dkg.js';

   const dkg = new DKG({ environment: 'testnet', ... });

   // Get Guardian knowledge asset
   const guardianData = await dkg.asset.get(GUARDIAN_UAL);

   // Or search for it
   const results = await dkg.asset.search({
     query: 'Guardian Agent social network',
     resultType: 'entities'
   });
   ```

3. **Run SPARQL Query**:
   ```typescript
   const sparqlQuery = `
     PREFIX schema: <https://schema.org/>

     SELECT ?user ?follower ?platform
     WHERE {
       ?user schema:accountName ?name .
       ?user schema:follows ?follower .
       ?user schema:platform ?platform .
     }
     LIMIT 1000
   `;

   const socialGraph = await dkg.graph.query(guardianUAL, {
     query: sparqlQuery,
     type: 'construct'
   });
   ```

### Option 2: DKG Edge Node Web UI

1. **Access DKG Edge Node**: http://localhost:8200 (or hosted gateway)
2. **Search for "Guardian Agent"** or "Umanitek"
3. **Explore Knowledge Assets** visually
4. **Export data** in JSON-LD format

### Option 3: Public DKG Gateway

```bash
# Query public OriginTrail gateway
curl "https://v6-dkg-testnet.origin-trail.network/assets/search?query=Guardian"
```

---

## 🚀 Implementation for Your Project

### Step 1: Find Guardian UAL

**Check these sources** (in order):

1. **Hackathon Discord**:
   - Look in `#hackathon-challenge-3` channel
   - Ask: "What is the UAL for Guardian Agent knowledge base?"

2. **Hackathon Documentation**:
   - Check the "more info here" link from the docs
   - UAL should be provided in challenge materials

3. **DKG Explorer**:
   - Search: https://dkg.origintrail.io/explore
   - Query: "Guardian Agent" or "Umanitek"

4. **DKG Testnet Gateway**:
   ```bash
   curl "https://v6-dkg-testnet.origin-trail.network/assets/search?query=Guardian"
   ```

### Step 2: Add UAL to Your .env

```bash
# backend/api/.env
GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:otp/2043/0x.../0x...
```

### Step 3: Query Guardian Data

Your `dkg.service.ts` already has DKG integration! Add this method:

```typescript
/**
 * Query Guardian Agent social graph from DKG
 */
async queryGuardianSocialGraph(options: {
  platforms?: string[];
  limit?: number;
}): Promise<{
  nodes: SocialGraphNode[];
  edges: SocialGraphEdge[];
}> {
  const guardianUAL = process.env.GUARDIAN_KNOWLEDGE_BASE_UAL;

  if (!guardianUAL) {
    throw new Error('Guardian UAL not configured');
  }

  // Get Guardian asset
  const asset = await this.dkg.asset.get(guardianUAL);

  // Parse social graph from JSON-LD
  const nodes = this.parseNodesFromAsset(asset);
  const edges = this.parseEdgesFromAsset(asset);

  return { nodes, edges };
}
```

### Step 4: Update Guardian MCP Service

Instead of calling external API, query DKG:

```typescript
async fetchSocialGraph(options: { ... }): Promise<GuardianDataset> {
  try {
    // Query DKG instead of external MCP
    const { nodes, edges } = await dkgService.queryGuardianSocialGraph(options);

    return {
      nodes,
      edges,
      metadata: {
        totalNodes: nodes.length,
        totalEdges: edges.length,
        platforms: [...new Set(nodes.map(n => n.platform))],
        lastUpdated: new Date().toISOString()
      }
    };
  } catch (error) {
    logger.error('Error fetching from DKG:', error);
    throw new Error(`Guardian data unavailable: ${error.message}`);
  }
}
```

---

## 📊 Expected Data Structure

Based on DKG standards (JSON-LD with schema.org):

```json
{
  "@context": "https://schema.org/",
  "@graph": [
    {
      "@type": "Person",
      "@id": "twitter_user_12345",
      "accountName": "user123",
      "identifier": "12345",
      "platform": "twitter",
      "followerCount": 1000,
      "followingCount": 500,
      "knows": [
        { "@id": "twitter_user_67890" }
      ]
    },
    {
      "@type": "SocialMediaPosting",
      "@id": "tweet_98765",
      "author": { "@id": "twitter_user_12345" },
      "datePublished": "2025-01-01",
      "text": "Example tweet content"
    }
  ]
}
```

---

## 🔧 SPARQL Query Examples

### Get All Users by Platform

```sparql
PREFIX schema: <https://schema.org/>

SELECT ?user ?name ?platform ?followers
WHERE {
  ?user a schema:Person .
  ?user schema:accountName ?name .
  ?user schema:platform ?platform .
  ?user schema:followerCount ?followers .

  FILTER(?platform = "twitter")
}
ORDER BY DESC(?followers)
LIMIT 100
```

### Get Social Connections (Edges)

```sparql
PREFIX schema: <https://schema.org/>

SELECT ?source ?target ?type
WHERE {
  ?source schema:knows ?target .
  ?source schema:accountName ?sourceName .
  ?target schema:accountName ?targetName .

  BIND("follows" AS ?type)
}
LIMIT 1000
```

### Get Content and Interactions

```sparql
PREFIX schema: <https://schema.org/>

SELECT ?post ?author ?content ?likes
WHERE {
  ?post a schema:SocialMediaPosting .
  ?post schema:author ?author .
  ?post schema:text ?content .

  OPTIONAL { ?post schema:interactionStatistic ?likes }
}
LIMIT 500
```

---

## 🎯 Action Items

### Immediate (Within 1 Hour)

1. **Find Guardian UAL**:
   - Check hackathon Discord (#hackathon-support)
   - Message: "What is the UAL for Guardian Agent knowledge base?"

2. **Test DKG Connection**:
   ```bash
   # Verify your DKG node is working
   curl http://localhost:8200/node/info

   # Or use testnet gateway
   curl https://v6-dkg-testnet.origin-trail.network/node/info
   ```

3. **Add UAL to .env**:
   ```bash
   echo "GUARDIAN_KNOWLEDGE_BASE_UAL=did:dkg:..." >> backend/api/.env
   ```

### Next Steps (After Getting UAL)

4. **Query Guardian Data**:
   - Test retrieving the asset
   - Parse social graph structure
   - Verify data format matches expectations

5. **Integrate with Existing Code**:
   - Update `guardian-mcp.service.ts` to use DKG queries
   - Keep existing architecture (nodes/edges format)
   - Remove external API calls

6. **Test PageRank**:
   - Ingest Guardian data into Neo4j
   - Run PageRank algorithm
   - Verify comprehensive analysis page works

---

## 💡 Alternative: If UAL Not Available

If Guardian UAL is not publicly shared, you have options:

### Option A: Search DKG for Social Data

```bash
# Search for any social network datasets
curl -X POST https://v6-dkg-testnet.origin-trail.network/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "social network OR twitter OR reddit",
    "resultType": "assets"
  }'
```

### Option B: Create Your Own Sample Dataset

If Guardian data is restricted, you can:

1. Create a small sample social graph
2. Publish it to the DKG yourself
3. Use that for the demo
4. Clearly label it as "sample dataset for demonstration"

**Note**: This is less ideal than using real Guardian data, but still demonstrates DKG integration.

---

## 📚 DKG Resources

- **DKG Documentation**: https://docs.origintrail.io/
- **DKG.js SDK**: https://github.com/OriginTrail/dkg.js
- **DKG Explorer**: https://dkg.origintrail.io/explore
- **Testnet Gateway**: https://v6-dkg-testnet.origin-trail.network
- **SPARQL Tutorial**: https://www.w3.org/TR/sparql11-query/

---

## 🔗 Next Steps

1. **Join OriginTrail Discord**: https://discord.gg/origintrail
2. **Ask in #hackathon-support**:
   > "Hi! For Challenge 3, I need the UAL for Guardian Agent knowledge base. Where can I find it?"

3. **Check Your DKG Node**:
   ```bash
   # If running locally
   curl http://localhost:8200/node/info
   ```

4. **Test Query** (once you have UAL):
   ```bash
   curl "https://v6-dkg-testnet.origin-trail.network/assets/get?ual=YOUR_UAL"
   ```

---

## Summary

**Key Takeaway**: You DON'T need separate Guardian MCP API credentials. The Guardian Agent dataset is **already on the DKG** and accessible via:

1. ✅ DKG.js SDK queries
2. ✅ SPARQL queries
3. ✅ DKG Edge Node web UI
4. ✅ Public DKG gateway

**Action Required**: Find the Guardian UAL (ask in Discord) and add it to your `.env` file.

---

**Status**: Waiting for Guardian UAL from hackathon organizers
**ETA**: Should be available immediately (check Discord)
**Confidence**: 99% - This is the correct approach per hackathon docs

**Last Updated**: 2025-11-27

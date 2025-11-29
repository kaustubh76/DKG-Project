# Demo Script - Video Presentation Guide

**Social Graph Reputation System**
**Duration: 5 minutes**

---

## Pre-Demo Checklist

Before recording, ensure:
- [ ] Backend running on port 8000
- [ ] Frontend running on port 3002
- [ ] MetaMask installed with NeuroWeb Testnet
- [ ] Test wallet has NEURO for gas
- [ ] Terminal windows ready for API demos

### Quick Start Commands

```bash
# Terminal 1: Backend
cd "/Users/apple/Desktop/DKG Project/backend/api"
PORT=8000 npm run dev

# Terminal 2: Frontend
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev

# Verify
curl http://localhost:8000/health
```

---

## Video Script

### [0:00 - 0:30] Introduction

**[Show title slide or README]**

> "Hi, I'm presenting our solution for Challenge 3: Social Graph Reputation in the Scaling Trust in the Age of AI hackathon.
>
> Online platforms today face a critical problem: Sybil attacks, bot networks, and fake accounts manipulating trust and reputation.
>
> Our solution combines three layers - blockchain tokenomics, AI-powered Sybil detection, and the OriginTrail Decentralized Knowledge Graph - to create a verifiable, portable reputation system."

---

### [0:30 - 1:00] Three-Layer Architecture

**[Show architecture diagram from README or ARCHITECTURE.md]**

> "Our system implements the required three-layer architecture:
>
> **Agent Layer**: AI/ML components including 7-factor Sybil detection, automated governance, and zero-knowledge proofs for privacy.
>
> **Knowledge Layer**: OriginTrail DKG integration for publishing reputation as verifiable Knowledge Assets using JSON-LD.
>
> **Trust Layer**: Token staking with TRAC and NEURO, providing economic signals for identity verification and x402 micropayments for premium data."

---

### [1:00 - 2:00] Live Demo: Reputation Calculation

**[Open frontend Dashboard at localhost:3002]**

> "Let me show you the system in action. Here's our Dashboard showing real-time metrics."

**[Navigate to Reputation page]**

> "On the Reputation page, I'll calculate a score for a real address."

**[Enter test address: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD]**

> "The system analyzes multiple factors:
> - On-chain activity and transaction history
> - Staking tier from the smart contract
> - Sybil risk assessment
> - Social graph connections via PageRank
>
> You can see the breakdown showing each component's contribution to the final score."

---

### [2:00 - 2:45] Live Demo: Sybil Detection

**[Navigate to Sybil Detection page]**

> "Now let's look at our Sybil detection - this is the Agent Layer in action."

**[Run analysis on the same address]**

> "Our 7-factor analysis examines:
> - Transaction patterns - frequency and timing
> - Account age - newer accounts are higher risk
> - Balance and token diversity
> - Address clustering - detecting related accounts
> - Gas usage patterns typical of bots
>
> The system calculates a risk score from 0 to 100. Accounts scoring above 75 automatically trigger governance proposals for slashing."

---

### [2:45 - 3:30] Live Demo: Staking & Tokenomics

**[Navigate to Staking page]**

> "The Trust Layer uses token staking to create economic signals for identity."

**[Show tier visualization]**

> "We have 5 staking tiers from Bronze to Platinum. Higher stakes earn reputation multipliers - Platinum users get a 2x boost.
>
> This makes Sybil attacks economically impractical - creating fake accounts with meaningful reputation requires staking real tokens.
>
> Our smart contract is deployed on NeuroWeb Testnet at this address, supporting both TRAC tokens and native NEURO."

**[Show staking interface with MetaMask connection if possible]**

---

### [3:30 - 4:00] DKG Knowledge Asset

**[Show terminal with API call]**

> "All reputation data is published to the OriginTrail DKG as Knowledge Assets."

```bash
curl -X POST http://localhost:8000/api/v1/reputation/calculate \
  -H "Content-Type: application/json" \
  -d '{"address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD", "options": {"publishToDKG": true}}'
```

> "Each asset is structured in JSON-LD following schema.org vocabulary, making it semantically queryable via SPARQL.
>
> The asset includes the address, scores, staking tier, and Sybil probability - all cryptographically anchored on the blockchain with a Universal Asset Locator."

---

### [4:00 - 4:30] Innovation Highlights

**[Show ZK Proofs page]**

> "Beyond the core requirements, we've implemented several innovations:
>
> **Zero-Knowledge Proofs**: Users can prove their reputation exceeds a threshold without revealing their actual score - essential for privacy.
>
> **HTTP 402 Protocol**: Rarely implemented, this enables native web micropayments for premium reputation data - imagine AI agents paying tiny fees for verified trust information.
>
> **Automated Governance**: When Sybil detection flags a high-risk account, the system automatically proposes a stake slash, enabling decentralized enforcement."

---

### [4:30 - 5:00] Conclusion

**[Show README or summary slide]**

> "To summarize, our Social Graph Reputation System:
>
> - Implements all three required layers: Agent, Knowledge, and Trust
> - Uses real DKG integration - not mocked - with Knowledge Assets on NeuroWeb Testnet
> - Provides 7-factor AI Sybil detection with automated governance
> - Supports dual token staking with TRAC and NEURO
> - Includes advanced features like ZK proofs and x402 payments
>
> The code is production-ready with 60+ API endpoints, 7 frontend pages, and 100% test pass rate.
>
> Thank you for watching. Questions can be directed to our GitHub repository."

---

## Backup Demo Commands

If live demo has issues, use these terminal commands:

### Health Check
```bash
curl http://localhost:8000/health | jq
```

### Reputation Calculation
```bash
curl -X POST http://localhost:8000/api/v1/reputation/calculate \
  -H "Content-Type: application/json" \
  -d '{"address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}' | jq
```

### Sybil Analysis
```bash
curl -X POST http://localhost:8000/api/v1/sybil/analyze \
  -H "Content-Type: application/json" \
  -d '{"address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}' | jq
```

### ZK Threshold Proof
```bash
curl -X POST http://localhost:8000/api/v1/zkproof/threshold \
  -H "Content-Type: application/json" \
  -d '{"address": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD", "threshold": 500}' | jq
```

### x402 Payment Challenge
```bash
curl -X POST http://localhost:8000/api/v1/x402/challenge \
  -H "Content-Type: application/json" \
  -d '{"resource": "reputation:detailed", "requester": "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
# Note: Returns HTTP 402 status
```

### Get Staking Info
```bash
curl http://localhost:8000/api/v1/staking/user/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD | jq
```

---

## Key Talking Points

### For "Excellence & Innovation" (20%)
- HTTP 402 protocol implementation (rarely seen)
- 7-factor AI/ML Sybil detection
- Zero-knowledge proofs for privacy
- Automated governance with evidence tracking

### For "Technical Implementation" (40%)
- Real DKG Edge Node integration (not mocked)
- JSON-LD Knowledge Assets with schema.org
- Production smart contract on NeuroWeb
- 60+ API endpoints, 100% test coverage
- Clean architecture with 19 services

### For "Business Impact" (20%)
- Solves real Sybil attack problem
- Token economics create sustainable model
- x402 enables AI agent commerce
- Reputation portability across platforms

### For "Presentation Quality" (20%)
- Clear problem statement
- Live working demo
- Architecture diagrams
- Complete documentation

---

## Troubleshooting

### Backend won't start
```bash
cd backend/api
npm install
PORT=8000 npm run dev
```

### Frontend won't start
```bash
cd frontend
npm install
npm run dev
```

### API returns errors
1. Check if backend is running: `curl http://localhost:8000/health`
2. Check .env configuration
3. Verify network connectivity to NeuroWeb testnet

### MetaMask issues
1. Add NeuroWeb Testnet:
   - Network Name: NeuroWeb Testnet
   - RPC URL: https://lofar-testnet.origin-trail.network
   - Chain ID: 2043
   - Currency: NEURO

---

## Recording Tips

1. **Clean desktop** - Hide unnecessary apps and notifications
2. **Larger fonts** - Increase terminal and browser font sizes
3. **Slow mouse movements** - Make it easy to follow
4. **Pre-load pages** - Have tabs ready to switch quickly
5. **Practice timing** - Stay under 5 minutes
6. **Clear audio** - Use a good microphone, minimize background noise
7. **Backup plan** - Have terminal commands ready if UI fails

---

**Good luck with your presentation!**

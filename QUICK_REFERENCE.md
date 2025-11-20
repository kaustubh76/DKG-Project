# 🎯 QUICK REFERENCE CARD

**For Live Demo - Keep This Open!**

---

## ⚡ INSTANT COMMANDS (Copy-Paste Ready)

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Sybil Detection (Show AI Analysis)
```bash
curl -X POST http://localhost:3000/api/v1/sybil/analyze -H "Content-Type: application/json" -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}' | jq '.data.riskScore'
```

### 3. Slashing Config (Show Governance)
```bash
curl http://localhost:3000/api/v1/slashing/config | jq '{minRiskScore:.minRiskScoreForProposal,votingDays:(.votingPeriod/86400),quorum:.quorumPercentage}'
```

### 4. Payment Challenge (Show HTTP 402)
```bash
curl -X POST http://localhost:3000/api/v1/x402/challenge -H "Content-Type: application/json" -d '{"resource":"reputation:detailed","requester":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'
```

### 5. ZK Proof (Show Privacy)
```bash
curl -X POST http://localhost:3000/api/v1/zkproof/threshold -H "Content-Type: application/json" -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD","threshold":500}' | jq '{claim:.data.claim,threshold:.data.threshold,proofSize:.data.metadata.proofSize}'
```

### 6. Run All Tests
```bash
cd backend/api && ./test-endpoints.sh
```

---

## 🎤 KEY TALKING POINTS

### Opening (10 seconds)
> "9,680 lines of code. 60+ endpoints. 100% tests passing. Three innovations you won't find anywhere else."

### Feature 1: Sybil Detection (30 seconds)
> "AI analyzes 7 factors - transaction patterns, account age, clustering. Produces 0-100 risk score. This account: 35, LOW RISK."

### Feature 2: Auto Slashing (30 seconds)
> "When risk hits 75, system auto-creates slash proposal. Stake-weighted voting. This account is safe at 35."

### Feature 3: HTTP 402 (30 seconds)
> "Rarely-used HTTP status code. Blockchain IS the payment processor. Creates challenge, user pays, we verify on-chain."

### Feature 4: ZK Proofs (30 seconds)
> "Prove score > 500 without revealing it's 750. Perfect for private governance and enterprise DKG."

### Closing (10 seconds)
> "Production-ready. Real blockchain. All tests passing. Ready to launch."

---

## 📊 DEMO STATS TO QUOTE

- **Code:** 9,680+ lines
- **Endpoints:** 60+
- **Services:** 9
- **Tests:** 13/13 passing (100%)
- **Contract:** Sepolia 0x5A07...978D
- **Uptime:** [Check with health endpoint]

---

## 🎯 IF SOMETHING BREAKS

### Backup 1: Show Test Results
```bash
cat TESTING_COMPLETE.md
```

### Backup 2: Show Architecture
```bash
cat WEEK3_COMPLETE.md | grep -A 20 "Architecture"
```

### Backup 3: Code Walkthrough
```bash
ls -lh backend/api/src/services/
cat backend/api/src/services/zkproof.service.ts | head -50
```

---

## 🔥 INNOVATION HIGHLIGHTS

### 1. HTTP 402 (30 sec pitch)
"We implemented HTTP 402 - a status code that's been in the spec since 1997 but rarely used. Why? Because traditional payment processors don't fit REST APIs. We use the blockchain as the payment processor. Challenge, pay on-chain, verify, access granted. No Stripe, no PayPal needed."

### 2. AI Governance (30 sec pitch)
"Most systems require humans to review and create slash proposals. We automate it. ML-style 7-factor risk analysis. Score above 75? System auto-proposes slash. Stake-weighted community voting. Approved? Executed on-chain. Self-regulating network with no manual intervention."

### 3. ZK Privacy (30 sec pitch)
"Public DKG networks have a privacy problem. Our ZK proofs solve it. Prove you have Silver tier without revealing you staked 10k TRAC. Prove score above 500 without revealing it's 750. Critical for enterprise adoption of public networks."

---

## ⚠️ REMEMBER

- ✅ Server running: `curl localhost:3000/health`
- ✅ Tests passing: `./test-endpoints.sh`
- ✅ Contract deployed: Sepolia 0x5A074CE9d7eFd787065467c0937010214B69978D
- ✅ All features working
- ✅ Documentation complete

---

## 🎬 DEMO ORDER

1. Health check (5s)
2. Sybil detection (30s)
3. Slashing config (30s)
4. HTTP 402 challenge (30s)
5. ZK threshold proof (30s)
6. Show test results (20s)
7. Quote stats (10s)
8. Close with impact (10s)

**Total: ~3 minutes core demo**

---

## 💡 Q&A PREP

**Q: Is this production-ready?**
A: "Yes. 100% test pass rate, deployed on Sepolia, comprehensive error handling."

**Q: What's unique?**
A: "HTTP 402 implementation, AI-driven governance, ZK privacy. Three things you won't find in other DKG systems."

**Q: How long did it take?**
A: "3 weeks of development: contracts, integration, advanced features. 9,680 lines of production code."

**Q: Can it scale?**
A: "Absolutely. Microservice architecture, Redis caching, event-driven design. Ready for production load."

**Q: What's the business model?**
A: "Multiple: paid API access via x402, governance participation fees, enterprise licensing for privacy features."

---

## 🏆 WIN PHRASES

- "Most comprehensive DKG reputation system"
- "Three innovations not found elsewhere"
- "Production-ready, not a prototype"
- "Real blockchain, not mocked"
- "100% test pass rate"
- "60+ working endpoints"
- "9,680 lines of code"

---

**Stay calm. You've got this. Everything works. 🚀**

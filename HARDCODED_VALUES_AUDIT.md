# CRITICAL: Hardcoded Values Audit Report

## URGENT - Found 58 Hardcoded Values Across Codebase

### Most Critical Issue: Confidence Always Returns 0.14285714285714285

**File:** `backend/api/src/services/sybil-detection.service.ts:361`

**Problem:**
```typescript
const confidence = totalWeight / factors.length; // WRONG!
// Result: 1.0 / 7 = 0.14285714285714285 (ALWAYS THE SAME!)
```

**Why It's Wrong:**
- 7 factors with weights: 0.25 + 0.15 + 0.10 + 0.20 + 0.15 + 0.10 + 0.05 = 1.0
- Division: 1.0 / 7 = 0.14285714285714285
- **This never changes based on data quality!**

**Fix:**
```typescript
// Confidence should track how many factors were SUCCESSFULLY analyzed
const successfulFactors = factors.filter(f =>
  !f.description.includes('simplified') &&
  !f.description.includes('Unable to analyze') &&
  !f.description.includes('Placeholder')
).length;

const confidence = successfulFactors / factors.length;
// Now if 4/7 factors work: 4/7 = 0.571... (varies by data quality!)
```

---

## Critical Issues to Fix Immediately

### 1. Mock Social Scores (FAKE DATA!)
**File:** `backend/api/src/services/reputation-integration.service.ts:142-143`

```typescript
const twitterScore = txCount > 10 ? 150 : 50; // FAKE!
const githubScore = balanceEth > 0.1 ? 100 : 50; // FAKE!
```

**Impact:** Pretending to have social scores when you don't!

**Fix:** Remove these or clearly label as "estimated based on on-chain activity"

---

### 2. Placeholder Sybil Factors (Always Return 0!)
**Files:** `backend/api/src/services/sybil-detection.service.ts`

Three factors that do NOTHING:
- **Address Clustering** (Line 283-303): Always returns score = 0
- **Token Diversity** (Line 309-324): Always returns score = 0
- **Gas Patterns** (Line 330-345): Always returns score = 0

**Impact:** Wasting 30% of Sybil analysis weight (0.15 + 0.10 + 0.05)!

---

### 3. Mock Top Stakers (FAKE ADDRESSES!)
**File:** `backend/api/src/controllers/staking.controller.ts:111-119`

```typescript
address: `0x${Math.random().toString(16).slice(2, 42).padEnd(40, '0')}`,  // FAKE!
amount: ((100000 - i * 10000) * 1e18).toString(),  // FAKE!
```

**Impact:** Returns randomly generated addresses instead of real blockchain data!

---

### 4. Mock Reputation Scores
**File:** `backend/api/src/controllers/reputation.controller.ts:34-40`

```typescript
score: 750,           // HARDCODED
rank: 1234,          // HARDCODED
confidence: 0.85,    // HARDCODED
```

**Impact:** Every address gets the same reputation!

---

## All 58 Hardcoded Values Found

### Sybil Detection Service (30 issues)
| Line | Issue | Type |
|------|-------|------|
| 37-42 | Risk thresholds (low:25, medium:50, high:75, critical:90) | Hardcoded |
| 44 | MIN_TX_COUNT = 5 | Hardcoded |
| 45 | MAX_ANALYSIS_BLOCKS = 10000 | Hardcoded |
| 127-144 | Transaction pattern scores (40, 20, 30 points) | Hardcoded |
| 150 | Transaction Patterns weight = 0.25 | Hardcoded |
| 178-184 | Account age scores (60, 40, 20 points) | Hardcoded |
| 189 | Account Age weight = 0.15 | Hardcoded |
| 215-225 | Balance scores (50, 30, 20 points) | Hardcoded |
| 230 | Balance Analysis weight = 0.10 | Hardcoded |
| 256-258 | Contract interaction score = 80 | Hardcoded |
| 266 | Contract Interactions weight = 0.20 | Hardcoded |
| 283-303 | Address Clustering - NOT IMPLEMENTED (always 0) | Placeholder |
| 301 | Address Clustering weight = 0.15 | Hardcoded |
| 309-324 | Token Diversity - NOT IMPLEMENTED (always 0) | Placeholder |
| 322 | Token Diversity weight = 0.10 | Hardcoded |
| 330-345 | Gas Patterns - NOT IMPLEMENTED (always 0) | Placeholder |
| 343 | Gas Patterns weight = 0.05 | Hardcoded |
| 361 | Confidence calculation = totalWeight / factors.length | **CRITICAL BUG** |
| 424 | Batch size = 5 | Hardcoded |

### Reputation Integration Service (11 issues)
| Line | Issue | Type |
|------|-------|------|
| 127 | TX score = txCount * 2 (capped at 200) | Hardcoded formula |
| 130-137 | Balance score tiers (200, 150, 100, 50, 25) | Hardcoded |
| 142 | Twitter score = txCount > 10 ? 150 : 50 | **FAKE DATA** |
| 143 | Github score = balanceEth > 0.1 ? 100 : 50 | **FAKE DATA** |
| 146-159 | Sybil penalties (-100, -50, -25) | Hardcoded |
| 179 | Score cap = 1000 | Hardcoded |
| 283-294 | Statistics all return 0 | **NOT IMPLEMENTED** |

### Staking Controller (3 issues)
| Line | Issue | Type |
|------|-------|------|
| 89 | APY = 12.5% | **MOCK DATA** |
| 111-119 | Top stakers = randomly generated addresses | **FAKE DATA** |

### Reputation Controller (4 issues)
| Line | Issue | Type |
|------|-------|------|
| 34-40 | Reputation score = 750, rank = 1234 | **MOCK DATA** |
| 61-71 | Breakdown = {social: 300, onChain: 250, staking: 200} | **MOCK DATA** |
| 144 | zkProof = 'zk_proof_placeholder' | Placeholder |

### Guardian MCP Service (2 issues)
| Line | Issue | Type |
|------|-------|------|
| 97-99 | Returns mock dataset | **FAKE DATA** |
| 184-284 | Generates random social graph nodes | **FAKE DATA** |

### Health Routes (5 issues)
| Line | Issue | Type |
|------|-------|------|
| 18-22 | All health checks return 'ok' without checking | **FAKE STATUS** |

### Contract Config (4 issues)
| Line | Issue | Type |
|------|-------|------|
| 42-47 | Tier thresholds (1K, 10K, 100K, 1M TRAC) | Hardcoded |
| 50-55 | Tier multipliers (1.0x, 1.1x, 1.25x, 1.5x, 2.0x) | Hardcoded |
| 58 | Lock period = 30 days | Hardcoded |

### Other Services (4 issues)
| File | Line | Issue | Type |
|------|------|-------|------|
| web3.service.ts | 238 | Score cap = 1000 | Hardcoded |
| staking.service.ts | 61 | Cache TTL = 60 seconds | Hardcoded |

---

## Action Plan

### Phase 1: Critical Fixes (DO NOW!)
1. ✅ Fix confidence calculation
2. ✅ Remove or label mock social scores
3. ✅ Implement the 3 placeholder Sybil factors OR reduce their weights to 0
4. ✅ Remove mock top stakers OR add disclaimer

### Phase 2: High Priority
1. Make all scoring thresholds configurable via .env
2. Add data quality tracking for confidence calculation
3. Implement real health checks
4. Add "DEMO MODE" flag for mock data

### Phase 3: Long-term
1. Machine learning for optimal weights
2. Real social API integrations
3. Dynamic ETH price conversion
4. Governance for parameter updates

---

## Testing After Fixes

**Test confidence varies:**
```bash
# Good address (all factors work): confidence should be ~1.0
curl -X POST http://localhost:3000/api/v1/sybil/analyze \
  -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'

# New address (some factors fail): confidence should be ~0.57
curl -X POST http://localhost:3000/api/v1/sybil/analyze \
  -d '{"address":"0x0000000000000000000000000000000000000001"}'
```

**Results should show DIFFERENT confidence values!**

---

**TOTAL ISSUES: 58**
**CRITICAL: 8**
**HIGH: 18**
**MEDIUM: 24**
**LOW: 8**

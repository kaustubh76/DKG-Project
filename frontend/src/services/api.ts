import axios from 'axios'

// Use environment variable or default to backend port 3000
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'
const API_ROOT_URL = API_BASE_URL.replace('/api/v1', '')

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Separate instance for root-level endpoints (like /health)
const rootApi = axios.create({
  baseURL: API_ROOT_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Reputation API
export const reputationApi = {
  // Calculate reputation for an address (this is the working endpoint)
  getScore: (address: string) =>
    api.post(`/reputation/calculate`, { address }),

  // Get historical data (uses DID/address parameter)
  getHistory: (address: string) =>
    api.get(`/reputation/history/${address}`),

  // Get leaderboard
  getTopUsers: (limit: number = 10) =>
    api.get(`/reputation/leaderboard?limit=${limit}`),

  // Get reputation statistics
  getStats: () =>
    api.get(`/reputation/stats`),

  // Batch calculate
  batchCalculate: (addresses: string[]) =>
    api.post('/reputation/batch', { addresses }),

  // Check if needs update
  needsUpdate: (address: string, maxAge: number = 86400) =>
    api.get(`/reputation/${address}/needs-update?maxAge=${maxAge}`),
}

// Sybil Detection API
export const sybilApi = {
  analyze: (address: string) =>
    api.post('/sybil/analyze', { address }),

  analyzeBatch: (addresses: string[]) =>
    api.post('/sybil/batch', { addresses }),

  getReport: (address: string) =>
    api.get(`/sybil/report/${address}`),

  getRiskAccounts: (threshold: number = 70) =>
    api.get(`/sybil/high-risk?threshold=${threshold}`),
}

// Slashing API
export const slashingApi = {
  getConfig: () =>
    api.get('/slashing/config'),

  getStats: () =>
    api.get('/slashing/stats'),

  listProposals: () =>
    api.get('/slashing/proposals'),

  getProposal: (id: string) =>
    api.get(`/slashing/proposal/${id}`),

  createProposal: (data: {
    address: string
    reason: string
    amount: string
    evidence: any
  }) => api.post('/slashing/propose', data),

  vote: (proposalId: string, support: boolean, reason: string) =>
    api.post('/slashing/vote', { proposalId, support, reason }),

  execute: (proposalId: string) =>
    api.post('/slashing/execute', { proposalId }),

  getHistory: (address?: string) =>
    api.get('/slashing/history', { params: { address } }),
}

// x402 Payment API
export const paymentApi = {
  listResources: () =>
    api.get('/x402/resources'),

  getPrice: (resource: string) =>
    api.get(`/x402/price/${resource}`),

  createChallenge: (resource: string, requester: string) =>
    api.post('/x402/challenge', { resource, requester }),

  verifyPayment: (challengeId: string, txHash: string) =>
    api.post('/x402/verify', { challengeId, txHash }),

  getRevenue: () =>
    api.get('/x402/revenue'),

  getHistory: (address?: string) =>
    api.get('/x402/history', { params: { address } }),
}

// ZK Proof API
export const zkProofApi = {
  generateThresholdProof: (address: string, threshold: number) =>
    api.post('/zkproof/threshold', { address, threshold }),

  generateRangeProof: (address: string, min: number, max: number) =>
    api.post('/zkproof/range', { address, min, max }),

  generateTierProof: (address: string, tier: string) =>
    api.post('/zkproof/tier', { address, tier }),

  generateStakeProof: (address: string, minStake: string) =>
    api.post('/zkproof/stake', { address, minStake }),

  verifyProof: (proof: any) =>
    api.post('/zkproof/verify', { proof }),

  getProofHistory: (address: string) =>
    api.get(`/zkproof/history/${address}`),
}

// Staking API
export const stakingApi = {
  getStakeInfo: (address: string) =>
    api.get(`/staking/info/${address}`),

  stake: (address: string, amount: string) =>
    api.post('/staking/stake', { address, amount }),

  unstake: (address: string, amount: string) =>
    api.post('/staking/unstake', { address, amount }),

  getStats: () =>
    api.get('/staking/stats'),

  getTopStakers: (limit: number = 10) =>
    api.get(`/staking/top?limit=${limit}`),
}

// Events API
export const eventsApi = {
  getRecent: (limit: number = 20) =>
    api.get(`/events/recent?limit=${limit}`),

  getByAddress: (address: string) =>
    api.get(`/events/address/${address}`),

  getByType: (type: string) =>
    api.get(`/events/type/${type}`),
}

// Health API
export const healthApi = {
  check: () =>
    rootApi.get('/health'),

  getMetrics: () =>
    rootApi.get('/health/metrics'),
}

// Premium API (x402 protected endpoints) - NEW FOR HACKATHON
export const premiumApi = {
  // Get catalog of premium resources
  getCatalog: () =>
    api.get('/premium/catalog'),

  // Get comprehensive reputation (requires payment or test mode)
  getComprehensiveReputation: (address: string, testMode: boolean = true) =>
    api.get(`/premium/reputation/${address}`, {
      headers: testMode ? { 'X-Test-Mode': 'true' } : {}
    }),

  // Bulk reputation queries (requires payment or test mode)
  getBulkReputation: (addresses: string[], testMode: boolean = true) =>
    api.post('/premium/reputation/bulk', { addresses }, {
      headers: testMode ? { 'X-Test-Mode': 'true' } : {}
    }),

  // Get top reputation users (requires payment or test mode)
  getTopReputation: (limit: number = 100, testMode: boolean = true) =>
    api.get(`/premium/top-reputation?limit=${limit}`, {
      headers: testMode ? { 'X-Test-Mode': 'true' } : {}
    }),

  // Advanced Sybil analysis (requires payment or test mode)
  getSybilAnalysis: (address: string, testMode: boolean = true) =>
    api.get(`/premium/sybil-analysis/${address}`, {
      headers: testMode ? { 'X-Test-Mode': 'true' } : {}
    }),

  // Get PageRank scores (requires payment or test mode)
  getPageRankScores: (testMode: boolean = true) =>
    api.get('/premium/pagerank-scores', {
      headers: testMode ? { 'X-Test-Mode': 'true' } : {}
    }),

  // Get verified content feed (requires payment or test mode)
  getVerifiedContentFeed: (minReputation: number = 700, testMode: boolean = true) =>
    api.get(`/premium/verified-content-feed?minReputation=${minReputation}`, {
      headers: testMode ? { 'X-Test-Mode': 'true' } : {}
    }),

  // Export trust graph (requires payment or test mode)
  exportTrustGraph: (testMode: boolean = true) =>
    api.get('/premium/trust-graph-export', {
      headers: testMode ? { 'X-Test-Mode': 'true' } : {}
    }),
}

// Graph Ingestion API - NEW FOR HACKATHON
export const ingestionApi = {
  // Ingest Guardian social graph data
  ingestData: (platforms: string[], limit: number = 1000, mapToAddresses: boolean = true) =>
    api.post('/ingestion/guardian', { platforms, limit, mapToAddresses }),

  // Get ingestion statistics
  getStats: () =>
    api.get('/ingestion/stats'),

  // Clear graph data
  clearGraph: () =>
    api.delete('/ingestion/clear'),

  // Check Guardian MCP health
  checkHealth: () =>
    api.get('/ingestion/guardian/health'),
}

// Export apiService for use in components
export const apiService = {
  baseURL: API_ROOT_URL,
}

export default api

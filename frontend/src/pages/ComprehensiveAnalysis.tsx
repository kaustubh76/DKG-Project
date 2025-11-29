import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { premiumApi, ingestionApi } from '@/services/api'
import {
  Coins,
  Network,
  CreditCard,
  Shield,
  Zap,
  CheckCircle,
  Download,
  Sparkles
} from 'lucide-react'

export function ComprehensiveAnalysis() {
  const [address, setAddress] = useState('')
  const [comprehensiveData, setComprehensiveData] = useState<any>(null)
  const [catalogData, setCatalogData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'tokenomics' | 'pagerank' | 'x402'>('tokenomics')

  // Load premium catalog on mount
  const loadCatalog = async () => {
    try {
      const res = await premiumApi.getCatalog()
      setCatalogData(res.data)
    } catch (error) {
      console.error('Error loading catalog:', error)
    }
  }

  // Fetch comprehensive reputation (demonstrates all 3 objectives)
  const fetchComprehensiveReputation = async () => {
    if (!address) return

    setLoading(true)
    try {
      const res = await premiumApi.getComprehensiveReputation(address, true)
      if (res.data.success) {
        setComprehensiveData(res.data.data)
      }
    } catch (error: any) {
      console.error('Error fetching comprehensive reputation:', error)
      alert(`Error: ${error.response?.data?.error || error.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Ingest Guardian social graph
  const ingestGuardianData = async () => {
    setLoading(true)
    try {
      const res = await ingestionApi.ingestData(
        ['twitter', 'reddit', 'tiktok', 'youtube'],
        1000,
        true
      )
      alert(`✅ Ingested: ${res.data.nodesCreated} nodes, ${res.data.edgesCreated} edges`)
    } catch (error: any) {
      console.error('Error ingesting data:', error)
      const errorMsg = error.response?.data?.message || error.message

      // Show helpful message for Guardian MCP unavailability
      if (errorMsg.includes('Guardian MCP') || errorMsg.includes('unavailable')) {
        alert(`⚠️ Guardian MCP Service Not Configured\n\n` +
              `To enable social graph analysis:\n` +
              `1. Configure Guardian MCP endpoint in backend/.env\n` +
              `2. Add social platform API credentials\n` +
              `3. Restart the backend server\n\n` +
              `Note: Other reputation features (staking, on-chain, Sybil detection) work without Guardian MCP.`)
      } else {
        alert(`Error: ${errorMsg}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-500'
      case 'medium': return 'bg-yellow-500'
      case 'high': return 'bg-orange-500'
      case 'critical': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-full">
          <Shield className="h-5 w-5" />
          <span className="font-bold text-lg">Comprehensive Reputation Analysis</span>
          <Shield className="h-5 w-5" />
        </div>
        <h1 className="text-4xl font-bold">
          Multi-Factor Reputation System
        </h1>
        <p className="text-gray-600 text-lg max-w-3xl mx-auto">
          Advanced reputation scoring combining Tokenomics, Graph-Based PageRank & Premium Data Access
        </p>
      </div>

      {/* Analysis Tabs */}
      <div className="flex justify-center space-x-4">
        <Button
          variant={activeTab === 'tokenomics' ? 'default' : 'outline'}
          onClick={() => setActiveTab('tokenomics')}
          className="space-x-2"
        >
          <Coins className="h-4 w-4" />
          <span>Token Economics</span>
        </Button>
        <Button
          variant={activeTab === 'pagerank' ? 'default' : 'outline'}
          onClick={() => setActiveTab('pagerank')}
          className="space-x-2"
        >
          <Network className="h-4 w-4" />
          <span>Graph Analysis</span>
        </Button>
        <Button
          variant={activeTab === 'x402' ? 'default' : 'outline'}
          onClick={() => setActiveTab('x402')}
          className="space-x-2"
        >
          <CreditCard className="h-4 w-4" />
          <span>Premium Access</span>
        </Button>
      </div>

      {/* Search Box */}
      <Card>
        <CardHeader>
          <CardTitle>🔍 Comprehensive Reputation Analysis</CardTitle>
          <CardDescription>
            Enter an Ethereum address to see multi-factor reputation scoring
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              placeholder="0x... Ethereum Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="flex-1"
            />
            <Button onClick={fetchComprehensiveReputation} disabled={loading || !address}>
              {loading ? 'Analyzing...' : 'Analyze'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Objective 1: Tokenomics */}
      {activeTab === 'tokenomics' && (
        <div className="space-y-4">
          <Card className="border-purple-200">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50">
              <CardTitle className="flex items-center space-x-2">
                <Coins className="h-6 w-6 text-purple-600" />
                <span>Objective 1: Tokenomics for Identity & Trust</span>
              </CardTitle>
              <CardDescription>
                TRAC staking creates economic costs for Sybil attacks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {comprehensiveData && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="text-sm text-gray-600">Staking Score</div>
                      <div className="text-3xl font-bold text-purple-600">
                        {comprehensiveData.stakingScore || 0}/1000
                      </div>
                      <div className="text-sm text-gray-500">
                        Weight: 30% of final score
                      </div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-sm text-gray-600">TRAC Staked</div>
                      <div className="text-3xl font-bold text-blue-600">
                        {comprehensiveData.stakingDetails?.tracStaked || '0'}
                      </div>
                      <div className="text-sm text-gray-500">TRAC tokens</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-sm text-gray-600">Staking Tier</div>
                      <div className="text-3xl font-bold text-green-600">
                        {comprehensiveData.stakingDetails?.tier || 'None'}
                      </div>
                      <div className="text-sm text-gray-500">Reputation tier</div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                    <h4 className="font-semibold">💡 Sybil Resistance Mechanism</h4>
                    <ul className="space-y-1 text-sm text-gray-700">
                      <li>✅ Higher stake = Higher reputation weight</li>
                      <li>✅ Creating 100 fake accounts requires 10,000+ TRAC (~$10,000+)</li>
                      <li>✅ Real users willingly stake, bots cannot afford it</li>
                      <li>✅ Lock periods create commitment signals</li>
                    </ul>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Objective 2: PageRank */}
      {activeTab === 'pagerank' && (
        <div className="space-y-4">
          <Card className="border-blue-200">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
              <CardTitle className="flex items-center space-x-2">
                <Network className="h-6 w-6 text-blue-600" />
                <span>Objective 2: Graph-Based Reputation (PageRank)</span>
              </CardTitle>
              <CardDescription>
                Token-weighted PageRank on Guardian Agent social graph
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Guardian MCP Status Banner */}
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-yellow-800">Guardian MCP Configuration Required</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      PageRank analysis requires Guardian MCP service with social platform credentials.
                      Configure GUARDIAN_MCP_ENDPOINT and API keys in backend environment to enable this feature.
                    </p>
                  </div>
                </div>
              </div>

              <Button onClick={ingestGuardianData} disabled={loading} className="w-full">
                <Network className="h-4 w-4 mr-2" />
                {loading ? 'Ingesting...' : 'Ingest Guardian Social Graph Data'}
              </Button>

              {comprehensiveData && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-sm text-gray-600">PageRank Score</div>
                      <div className="text-3xl font-bold text-blue-600">
                        {comprehensiveData.pagerankScore || 0}/1000
                      </div>
                      <div className="text-sm text-gray-500">
                        Weight: 30% of final score
                      </div>
                    </div>
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <div className="text-sm text-gray-600">Social Score</div>
                      <div className="text-3xl font-bold text-cyan-600">
                        {comprehensiveData.socialScore || 0}/1000
                      </div>
                      <div className="text-sm text-gray-500">
                        Weight: 20% of final score
                      </div>
                    </div>
                    <div className="p-4 bg-teal-50 rounded-lg">
                      <div className="text-sm text-gray-600">Global Rank</div>
                      <div className="text-3xl font-bold text-teal-600">
                        #{comprehensiveData.globalRank || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        Top {comprehensiveData.percentile?.toFixed(1) || 'N/A'}%
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                    <h4 className="font-semibold">🧮 PageRank Algorithm</h4>
                    <ul className="space-y-1 text-sm text-gray-700">
                      <li>✅ Token-Weighted: Staked accounts give more "trust weight"</li>
                      <li>✅ Social Graph: Analyzes Twitter, Reddit, TikTok, YouTube</li>
                      <li>✅ Sybil Detection: Isolated clusters get low scores</li>
                      <li>✅ Iterative: Trust propagates through the network</li>
                    </ul>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Objective 3: x402 Payments */}
      {activeTab === 'x402' && (
        <div className="space-y-4">
          <Card className="border-green-200">
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-6 w-6 text-green-600" />
                <span>Objective 3: x402 Payment Protocol</span>
              </CardTitle>
              <CardDescription>
                Micropayments for premium reputation data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={loadCatalog} variant="outline" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Load Premium Catalog
              </Button>

              {catalogData && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-lg">💎 Premium Endpoints</h4>
                  {catalogData.resources?.map((resource: any, idx: number) => (
                    <div key={idx} className="p-3 border rounded-lg bg-white hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div className="font-medium">{resource.resource}</div>
                          <div className="text-sm text-gray-600">{resource.description}</div>
                        </div>
                        <Badge className="bg-green-500">{resource.priceFormatted}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <h4 className="font-semibold">💳 x402 Payment Flow</h4>
                <ol className="space-y-1 text-sm text-gray-700 list-decimal list-inside">
                  <li>Client calls premium endpoint without payment</li>
                  <li>Server responds: HTTP 402 Payment Required + challenge</li>
                  <li>Client sends ETH to payment address</li>
                  <li>Client retries with transaction proof</li>
                  <li>Server verifies payment on-chain (2-3 sec)</li>
                  <li>Access granted ✅ Premium data returned</li>
                </ol>
              </div>

              <div className="p-4 bg-green-50 rounded-lg space-y-2">
                <h4 className="font-semibold">✨ Benefits</h4>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>✅ No subscriptions or sign-ups required</li>
                  <li>✅ Pay per use (true micropayments)</li>
                  <li>✅ Near-instant settlement</li>
                  <li>✅ Direct wallet-to-wallet payments</li>
                  <li>✅ AI agent compatible (M2M commerce)</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Comprehensive Results */}
      {comprehensiveData && (
        <Card className="border-2 border-purple-300">
          <CardHeader className="bg-gradient-to-r from-purple-100 to-blue-100">
            <CardTitle className="flex items-center space-x-2">
              <Sparkles className="h-6 w-6 text-purple-600" />
              <span>Comprehensive Reputation Results</span>
            </CardTitle>
            <CardDescription>
              Multi-factor analysis combining all three objectives
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Final Score */}
            <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
              <div className="text-sm text-gray-600 uppercase tracking-wide">Final Reputation Score</div>
              <div className="text-6xl font-bold text-purple-600 my-2">
                {comprehensiveData.finalScore}/1000
              </div>
              <div className="text-gray-600">
                Rank #{comprehensiveData.globalRank} • Top {comprehensiveData.percentile?.toFixed(1)}%
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-sm text-gray-600">Staking (30%)</div>
                <div className="text-2xl font-bold text-purple-600">
                  {comprehensiveData.stakingScore}
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-sm text-gray-600">PageRank (30%)</div>
                <div className="text-2xl font-bold text-blue-600">
                  {comprehensiveData.pagerankScore}
                </div>
              </div>
              <div className="text-center p-4 bg-cyan-50 rounded-lg">
                <div className="text-sm text-gray-600">Social (20%)</div>
                <div className="text-2xl font-bold text-cyan-600">
                  {comprehensiveData.socialScore}
                </div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-sm text-gray-600">On-chain (20%)</div>
                <div className="text-2xl font-bold text-green-600">
                  {comprehensiveData.onchainScore}
                </div>
              </div>
            </div>

            {/* Sybil Analysis */}
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Sybil Risk Analysis</span>
                </h4>
                <Badge className={getRiskLevelColor(comprehensiveData.sybilRiskLevel)}>
                  {comprehensiveData.sybilRiskLevel?.toUpperCase()}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Risk Score:</span>
                  <span className="ml-2 font-medium">{comprehensiveData.sybilRiskScore}/100</span>
                </div>
                <div>
                  <span className="text-gray-600">Status:</span>
                  <span className="ml-2 font-medium">
                    {comprehensiveData.isFlagged ? (
                      <Badge variant="destructive">Flagged</Badge>
                    ) : (
                      <Badge className="bg-green-500">Legitimate</Badge>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Data Sources */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">📊 Data Sources Used</h4>
              <div className="flex flex-wrap gap-2">
                {comprehensiveData.dataSourcesUsed?.map((source: string, idx: number) => (
                  <Badge key={idx} variant="outline" className="bg-white">
                    <CheckCircle className="h-3 w-3 mr-1 text-green-500" />
                    {source}
                  </Badge>
                ))}
              </div>
            </div>

            {/* DKG Integration */}
            {comprehensiveData.dkgAssetUAL && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold mb-2 flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-blue-600" />
                  <span>Published to DKG</span>
                </h4>
                <div className="text-sm text-gray-600 break-all">
                  UAL: {comprehensiveData.dkgAssetUAL}
                </div>
                <div className="mt-2">
                  <a
                    href={`https://dkg.origintrail.io/explore?ual=${comprehensiveData.dkgAssetUAL}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    View on DKG Explorer →
                  </a>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Info Footer */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50">
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">🎯 All Three Objectives Demonstrated</h3>
            <p className="text-sm text-gray-600 max-w-2xl mx-auto">
              This page showcases the complete integration of tokenomics (TRAC staking),
              graph-based reputation (PageRank), and x402 micropayments for quality data access.
            </p>
            <div className="flex justify-center space-x-4 pt-2">
              <Badge className="bg-purple-500">✅ Tokenomics</Badge>
              <Badge className="bg-blue-500">✅ PageRank</Badge>
              <Badge className="bg-green-500">✅ x402 Payments</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ComprehensiveAnalysis

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Alert, AlertDescription } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Loader2, Shield, Brain, Lock, Vote, Network } from 'lucide-react';
import { apiService } from '../services/api';

/**
 * AI Analysis Page
 *
 * Showcases the custom MCP (Model Context Protocol) plugin integration
 * with AI-powered features:
 * - Sybil Attack Detection
 * - Reputation Scoring
 * - ZK Proof Generation
 * - Governance Recommendations
 * - Network Graph Analysis
 */
export function AIAnalysis() {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'sybil' | 'reputation' | 'zkproof' | 'governance'>('sybil');
  const [sybilResult, setSybilResult] = useState<any>(null);
  const [reputationResult, setReputationResult] = useState<any>(null);
  const [zkProofResult, setZKProofResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSybilDetection = async () => {
    if (!address) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiService.baseURL}/api/v1/mcp/detect-sybil`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, depth: 3 }),
      });

      const data = await response.json();

      if (data.success) {
        // MCP returns data in content[0].text as JSON string
        const resultText = data.data.content[0].text;
        const parsedResult = JSON.parse(resultText);
        setSybilResult(parsedResult);
      } else {
        setError(data.error || 'Sybil detection failed');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  const handleReputationCalculation = async () => {
    if (!address) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiService.baseURL}/api/v1/mcp/calculate-reputation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address,
          includeStaking: true,
          includeDKGActivity: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // MCP returns data in content[0].text as JSON string
        const resultText = data.data.content[0].text;
        const parsedResult = JSON.parse(resultText);
        setReputationResult(parsedResult);
      } else {
        setError(data.error || 'Reputation calculation failed');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  const handleZKProofGeneration = async () => {
    if (!address) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiService.baseURL}/api/v1/mcp/generate-zk-proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address,
          claimType: 'min_reputation',
          threshold: 500,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // MCP returns data in content[0].text as JSON string
        const resultText = data.data.content[0].text;
        const parsedResult = JSON.parse(resultText);
        setZKProofResult(parsedResult);
      } else {
        setError(data.error || 'ZK proof generation failed');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col space-y-3">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-500 to-blue-500 bg-clip-text text-transparent">
          AI Analysis
        </h1>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 glass-card p-2 rounded-xl border-2 border-purple-500/20">
        <Button
          variant={activeTab === 'sybil' ? 'default' : 'ghost'}
          className={activeTab === 'sybil' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'text-gray-400'}
          onClick={() => setActiveTab('sybil')}
        >
          <Shield className="w-4 h-4 mr-2" />
          Sybil Detection
        </Button>
        <Button
          variant={activeTab === 'reputation' ? 'default' : 'ghost'}
          className={activeTab === 'reputation' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' : 'text-gray-400'}
          onClick={() => setActiveTab('reputation')}
        >
          <Brain className="w-4 h-4 mr-2" />
          Reputation Score
        </Button>
        <Button
          variant={activeTab === 'zkproof' ? 'default' : 'ghost'}
          className={activeTab === 'zkproof' ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white' : 'text-gray-400'}
          onClick={() => setActiveTab('zkproof')}
        >
          <Lock className="w-4 h-4 mr-2" />
          ZK Proof
        </Button>
        <Button
          variant={activeTab === 'governance' ? 'default' : 'ghost'}
          className={activeTab === 'governance' ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : 'text-gray-400'}
          onClick={() => setActiveTab('governance')}
        >
          <Vote className="w-4 h-4 mr-2" />
          Governance
        </Button>
      </div>

      {/* Sybil Detection Tab */}
      {activeTab === 'sybil' && (
        <Card className="glass-card border-2 border-purple-500/20 hover-lift">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Shield className="w-6 h-6 mr-3 text-purple-400" />
              <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
                Sybil Attack Detection
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="address" className="text-gray-300">Ethereum Address</Label>
              <Input
                id="address"
                placeholder="0x..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="glass-card border-purple-500/30 text-white placeholder:text-gray-500"
              />
            </div>

            <Button
              onClick={handleSybilDetection}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold glow-effect"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Analyze with AI
                </>
              )}
            </Button>

            {error && (
              <Alert variant="destructive" className="glass-card border-red-500/30">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {sybilResult && (
              <div className="space-y-4 p-4 glass-card border-2 border-purple-500/20 rounded-xl animate-slideInUp">
                <h3 className="text-xl font-semibold text-purple-400">Analysis Results</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Status</p>
                    <Badge variant={sybilResult.isSybil ? 'destructive' : 'default'}
                           className={sybilResult.isSybil ? 'bg-red-500' : 'bg-green-500'}>
                      {sybilResult.isSybil ? 'Likely Sybil' : 'Legitimate'}
                    </Badge>
                  </div>

                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Confidence</p>
                    <p className="text-2xl font-bold text-white">
                      {(sybilResult.confidence * 100).toFixed(1)}%
                    </p>
                  </div>

                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Sybil Score</p>
                    <p className="text-2xl font-bold text-white">
                      {(sybilResult.score * 100).toFixed(1)}
                    </p>
                  </div>

                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Connected Addresses</p>
                    <p className="text-2xl font-bold text-white">
                      {sybilResult.connectedAddresses?.length || 0}
                    </p>
                  </div>
                </div>

                {sybilResult.reasons && sybilResult.reasons.length > 0 && (
                  <div className="p-4 glass-card rounded-lg">
                    <h4 className="font-semibold text-pink-400 mb-2">Red Flags</h4>
                    <ul className="space-y-1">
                      {sybilResult.reasons.map((reason: string, idx: number) => (
                        <li key={idx} className="text-gray-300 text-sm flex items-start">
                          <span className="text-red-400 mr-2">•</span>
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {sybilResult.recommendations && sybilResult.recommendations.length > 0 && (
                  <div className="p-4 glass-card rounded-lg">
                    <h4 className="font-semibold text-blue-400 mb-2">Recommendations</h4>
                    <ul className="space-y-1">
                      {sybilResult.recommendations.map((rec: string, idx: number) => (
                        <li key={idx} className="text-gray-300 text-sm flex items-start">
                          <span className="text-blue-400 mr-2">→</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Reputation Score Tab */}
      {activeTab === 'reputation' && (
        <Card className="glass-card border-2 border-blue-500/20 hover-lift">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Brain className="w-6 h-6 mr-3 text-blue-400" />
              <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                AI Reputation Scoring
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="rep-address" className="text-gray-300">Ethereum Address</Label>
              <Input
                id="rep-address"
                placeholder="0x..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="glass-card border-blue-500/30 text-white placeholder:text-gray-500"
              />
            </div>

            <Button
              onClick={handleReputationCalculation}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold glow-effect"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Calculate Reputation
                </>
              )}
            </Button>

            {error && (
              <Alert variant="destructive" className="glass-card border-red-500/30">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {reputationResult && (
              <div className="space-y-4 p-4 glass-card border-2 border-blue-500/20 rounded-xl animate-slideInUp">
                <h3 className="text-xl font-semibold text-blue-400">Reputation Analysis</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 glass-card rounded-lg col-span-2">
                    <p className="text-gray-400 text-sm">Total Score</p>
                    <p className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                      {reputationResult.totalScore || 'N/A'}
                    </p>
                  </div>

                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Tier</p>
                    <Badge className="bg-gradient-to-r from-blue-500 to-purple-500">
                      {reputationResult.tier || 'Unknown'}
                    </Badge>
                  </div>

                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Trend</p>
                    <p className="text-white font-semibold">
                      {reputationResult.historicalTrend || 'Stable'}
                    </p>
                  </div>
                </div>

                {reputationResult.breakdown && (
                  <div className="p-4 glass-card rounded-lg">
                    <h4 className="font-semibold text-purple-400 mb-2">Score Breakdown</h4>
                    <pre className="text-gray-300 text-sm overflow-auto">
                      {JSON.stringify(reputationResult.breakdown, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* ZK Proof Tab */}
      {activeTab === 'zkproof' && (
        <Card className="glass-card border-2 border-pink-500/20 hover-lift">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Lock className="w-6 h-6 mr-3 text-pink-400" />
              <span className="bg-gradient-to-r from-pink-400 to-purple-500 bg-clip-text text-transparent">
                Zero-Knowledge Proofs
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="zk-address" className="text-gray-300">Ethereum Address</Label>
              <Input
                id="zk-address"
                placeholder="0x..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="glass-card border-pink-500/30 text-white placeholder:text-gray-500"
              />
            </div>

            <Button
              onClick={handleZKProofGeneration}
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold glow-effect"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Proof...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Generate ZK Proof
                </>
              )}
            </Button>

            {error && (
              <Alert variant="destructive" className="glass-card border-red-500/30">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {zkProofResult && (
              <div className="space-y-4 p-4 glass-card border-2 border-pink-500/20 rounded-xl animate-slideInUp">
                <h3 className="text-xl font-semibold text-pink-400">ZK Proof Generated</h3>

                <div className="p-4 glass-card rounded-lg">
                  <p className="text-gray-400 text-sm mb-2">Proof Data</p>
                  <pre className="text-gray-300 text-xs overflow-auto max-h-40 p-2 bg-black/30 rounded">
                    {JSON.stringify(zkProofResult.proof, null, 2)}
                  </pre>
                </div>

                <div className="p-4 glass-card rounded-lg">
                  <p className="text-gray-400 text-sm mb-2">Public Inputs</p>
                  <pre className="text-gray-300 text-xs overflow-auto max-h-20 p-2 bg-black/30 rounded">
                    {JSON.stringify(zkProofResult.publicInputs, null, 2)}
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Claim Type</p>
                    <p className="text-white font-semibold">{zkProofResult.claimType}</p>
                  </div>

                  <div className="p-4 glass-card rounded-lg">
                    <p className="text-gray-400 text-sm">Verified</p>
                    <Badge variant={zkProofResult.verified ? 'default' : 'destructive'}
                           className={zkProofResult.verified ? 'bg-green-500' : 'bg-red-500'}>
                      {zkProofResult.verified ? 'Yes' : 'No'}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Governance Tab */}
      {activeTab === 'governance' && (
        <Card className="glass-card border-2 border-indigo-500/20 hover-lift">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Vote className="w-6 h-6 mr-3 text-indigo-400" />
              <span className="bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
                Governance Recommendations
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="glass-card border-yellow-500/30">
              <AlertDescription className="text-yellow-300">
                <strong>Coming Soon:</strong> Governance recommendation feature will be available once we have active proposals.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}

    </div>
  );
}

export default AIAnalysis;

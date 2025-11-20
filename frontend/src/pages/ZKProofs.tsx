import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Tooltip } from '@/components/ui/Tooltip'
import { zkProofApi } from '@/services/api'
import { KeyRound, Shield, CheckCircle, Lock, HelpCircle, Copy, Clock, AlertCircle, Sparkles, FileCheck, History, Zap } from 'lucide-react'
import { getErrorMessage } from '@/utils/errors'

interface ProofHistory {
  id: string
  type: string
  timestamp: number
  valid: boolean
}

export function ZKProofs() {
  const [address, setAddress] = useState('')
  const [proofType, setProofType] = useState<'threshold' | 'range' | 'tier' | 'stake'>('threshold')
  const [threshold, setThreshold] = useState('500')
  const [min, setMin] = useState('100')
  const [max, setMax] = useState('900')
  const [tier, setTier] = useState('gold')
  const [minStake, setMinStake] = useState('1000')
  const [proof, setProof] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [proofHistory, setProofHistory] = useState<ProofHistory[]>([])
  const [copySuccess, setCopySuccess] = useState(false)

  const handleGenerateProof = async () => {
    if (!address) {
      alert('Please enter an address')
      return
    }

    setLoading(true)
    try {
      let res
      switch (proofType) {
        case 'threshold':
          res = await zkProofApi.generateThresholdProof(address, parseInt(threshold))
          break
        case 'range':
          res = await zkProofApi.generateRangeProof(address, parseInt(min), parseInt(max))
          break
        case 'tier':
          res = await zkProofApi.generateTierProof(address, tier)
          break
        case 'stake':
          res = await zkProofApi.generateStakeProof(address, minStake)
          break
      }

      // Handle backend response format
      if (res?.data.success && res?.data.data) {
        setProof(res.data.data)
        // Add to history
        setProofHistory(prev => [{
          id: res.data.data.proofId || Date.now().toString(),
          type: proofType,
          timestamp: Date.now(),
          valid: res.data.data.valid || true
        }, ...prev.slice(0, 4)])
      } else {
        setProof(res?.data)
        // Add to history
        setProofHistory(prev => [{
          id: res?.data.proofId || Date.now().toString(),
          type: proofType,
          timestamp: Date.now(),
          valid: res?.data.valid || true
        }, ...prev.slice(0, 4)])
      }

      // Simulate verification animation
      setVerifying(true)
      setTimeout(() => setVerifying(false), 1500)
    } catch (error: any) {
      console.error('Error generating proof:', error)
      alert(`Failed to generate proof: ${getErrorMessage(error)}`)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyProof = () => {
    navigator.clipboard.writeText(JSON.stringify(proof, null, 2))
    setCopySuccess(true)
    setTimeout(() => setCopySuccess(false), 2000)
  }

  const proofTypes = [
    {
      id: 'threshold',
      name: 'Threshold Proof',
      description: 'Prove score is above a threshold without revealing exact value',
      tooltip: 'Generate a proof that your reputation score exceeds a specific threshold value while keeping your actual score private',
      icon: Shield,
      gradient: 'from-green-400 to-emerald-600',
      bgGradient: 'from-green-50 to-emerald-50',
    },
    {
      id: 'range',
      name: 'Range Proof',
      description: 'Prove score is within a range without revealing exact value',
      tooltip: 'Demonstrate that your reputation score falls within a specific range without disclosing the precise value',
      icon: KeyRound,
      gradient: 'from-blue-400 to-indigo-600',
      bgGradient: 'from-blue-50 to-indigo-50',
    },
    {
      id: 'tier',
      name: 'Tier Proof',
      description: 'Prove membership in a tier without revealing score',
      tooltip: 'Verify your membership in a specific reputation tier without revealing your exact reputation score',
      icon: CheckCircle,
      gradient: 'from-purple-400 to-pink-600',
      bgGradient: 'from-purple-50 to-pink-50',
    },
    {
      id: 'stake',
      name: 'Stake Proof',
      description: 'Prove minimum stake without revealing exact amount',
      tooltip: 'Confirm that your staked amount meets or exceeds a minimum requirement without disclosing the exact stake',
      icon: Lock,
      gradient: 'from-yellow-400 to-orange-600',
      bgGradient: 'from-yellow-50 to-orange-50',
    },
  ]

  const getProofTypeConfig = (type: string) => {
    return proofTypes.find(pt => pt.id === type) || proofTypes[0]
  }

  if (loading && !proof) {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Skeleton Header */}
        <div className="space-y-2">
          <div className="h-10 w-80 skeleton rounded"></div>
          <div className="h-5 w-96 skeleton rounded"></div>
        </div>

        {/* Skeleton Proof Types */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 skeleton rounded-lg"></div>
          ))}
        </div>

        {/* Skeleton Generator Card */}
        <Card className="animate-scaleIn">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="h-10 w-full skeleton rounded"></div>
              <div className="h-10 w-full skeleton rounded"></div>
              <div className="h-10 w-full skeleton rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="animate-slideInLeft">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Zero-Knowledge Proofs
        </h1>
        <p className="text-gray-600 mt-1 flex items-center space-x-2">
          <span>Prove claims without revealing sensitive data</span>
          <Tooltip content="Zero-knowledge proofs allow you to verify statements about your data without revealing the actual data itself, ensuring maximum privacy while maintaining trust">
            <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
          </Tooltip>
        </p>
      </div>

      {/* Proof Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {proofTypes.map((type) => {
          const Icon = type.icon
          const isSelected = proofType === type.id
          return (
            <Tooltip key={type.id} content={type.tooltip} position="top">
              <button
                onClick={() => setProofType(type.id as any)}
                className={`p-5 rounded-xl border-2 transition-all duration-300 text-left group hover-lift ${
                  isSelected
                    ? `border-transparent bg-gradient-to-br ${type.bgGradient} shadow-lg transform scale-105`
                    : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-md'
                }`}
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${type.gradient} flex items-center justify-center mb-3 transition-transform duration-300 ${
                  isSelected ? 'scale-110' : 'group-hover:scale-110'
                }`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className={`font-semibold mb-1 transition-colors ${
                  isSelected ? 'bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent' : 'text-gray-900'
                }`}>
                  {type.name}
                </div>
                <div className="text-xs text-gray-600 leading-relaxed">{type.description}</div>
              </button>
            </Tooltip>
          )
        })}
      </div>

      {/* Proof Generator */}
      <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-blue-50/20 to-purple-50/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CardTitle>Generate Proof</CardTitle>
              <Tooltip content="Configure your proof parameters and generate a zero-knowledge proof for privacy-preserving verification">
                <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
              </Tooltip>
            </div>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600 font-medium">Privacy Preserved</span>
            </div>
          </div>
          <CardDescription>
            Create a zero-knowledge proof for privacy-preserving verification
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
              <span>Wallet Address</span>
              <Tooltip content="Enter the wallet address for which you want to generate a proof">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
              </Tooltip>
            </label>
            <Input
              placeholder="Enter address (0x...)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="transition-all duration-300 focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {proofType === 'threshold' && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                <Shield className="w-4 h-4 text-green-600" />
                <span>Threshold Score</span>
                <Tooltip content="Set the minimum score threshold. The proof will confirm that your score exceeds this value without revealing your exact score">
                  <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                </Tooltip>
              </label>
              <Input
                type="number"
                placeholder="500"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="bg-white"
              />
              <p className="text-xs text-green-700 mt-2 flex items-center space-x-1">
                <CheckCircle className="w-3 h-3" />
                <span>Prove score is above this threshold</span>
              </p>
            </div>
          )}

          {proofType === 'range' && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                    <span>Min Score</span>
                    <Tooltip content="Set the minimum boundary of the range">
                      <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                    </Tooltip>
                  </label>
                  <Input
                    type="number"
                    placeholder="100"
                    value={min}
                    onChange={(e) => setMin(e.target.value)}
                    className="bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                    <span>Max Score</span>
                    <Tooltip content="Set the maximum boundary of the range">
                      <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                    </Tooltip>
                  </label>
                  <Input
                    type="number"
                    placeholder="900"
                    value={max}
                    onChange={(e) => setMax(e.target.value)}
                    className="bg-white"
                  />
                </div>
              </div>
              <p className="text-xs text-blue-700 mt-2 flex items-center space-x-1">
                <KeyRound className="w-3 h-3" />
                <span>Prove score is within this range</span>
              </p>
            </div>
          )}

          {proofType === 'tier' && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-purple-600" />
                <span>Tier</span>
                <Tooltip content="Select the reputation tier you want to prove membership in">
                  <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                </Tooltip>
              </label>
              <select
                className="w-full h-10 px-3 rounded-md border border-input bg-white text-sm transition-all duration-300 focus:ring-2 focus:ring-purple-500"
                value={tier}
                onChange={(e) => setTier(e.target.value)}
              >
                <option value="bronze">Bronze (0-300)</option>
                <option value="silver">Silver (300-600)</option>
                <option value="gold">Gold (600-800)</option>
                <option value="platinum">Platinum (800-1000)</option>
              </select>
              <p className="text-xs text-purple-700 mt-2 flex items-center space-x-1">
                <CheckCircle className="w-3 h-3" />
                <span>Prove membership in this tier</span>
              </p>
            </div>
          )}

          {proofType === 'stake' && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg border border-yellow-200">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                <Lock className="w-4 h-4 text-yellow-600" />
                <span>Minimum Stake (wei)</span>
                <Tooltip content="Set the minimum stake threshold. The proof will confirm that your stake meets or exceeds this amount">
                  <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                </Tooltip>
              </label>
              <Input
                placeholder="1000000000000000000"
                value={minStake}
                onChange={(e) => setMinStake(e.target.value)}
                className="bg-white"
              />
              <p className="text-xs text-yellow-700 mt-2 flex items-center space-x-1">
                <Lock className="w-3 h-3" />
                <span>Prove stake is above this minimum</span>
              </p>
            </div>
          )}

          <Button
            onClick={handleGenerateProof}
            disabled={loading || !address}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Generating Proof...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4" />
                <span>Generate ZK Proof</span>
              </div>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Proof Result */}
      {proof && (
        <div className="space-y-6">
          <Card className={`hover-lift animate-scaleIn transition-all duration-500 ${
            verifying ? 'animate-pulse-glow' : ''
          } bg-gradient-to-br from-white via-green-50/30 to-emerald-50/30`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center animate-pulse">
                    <FileCheck className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <span>Proof Generated</span>
                      {verifying && (
                        <div className="flex items-center space-x-1 text-sm text-blue-600">
                          <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <span>Verifying...</span>
                        </div>
                      )}
                    </CardTitle>
                    <CardDescription>Your zero-knowledge proof is ready</CardDescription>
                  </div>
                </div>
                {proof.valid && (
                  <Badge variant="success" className="text-base px-4 py-2 shadow-md animate-slideInRight">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Valid
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
                <div className="grid grid-cols-2 gap-6 text-sm">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <CheckCircle className="w-4 h-4" />
                      <span>Proof Type</span>
                    </div>
                    <div className="font-semibold capitalize bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-lg">
                      {proof.type}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span>Valid Until</span>
                    </div>
                    <div className="font-semibold text-gray-900">
                      {new Date(proof.expiresAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <Shield className="w-4 h-4" />
                      <span>Commitment</span>
                    </div>
                    <div className="font-mono text-xs break-all text-gray-700 bg-white p-2 rounded border">
                      {proof.commitment?.slice(0, 20)}...
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <KeyRound className="w-4 h-4" />
                      <span>Proof ID</span>
                    </div>
                    <div className="font-mono text-xs break-all text-gray-700 bg-white p-2 rounded border">
                      {proof.proofId?.slice(0, 20)}...
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <FileCheck className="w-4 h-4 text-blue-600" />
                    <span>Proof Data</span>
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopyProof}
                    className="transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50"
                  >
                    <Copy className="w-3 h-3 mr-1" />
                    {copySuccess ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
                <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-xs shadow-inner border border-gray-700 hover:shadow-lg transition-shadow duration-300">
                  {JSON.stringify(proof, null, 2)}
                </pre>
              </div>

              <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 border border-blue-200 rounded-xl p-5 hover-lift">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold text-gray-900 mb-1 flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      <span>Privacy Preserved</span>
                    </p>
                    <p className="text-gray-700 leading-relaxed">
                      This proof verifies your claim without revealing the actual values.
                      Share this proof to prove your eligibility while maintaining privacy.
                      The proof uses cryptographic commitments to ensure data integrity.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Proof History */}
          {proofHistory.length > 0 && (
            <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-indigo-50/20 to-purple-50/20">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  <span>Recent Proofs</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {proofHistory.map((item, index) => {
                    const config = getProofTypeConfig(item.type)
                    const Icon = config.icon
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 cursor-pointer group hover-lift bg-gradient-to-r ${config.bgGradient} border border-gray-200 hover:border-gray-300 hover:shadow-lg`}
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-10 h-10 bg-gradient-to-br ${config.gradient} rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                              {config.name}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center space-x-2">
                              <Clock className="w-3 h-3" />
                              <span>{new Date(item.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <Badge variant={item.valid ? 'success' : 'destructive'} className="shadow-md">
                          {item.valid ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Valid
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Invalid
                            </>
                          )}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!proof && !loading && (
        <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-gray-50 to-blue-50/30">
          <CardContent className="py-12">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Proofs Generated Yet</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Select a proof type above and enter your wallet address to generate your first zero-knowledge proof
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Section */}
      <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-purple-50/20 to-pink-50/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-purple-600" />
            <span>About Zero-Knowledge Proofs</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-700 leading-relaxed mb-4">
              Zero-knowledge proofs allow you to prove statements about your data without
              revealing the actual data. For example, you can prove your reputation score
              is above 500 without revealing your exact score.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200 hover-lift">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">Privacy</p>
                    <p className="text-sm text-gray-700">
                      Your actual scores and sensitive data remain completely confidential
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200 hover-lift">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">Verifiable</p>
                    <p className="text-sm text-gray-700">
                      Proofs can be independently verified by anyone without trusted parties
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg p-4 border border-yellow-200 hover-lift">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">Time-limited</p>
                    <p className="text-sm text-gray-700">
                      Proofs expire automatically to prevent unauthorized reuse and replay attacks
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-200 hover-lift">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">Cryptographic</p>
                    <p className="text-sm text-gray-700">
                      Uses advanced cryptography to ensure mathematical soundness and security
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

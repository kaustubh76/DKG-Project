import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Tooltip } from '@/components/ui/Tooltip'
import { sybilApi } from '@/services/api'
import { AlertTriangle, CheckCircle, XCircle, Search, AlertCircle, HelpCircle, TrendingUp, Clock, Activity } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts'

export function SybildDetection() {
  const [address, setAddress] = useState('')
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [highRiskAccounts, setHighRiskAccounts] = useState<any[]>([])

  const handleAnalyze = async () => {
    if (!address) return

    setLoading(true)
    try {
      const res = await sybilApi.analyze(address)

      // Handle backend response format { success: true, data: {...} }
      if (res.data.success && res.data.data) {
        const data = res.data.data
        const riskData = data.riskScore || data
        const factors = riskData.factors || []

        // Map category names to factor keys
        const getFactorByCategory = (category: string) => {
          const factor = factors.find((f: any) =>
            f.category && f.category.toLowerCase().includes(category.toLowerCase())
          )
          return factor?.score || 0
        }

        setReport({
          address: address,
          riskScore: riskData.riskScore || 0,
          riskLevel: riskData.riskLevel || 'low',
          confidence: Math.round((riskData.confidence || 0) * 100), // Convert 0-1 to 0-100
          isSybil: data.shouldFlag || false,
          factors: {
            transactionPatterns: getFactorByCategory('transaction'),
            accountAge: getFactorByCategory('age'),
            activity: getFactorByCategory('diversity'),
            clustering: getFactorByCategory('clustering'),
            behavior: getFactorByCategory('gas'),
          },
          patterns: factors.map((f: any) => f.description) || [],
        })
      } else {
        setReport(res.data)
      }
    } catch (error: any) {
      console.error('Error analyzing address:', error)
      alert(`Failed to analyze address: ${error.response?.data?.error || error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const loadHighRiskAccounts = async () => {
    try {
      const res = await sybilApi.getRiskAccounts(70)

      // Handle backend response format
      if (res.data.success && res.data.data) {
        setHighRiskAccounts(res.data.data.flagged || res.data.data.accounts || [])
      } else {
        setHighRiskAccounts(res.data.accounts || [])
      }
    } catch (error) {
      console.error('Error loading high-risk accounts:', error)
    }
  }

  const getRiskLevel = (score: number) => {
    if (score >= 70) return { label: 'High Risk', color: 'text-red-600', variant: 'destructive' as const }
    if (score >= 40) return { label: 'Medium Risk', color: 'text-yellow-600', variant: 'default' as const }
    return { label: 'Low Risk', color: 'text-green-600', variant: 'success' as const }
  }

  const riskFactorsData = report ? [
    { name: 'Transaction Patterns', value: report.factors?.transactionPatterns || 0 },
    { name: 'Account Age', value: report.factors?.accountAge || 0 },
    { name: 'Activity', value: report.factors?.activity || 0 },
    { name: 'Clustering', value: report.factors?.clustering || 0 },
    { name: 'Behavior', value: report.factors?.behavior || 0 },
  ] : []

  const COLORS = ['#667eea', '#764ba2', '#0093E9', '#80D0C7', '#FA8BFF']

  const riskFactorTooltips = {
    transactionPatterns: 'Analyzes frequency, timing, and patterns in wallet transactions to identify suspicious behavior',
    accountAge: 'Evaluates how long the account has been active - newer accounts may have higher risk',
    activity: 'Measures balance distribution and overall account activity levels',
    clustering: 'Detects if the account interacts with known clusters of suspicious wallets',
    behavior: 'Compares behavior patterns with known sybil attack signatures',
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="animate-slideInLeft">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Sybil Detection
        </h1>
        <p className="text-gray-600 mt-1">
          AI-powered analysis to detect suspicious accounts
        </p>
      </div>

      {/* Search */}
      <Card className="hover-lift animate-scaleIn">
        <CardContent className="pt-6">
          <div className="flex space-x-4">
            <Input
              placeholder="Enter wallet address to analyze (0x...)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
              className="flex-1"
            />
            <Button
              onClick={handleAnalyze}
              disabled={loading || !address}
              className="bg-gradient-to-r from-blue-500 to-purple-600"
            >
              {loading ? (
                'Analyzing...'
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Analyze
                </>
              )}
            </Button>
            <Button variant="outline" onClick={loadHighRiskAccounts}>
              <AlertTriangle className="w-4 h-4 mr-2" />
              High Risk
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-6 animate-fadeIn">
          {/* Risk Score Skeleton */}
          <Card className="animate-scaleIn">
            <CardHeader>
              <div className="h-6 w-40 skeleton rounded"></div>
              <div className="h-4 w-64 skeleton rounded mt-2"></div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <div className="w-32 h-32 skeleton rounded-full"></div>
                  <div className="space-y-3">
                    <div className="h-6 w-24 skeleton rounded"></div>
                    <div className="h-4 w-40 skeleton rounded"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-20 skeleton rounded"></div>
                  <div className="h-8 w-16 skeleton rounded"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Charts Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <Card key={i} className="animate-scaleIn" style={{ animationDelay: `${i * 0.1}s` }}>
                <CardHeader>
                  <div className="h-6 w-48 skeleton rounded"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-64 skeleton rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Detailed Analysis Skeleton */}
          <Card className="animate-scaleIn">
            <CardHeader>
              <div className="h-6 w-40 skeleton rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-4 w-32 skeleton rounded"></div>
                    <div className="h-8 w-24 skeleton rounded"></div>
                    <div className="h-2 w-full skeleton rounded"></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Empty State */}
      {!loading && !report && (
        <Card className="animate-scaleIn">
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Analysis Yet
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                Enter a wallet address above to start analyzing for sybil behavior.
                Our AI will examine transaction patterns, account age, and behavior to detect suspicious activity.
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                <Activity className="w-4 h-4" />
                <span>AI-powered detection</span>
                <span>•</span>
                <TrendingUp className="w-4 h-4" />
                <span>Real-time analysis</span>
                <span>•</span>
                <Clock className="w-4 h-4" />
                <span>Historical patterns</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Result */}
      {!loading && report && (
        <>
          {/* Risk Score */}
          <Card className="hover-lift animate-scaleIn">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>Risk Assessment</span>
                <Tooltip content="Comprehensive analysis based on multiple risk factors including transaction patterns, account age, and behavior analysis">
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                </Tooltip>
              </CardTitle>
              <CardDescription>
                AI-powered analysis based on 7 risk factors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <div className="relative w-32 h-32">
                    <svg className="w-32 h-32 transform -rotate-90 animate-scaleIn">
                      <defs>
                        <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={
                            report.riskScore >= 70 ? '#ef4444' :
                            report.riskScore >= 40 ? '#f59e0b' : '#10b981'
                          } />
                          <stop offset="100%" stopColor={
                            report.riskScore >= 70 ? '#dc2626' :
                            report.riskScore >= 40 ? '#d97706' : '#059669'
                          } />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#e5e7eb"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="url(#riskGradient)"
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${(report.riskScore / 100) * 352} 352`}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div
                          className={`text-3xl font-bold bg-gradient-to-r ${
                            report.riskScore >= 70
                              ? 'from-red-600 to-red-700'
                              : report.riskScore >= 40
                              ? 'from-yellow-600 to-orange-600'
                              : 'from-green-600 to-green-700'
                          } bg-clip-text text-transparent`}
                        >
                          {report.riskScore}
                        </div>
                        <div className="text-xs text-gray-500">/ 100</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Badge variant={getRiskLevel(report.riskScore).variant}>
                      {getRiskLevel(report.riskScore).label}
                    </Badge>
                    <p className="text-sm text-gray-600 mt-2">
                      {report.isSybil ? (
                        <span className="flex items-center text-red-600">
                          <XCircle className="w-4 h-4 mr-1" />
                          Suspected Sybil Account
                        </span>
                      ) : (
                        <span className="flex items-center text-green-600">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Legitimate Account
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="text-right p-4 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50">
                  <div className="text-sm text-gray-500 flex items-center justify-end space-x-1">
                    <span>Confidence</span>
                    <Tooltip content="How confident our AI model is about this risk assessment">
                      <HelpCircle className="w-3 h-3 text-gray-400" />
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {report.confidence || 0}%
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Factors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="hover-lift animate-slideInLeft">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Risk Factor Distribution</span>
                  <Tooltip content="Visual breakdown of different risk factors contributing to the overall score">
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <defs>
                      {COLORS.map((color, index) => (
                        <linearGradient key={`gradient-${index}`} id={`pieGradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor={color} stopOpacity={1} />
                          <stop offset="100%" stopColor={color} stopOpacity={0.7} />
                        </linearGradient>
                      ))}
                    </defs>
                    <Pie
                      data={riskFactorsData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      animationBegin={0}
                      animationDuration={800}
                    >
                      {riskFactorsData.map((_entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={`url(#pieGradient-${index})`}
                          stroke="#fff"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="hover-lift animate-slideInLeft" style={{ animationDelay: '0.1s' }}>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Detected Patterns</span>
                  <Tooltip content="Suspicious patterns identified during the analysis">
                    <HelpCircle className="w-4 h-4 text-gray-400" />
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report.patterns?.map((pattern: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-start space-x-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg hover:shadow-md transition-all duration-300 cursor-pointer group animate-fadeIn"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                      <p className="text-sm text-gray-900 group-hover:text-gray-700">{pattern}</p>
                    </div>
                  )) || (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                      <p className="text-sm text-gray-500 font-medium">
                        No suspicious patterns detected
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Scores */}
          <Card className="hover-lift animate-scaleIn">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>Detailed Analysis</span>
                <Tooltip content="Individual risk factor scores and their contribution to the overall assessment">
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                </Tooltip>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-md transition-all duration-300 animate-fadeIn">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg">
                      <Activity className="w-4 h-4 text-white" />
                    </div>
                    <Tooltip content={riskFactorTooltips.transactionPatterns}>
                      <div className="text-sm text-gray-700 font-medium flex items-center space-x-1 cursor-help">
                        <span>Transaction Patterns</span>
                        <HelpCircle className="w-3 h-3 text-gray-400" />
                      </div>
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                    {report.factors?.transactionPatterns || 0}/100
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-700 h-2 rounded-full transition-all duration-1000"
                      style={{
                        width: `${report.factors?.transactionPatterns || 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-br from-green-50 to-green-100 hover:shadow-md transition-all duration-300 animate-fadeIn" style={{ animationDelay: '0.1s' }}>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg">
                      <Clock className="w-4 h-4 text-white" />
                    </div>
                    <Tooltip content={riskFactorTooltips.accountAge}>
                      <div className="text-sm text-gray-700 font-medium flex items-center space-x-1 cursor-help">
                        <span>Account Age</span>
                        <HelpCircle className="w-3 h-3 text-gray-400" />
                      </div>
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
                    {report.factors?.accountAge || 0}/100
                  </div>
                  <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-700 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${report.factors?.accountAge || 0}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 hover:shadow-md transition-all duration-300 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="p-2 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg">
                      <TrendingUp className="w-4 h-4 text-white" />
                    </div>
                    <Tooltip content={riskFactorTooltips.activity}>
                      <div className="text-sm text-gray-700 font-medium flex items-center space-x-1 cursor-help">
                        <span>Activity Score</span>
                        <HelpCircle className="w-3 h-3 text-gray-400" />
                      </div>
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                    {report.factors?.activity || 0}/100
                  </div>
                  <div className="w-full bg-purple-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-purple-700 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${report.factors?.activity || 0}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-br from-red-50 to-red-100 hover:shadow-md transition-all duration-300 animate-fadeIn" style={{ animationDelay: '0.3s' }}>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="p-2 bg-gradient-to-br from-red-400 to-red-600 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-white" />
                    </div>
                    <Tooltip content={riskFactorTooltips.clustering}>
                      <div className="text-sm text-gray-700 font-medium flex items-center space-x-1 cursor-help">
                        <span>Clustering Risk</span>
                        <HelpCircle className="w-3 h-3 text-gray-400" />
                      </div>
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
                    {report.factors?.clustering || 0}/100
                  </div>
                  <div className="w-full bg-red-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-gradient-to-r from-red-500 to-red-700 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${report.factors?.clustering || 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* High Risk Accounts */}
      {highRiskAccounts.length > 0 && (
        <Card className="hover-lift animate-scaleIn">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <div className="p-2 bg-gradient-to-br from-red-400 to-red-600 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <span>High Risk Accounts</span>
              <Tooltip content="Accounts flagged with risk scores above 70% threshold">
                <HelpCircle className="w-4 h-4 text-gray-400" />
              </Tooltip>
            </CardTitle>
            <CardDescription>
              Accounts with risk score above 70%
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {highRiskAccounts.map((account, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg hover:shadow-lg transition-all duration-300 cursor-pointer group animate-fadeIn border border-transparent hover:border-red-200"
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => {
                    setAddress(account.address)
                    handleAnalyze()
                  }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-gradient-to-br from-red-400 to-red-600 rounded-lg group-hover:scale-110 transition-transform duration-300">
                      <AlertTriangle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 group-hover:text-red-600 transition-colors font-mono">
                        {account.address?.slice(0, 10)}...
                        {account.address?.slice(-8)}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center space-x-1 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          Last analyzed:{' '}
                          {new Date(account.analyzedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right p-3 rounded-lg bg-white bg-opacity-50">
                      <div className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
                        {account.riskScore}
                      </div>
                      <div className="text-sm text-gray-500">Risk Score</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="group-hover:bg-red-600 group-hover:text-white group-hover:border-red-600 transition-all duration-300"
                      onClick={(e) => {
                        e.stopPropagation()
                        setAddress(account.address)
                        handleAnalyze()
                      }}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

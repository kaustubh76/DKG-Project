import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Tooltip } from '@/components/ui/Tooltip'
import { reputationApi } from '@/services/api'
import { Search, TrendingUp, Award, Activity, HelpCircle, Target, Zap, Shield, Users } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'

export function Reputation() {
  const [address, setAddress] = useState('')
  const [score, setScore] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    if (!address) return

    setLoading(true)
    try {
      const scoreRes = await reputationApi.getScore(address)

      // Handle the response from /reputation/calculate
      if (scoreRes.data.success && scoreRes.data.data) {
        const data = scoreRes.data.data
        setScore({
          score: data.finalReputation || data.baseReputation || 0,
          address: data.address,
          baseReputation: data.baseReputation,
          finalReputation: data.finalReputation,
          tier: data.tierName,
          multiplier: data.multiplier,
          stakeWeight: data.stakingBonus || 0,
        })
      } else {
        // Fallback for direct data
        setScore(scoreRes.data)
      }

      // Try to fetch history (might not exist for all addresses)
      try {
        const historyRes = await reputationApi.getHistory(address)
        setHistory(historyRes.data.history || [])
      } catch (histErr) {
        console.log('No history available')
        setHistory([])
      }
    } catch (error: any) {
      console.error('Error fetching reputation:', error)
      alert(`Failed to fetch reputation data: ${error.response?.data?.error || error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const loadLeaderboard = async () => {
    try {
      const res = await reputationApi.getTopUsers(10)
      setLeaderboard(res.data.users || [])
    } catch (error) {
      console.error('Error loading leaderboard:', error)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 800) return 'text-green-600'
    if (score >= 600) return 'text-blue-600'
    if (score >= 400) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBadge = (score: number) => {
    if (score >= 800) return <Badge variant="success">Excellent</Badge>
    if (score >= 600) return <Badge className="bg-blue-500">Good</Badge>
    if (score >= 400) return <Badge className="bg-yellow-500">Fair</Badge>
    return <Badge variant="destructive">Poor</Badge>
  }

  const getScorePercentage = (score: number) => {
    return Math.min((score / 1000) * 100, 100)
  }

  const radarData = score
    ? [
        { metric: 'Stake Weight', value: score.stakeWeight || 0 },
        { metric: 'Activity', value: score.activityScore || 0 },
        { metric: 'Trust', value: score.trustScore || 0 },
        { metric: 'Governance', value: score.governanceScore || 0 },
        { metric: 'History', value: score.historyScore || 0 },
      ]
    : []

  if (loading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Skeleton Header */}
        <div className="space-y-2">
          <div className="h-10 w-64 skeleton rounded"></div>
          <div className="h-5 w-96 skeleton rounded"></div>
        </div>

        {/* Skeleton Search */}
        <Card className="animate-scaleIn">
          <CardContent className="pt-6">
            <div className="h-10 w-full skeleton rounded"></div>
          </CardContent>
        </Card>

        {/* Skeleton Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-scaleIn">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="h-4 w-24 skeleton rounded"></div>
                  <div className="h-12 w-32 skeleton rounded"></div>
                  <div className="h-6 w-20 skeleton rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="animate-slideInLeft">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Reputation
        </h1>
        <p className="text-gray-600 mt-1">
          Check reputation scores and track history
        </p>
      </div>

      {/* Search */}
      <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30">
        <CardContent className="pt-6">
          <div className="flex space-x-4">
            <Input
              placeholder="Enter wallet address (0x...)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button
              onClick={handleSearch}
              disabled={loading || !address}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              {loading ? (
                'Loading...'
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={loadLeaderboard}
              className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Leaderboard
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Score Display */}
      {score && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover-lift animate-slideInLeft transition-all duration-300 hover:shadow-xl bg-gradient-to-br from-white via-green-50/30 to-emerald-50/30">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center space-x-2">
                  <CardTitle className="text-sm font-medium text-gray-500">
                    Overall Score
                  </CardTitle>
                  <Tooltip content="Your overall reputation score calculated from all activities and contributions">
                    <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                  </Tooltip>
                </div>
                <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg">
                  <Target className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-baseline space-x-2">
                    <div
                      className={`text-4xl font-bold ${getScoreColor(
                        score.overallScore || 0
                      )}`}
                    >
                      {score.overallScore || 0}
                    </div>
                    <div className="text-gray-400">/ 1000</div>
                  </div>

                  {/* Circular Progress */}
                  <div className="relative w-32 h-32 mx-auto">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-gray-200"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="url(#gradient-overall)"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        strokeDashoffset={`${2 * Math.PI * 56 * (1 - getScorePercentage(score.overallScore || 0) / 100)}`}
                        className="transition-all duration-1000 ease-out"
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="gradient-overall" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="100%" stopColor="#059669" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-700">
                        {Math.round(getScorePercentage(score.overallScore || 0))}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-2">{getScoreBadge(score.overallScore || 0)}</div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift animate-slideInLeft transition-all duration-300 hover:shadow-xl bg-gradient-to-br from-white via-yellow-50/30 to-orange-50/30" style={{ animationDelay: '0.1s' }}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center space-x-2">
                  <CardTitle className="text-sm font-medium text-gray-500">
                    Rank
                  </CardTitle>
                  <Tooltip content="Your position in the global reputation leaderboard">
                    <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                  </Tooltip>
                </div>
                <div className="p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg">
                  <Award className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                    <Award className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <div className="text-4xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                      #{score.rank || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {score.percentile || 0}th percentile
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift animate-slideInLeft transition-all duration-300 hover:shadow-xl bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/30" style={{ animationDelay: '0.2s' }}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center space-x-2">
                  <CardTitle className="text-sm font-medium text-gray-500">
                    Activity
                  </CardTitle>
                  <Tooltip content="Total number of interactions and contributions to the network">
                    <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                  </Tooltip>
                </div>
                <div className="p-2 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-lg">
                  <Activity className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Activity className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      {score.totalInteractions || 0}
                    </div>
                    <div className="text-sm text-gray-500">Total interactions</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-purple-50/20 to-pink-50/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CardTitle>Score Breakdown</CardTitle>
                  <Tooltip content="Visual representation of your reputation across different metrics">
                    <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                  </Tooltip>
                </div>
                <Zap className="w-5 h-5 text-purple-600" />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <defs>
                      <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0.6}/>
                      </linearGradient>
                    </defs>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis
                      dataKey="metric"
                      style={{ fontSize: '12px', fill: '#6b7280', fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      style={{ fontSize: '10px', fill: '#9ca3af' }}
                    />
                    <Radar
                      name="Score"
                      dataKey="value"
                      stroke="url(#radarGradient)"
                      fill="url(#radarGradient)"
                      fillOpacity={0.6}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-blue-50/20 to-cyan-50/20" style={{ animationDelay: '0.1s' }}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CardTitle>Score History</CardTitle>
                  <Tooltip content="Track how your reputation score has changed over time">
                    <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                  </Tooltip>
                </div>
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={history}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString()
                      }
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="url(#lineGradient)"
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, fill: '#2563eb' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Details */}
          <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-indigo-50/20 to-purple-50/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-indigo-600" />
                <span>Reputation Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="text-sm text-gray-500 font-medium">Base Reputation</div>
                    <Tooltip content="Your core reputation score before any multipliers or bonuses are applied">
                      <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                    {score.baseReputation || 0}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${getScorePercentage(score.baseReputation || 0)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="text-sm text-gray-500 font-medium">Stake Weight</div>
                    <Tooltip content="Bonus reputation earned from staking tokens in the network">
                      <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                    {score.stakeWeight || 0}%
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${score.stakeWeight || 0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="text-sm text-gray-500 font-medium">Tier Multiplier</div>
                    <Tooltip content="Reputation multiplier based on your current tier level">
                      <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {score.multiplier || 1}x
                  </div>
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500">
                    {score.tier || 'Bronze'}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="text-sm text-gray-500 font-medium">Final Score</div>
                    <Tooltip content="Your total reputation after applying all multipliers and bonuses">
                      <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    {score.finalReputation || score.score || 0}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${getScorePercentage(score.finalReputation || score.score || 0)}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Leaderboard */}
      {leaderboard.length > 0 && (
        <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-amber-50/20 to-yellow-50/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-amber-600" />
              <span>Top Reputation Holders</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leaderboard.map((user, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 via-white to-gray-50 rounded-xl hover:shadow-lg transition-all duration-300 cursor-pointer group hover-lift border border-gray-100 hover:border-blue-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 bg-gradient-to-br ${
                      index === 0 ? 'from-yellow-400 to-yellow-600' :
                      index === 1 ? 'from-gray-300 to-gray-500' :
                      index === 2 ? 'from-orange-400 to-orange-600' :
                      'from-blue-400 to-purple-600'
                    } rounded-full flex items-center justify-center text-white font-bold shadow-md group-hover:scale-110 transition-transform duration-300`}>
                      {index === 0 ? '👑' : index + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {user.address?.slice(0, 6)}...{user.address?.slice(-4)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {user.totalInteractions || 0} interactions
                      </div>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {user.score || 0}
                    </div>
                    {getScoreBadge(user.score || 0)}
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

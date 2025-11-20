import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Tooltip } from '@/components/ui/Tooltip'
import { TierBadge, TierCard } from '@/components/ui/TierBadge'
import { stakingApi } from '@/services/api'
import { useWallet } from '@/hooks/useWallet'
import { Coins, TrendingUp, Award, Users, Percent, Info } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer } from 'recharts'
import { getErrorMessage } from '@/utils/errors'

type Tier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'None'

const tierConfig = [
  {
    tier: 'Bronze' as Tier,
    stakeAmount: '100+',
    requirements: 'Minimum 100 TRAC staked',
    minStake: 100,
    multiplier: 1.1,
    benefits: [
      'Basic governance rights',
      '1.1x reputation multiplier',
      'Access to community forums',
    ],
  },
  {
    tier: 'Silver' as Tier,
    stakeAmount: '1,000+',
    requirements: 'Minimum 1,000 TRAC staked',
    minStake: 1000,
    multiplier: 1.25,
    benefits: [
      'Enhanced governance power',
      '1.25x reputation multiplier',
      'Priority support',
      'Early feature access',
    ],
  },
  {
    tier: 'Gold' as Tier,
    stakeAmount: '10,000+',
    requirements: 'Minimum 10,000 TRAC staked',
    minStake: 10000,
    multiplier: 1.5,
    benefits: [
      'High governance influence',
      '1.5x reputation multiplier',
      'VIP support',
      'Beta testing access',
      'Exclusive events',
    ],
  },
  {
    tier: 'Platinum' as Tier,
    stakeAmount: '100,000+',
    requirements: 'Minimum 100,000 TRAC staked',
    minStake: 100000,
    multiplier: 2.0,
    benefits: [
      'Maximum governance power',
      '2.0x reputation multiplier',
      'Dedicated account manager',
      'Advisory board access',
      'Founder benefits',
    ],
  },
]

export function Staking() {
  const { address } = useWallet()
  const [stakeAmount, setStakeAmount] = useState('')
  const [unstakeAmount, setUnstakeAmount] = useState('')
  const [stakeInfo, setStakeInfo] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [topStakers, setTopStakers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const getUserTier = (): Tier => {
    if (!stakeInfo) return 'None'
    const stakedAmount = parseFloat(stakeInfo.amount || '0') / 1e18

    if (stakedAmount >= 100000) return 'Platinum'
    if (stakedAmount >= 10000) return 'Gold'
    if (stakedAmount >= 1000) return 'Silver'
    if (stakedAmount >= 100) return 'Bronze'
    return 'None'
  }

  useEffect(() => {
    loadData()
  }, [address])

  const loadData = async () => {
    try {
      const statsRes = await stakingApi.getStats()

      // Handle backend response format
      if (statsRes.data.success && statsRes.data.data) {
        setStats(statsRes.data.data)
      } else {
        setStats(statsRes.data)
      }

      // Load top stakers (optional - might not exist)
      try {
        const topRes = await stakingApi.getTopStakers(10)
        if (topRes.data.success && topRes.data.data) {
          setTopStakers(topRes.data.data.stakers || [])
        } else {
          setTopStakers(topRes.data.stakers || [])
        }
      } catch (err) {
        console.log('Top stakers not available')
      }

      if (address) {
        const infoRes = await stakingApi.getStakeInfo(address)

        // Handle backend response format
        if (infoRes.data.success && infoRes.data.data) {
          setStakeInfo(infoRes.data.data)
        } else {
          setStakeInfo(infoRes.data)
        }
      }
    } catch (error: any) {
      console.error('Error loading staking data:', error)
      alert(`Failed to load staking data: ${getErrorMessage(error)}`)
    }
  }

  const handleStake = async () => {
    if (!address || !stakeAmount) {
      alert('Please connect wallet and enter amount')
      return
    }

    setLoading(true)
    try {
      await stakingApi.stake(address, stakeAmount)
      alert('Stake successful!')
      setStakeAmount('')
      loadData()
    } catch (error: any) {
      console.error('Error staking:', error)
      alert(`Failed to stake: ${getErrorMessage(error)}`)
    } finally {
      setLoading(false)
    }
  }

  const handleUnstake = async () => {
    if (!address || !unstakeAmount) {
      alert('Please connect wallet and enter amount')
      return
    }

    setLoading(true)
    try {
      await stakingApi.unstake(address, unstakeAmount)
      alert('Unstake successful!')
      setUnstakeAmount('')
      loadData()
    } catch (error: any) {
      console.error('Error unstaking:', error)
      alert(`Failed to unstake: ${getErrorMessage(error)}`)
    } finally {
      setLoading(false)
    }
  }

  const chartData = topStakers.slice(0, 5).map((staker, index) => ({
    name: `User ${index + 1}`,
    stake: parseFloat(staker.amount || '0') / 1e18,
  }))

  const userTier = getUserTier()

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Skeleton Header */}
        <div className="space-y-2">
          <div className="h-8 w-48 skeleton rounded"></div>
          <div className="h-4 w-96 skeleton rounded"></div>
        </div>

        {/* Skeleton Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-scaleIn">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="h-4 w-24 skeleton rounded"></div>
                  <div className="h-8 w-32 skeleton rounded"></div>
                  <div className="h-3 w-20 skeleton rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Skeleton Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-scaleIn">
              <CardContent className="pt-6">
                <div className="h-48 skeleton rounded"></div>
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
          Staking
        </h1>
        <p className="text-gray-600 mt-1">
          Stake TRAC tokens to earn reputation and governance rights
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              <Tooltip content="Total amount of TRAC tokens staked across all users">
                <div className="flex items-center space-x-1 cursor-help">
                  <span>Total Staked</span>
                  <Info className="w-3 h-3 text-gray-400" />
                </div>
              </Tooltip>
            </CardTitle>
            <div className="p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg">
              <Coins className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
              {(parseFloat(stats?.totalStaked || '0') / 1e18).toFixed(2)} TRAC
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Across {stats?.totalStakers || 0} stakers
            </p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.1s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              <Tooltip content="Number of unique addresses with active stakes">
                <div className="flex items-center space-x-1 cursor-help">
                  <span>Total Stakers</span>
                  <Info className="w-3 h-3 text-gray-400" />
                </div>
              </Tooltip>
            </CardTitle>
            <div className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg">
              <Users className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              {stats?.totalStakers || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Active participants</p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.2s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              <Tooltip content="Average amount staked per user">
                <div className="flex items-center space-x-1 cursor-help">
                  <span>Average Stake</span>
                  <Info className="w-3 h-3 text-gray-400" />
                </div>
              </Tooltip>
            </CardTitle>
            <div className="p-2 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
              {(parseFloat(stats?.averageStake || '0') / 1e18).toFixed(2)} TRAC
            </div>
            <p className="text-xs text-muted-foreground mt-1">Per staker</p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.3s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              <Tooltip content="Annual Percentage Yield for staking rewards">
                <div className="flex items-center space-x-1 cursor-help">
                  <span>APY</span>
                  <Info className="w-3 h-3 text-gray-400" />
                </div>
              </Tooltip>
            </CardTitle>
            <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg">
              <Percent className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
              {stats?.apy || 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Estimated returns</p>
          </CardContent>
        </Card>
      </div>

      {/* Staking Tiers */}
      <div className="space-y-4 animate-scaleIn">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Staking Tiers
          </h2>
          {userTier !== 'None' && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Your Tier:</span>
              <TierBadge tier={userTier} showMultiplier={true} />
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tierConfig.map((config) => (
            <TierCard
              key={config.tier}
              tier={config.tier}
              stakeAmount={config.stakeAmount}
              requirements={config.requirements}
              benefits={config.benefits}
              isActive={userTier === config.tier}
              className="animate-scaleIn"
            />
          ))}
        </div>
      </div>

      {/* User Stake Info */}
      {address && stakeInfo && (
        <Card className="hover-lift animate-scaleIn">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Your Staking Position</CardTitle>
              <TierBadge tier={userTier} showIcon={true} showMultiplier={true} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6 transition-all duration-300 hover:shadow-lg hover:scale-105">
                <div className="flex items-center space-x-3 mb-2">
                  <Coins className="w-6 h-6 text-blue-600" />
                  <span className="text-sm text-gray-600">Staked Amount</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  {(parseFloat(stakeInfo.amount || '0') / 1e18).toFixed(4)}
                </div>
                <div className="text-sm text-gray-500">TRAC</div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 transition-all duration-300 hover:shadow-lg hover:scale-105">
                <div className="flex items-center space-x-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                  <span className="text-sm text-gray-600">Rewards Earned</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  {(parseFloat(stakeInfo.rewards || '0') / 1e18).toFixed(4)}
                </div>
                <div className="text-sm text-gray-500">TRAC</div>
              </div>

              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg p-6 transition-all duration-300 hover:shadow-lg hover:scale-105">
                <div className="flex items-center space-x-3 mb-2">
                  <Award className="w-6 h-6 text-yellow-600" />
                  <span className="text-sm text-gray-600">Staking Since</span>
                </div>
                <div className="text-lg font-bold text-gray-900">
                  {new Date(stakeInfo.stakedAt).toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-500">
                  {Math.floor(
                    (Date.now() - new Date(stakeInfo.stakedAt).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )}{' '}
                  days
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stake/Unstake Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover-lift animate-scaleIn">
          <CardHeader>
            <CardTitle>Stake Tokens</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (TRAC)
              </label>
              <Input
                type="number"
                placeholder="0.0"
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
              />
            </div>
            <Button
              onClick={handleStake}
              disabled={loading || !address || !stakeAmount}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600"
            >
              {loading ? 'Staking...' : 'Stake TRAC'}
            </Button>
            <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-900">
              <p className="font-medium mb-1">Benefits of Staking:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-800">
                <li>Earn reputation score boosts</li>
                <li>Participate in governance votes</li>
                <li>Receive staking rewards (APY: {stats?.apy || 0}%)</li>
                <li>Unlock premium features</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle>Unstake Tokens</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (TRAC)
              </label>
              <Input
                type="number"
                placeholder="0.0"
                value={unstakeAmount}
                onChange={(e) => setUnstakeAmount(e.target.value)}
                max={stakeInfo ? parseFloat(stakeInfo.amount) / 1e18 : 0}
              />
              {stakeInfo && (
                <p className="text-xs text-gray-500 mt-1">
                  Available: {(parseFloat(stakeInfo.amount || '0') / 1e18).toFixed(4)}{' '}
                  TRAC
                </p>
              )}
            </div>
            <Button
              onClick={handleUnstake}
              disabled={loading || !address || !unstakeAmount}
              variant="outline"
              className="w-full"
            >
              {loading ? 'Unstaking...' : 'Unstake TRAC'}
            </Button>
            <div className="bg-yellow-50 rounded-lg p-4 text-sm text-yellow-900">
              <p className="font-medium mb-1">Unstaking Period:</p>
              <p className="text-yellow-800">
                Unstaking requires a 7-day cooldown period. Your tokens will be
                available for withdrawal after this period.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staking Distribution Chart */}
      <Card className="hover-lift animate-scaleIn">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <span>Top Stakers Distribution</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <defs>
                <linearGradient id="colorStake" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <ChartTooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar
                dataKey="stake"
                fill="url(#colorStake)"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Stakers List */}
      <Card className="hover-lift animate-scaleIn">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-yellow-600" />
            <span>Leaderboard</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topStakers.length > 0 ? (
              topStakers.map((staker, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-102 cursor-pointer group ${
                    index === 0
                      ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 hover:from-yellow-100 hover:to-yellow-200'
                      : index === 1
                      ? 'bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200'
                      : index === 2
                      ? 'bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200'
                      : 'bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white shadow-md transition-transform duration-300 group-hover:scale-110 ${
                        index === 0
                          ? 'bg-gradient-to-br from-yellow-400 to-yellow-600'
                          : index === 1
                          ? 'bg-gradient-to-br from-gray-300 to-gray-500'
                          : index === 2
                          ? 'bg-gradient-to-br from-orange-400 to-orange-600'
                          : 'bg-gradient-to-br from-blue-400 to-blue-600'
                      }`}
                    >
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {staker.address?.slice(0, 6)}...{staker.address?.slice(-4)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {staker.stakingDays || 0} days staking
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {(parseFloat(staker.amount || '0') / 1e18).toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-500">TRAC</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 font-medium">No stakers yet</p>
                <p className="text-sm text-gray-400 mt-1">Be the first to stake and top the leaderboard!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Tooltip } from '@/components/ui/Tooltip'
import { TierBadge, TierCard } from '@/components/ui/TierBadge'
import { stakingApi } from '@/services/api'
import { useWallet } from '@/hooks/useWallet'
import { Coins, TrendingUp, Award, Users, Percent, Info, AlertCircle, CheckCircle, Loader } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer } from 'recharts'
import { getErrorMessage } from '@/utils/errors'

// Import blockchain utilities - PRODUCTION with V2 ABI
import {
  StakingContract,
  TokenContract,
  getProvider,
  getSigner,
  CONTRACT_ADDRESSES,
  switchNetwork,
  getCurrentNetwork,
  parseContractError,
  formatTimeRemaining
} from '@/utils/contracts-origintrail'

type Tier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'None'

type TxStatus = 'idle' | 'approving' | 'approved' | 'staking' | 'unstaking' | 'success' | 'error'

const tierConfig = [
  {
    tier: 'Bronze' as Tier,
    stakeAmount: '1,000+',
    requirements: 'Minimum 1,000 TRAC staked',
    minStake: 1000,
    multiplier: 1.1,
    benefits: [
      'Basic governance rights',
      '1.1x reputation multiplier',
      'Access to community forums',
    ],
  },
  {
    tier: 'Silver' as Tier,
    stakeAmount: '10,000+',
    requirements: 'Minimum 10,000 TRAC staked',
    minStake: 10000,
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
    stakeAmount: '100,000+',
    requirements: 'Minimum 100,000 TRAC staked',
    minStake: 100000,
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
    stakeAmount: '1,000,000+',
    requirements: 'Minimum 1,000,000 TRAC staked',
    minStake: 1000000,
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
  const [neuroAmount, setNeuroAmount] = useState('0')
  const [stakeInfo, setStakeInfo] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [topStakers, setTopStakers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // Blockchain state
  const [txStatus, setTxStatus] = useState<TxStatus>('idle')
  const [txHash, setTxHash] = useState('')
  const [txMessage, setTxMessage] = useState('')
  const [tracBalance, setTracBalance] = useState('0')
  const [neuroBalance, setNeuroBalance] = useState('0')
  const [tracAllowance, setTracAllowance] = useState('0')
  const [wrongNetwork, setWrongNetwork] = useState(false)

  const getTierFromAmount = (amount: number): Tier => {
    if (amount >= 1000000) return 'Platinum'
    if (amount >= 100000) return 'Gold'
    if (amount >= 10000) return 'Silver'
    if (amount >= 1000) return 'Bronze'
    return 'None'
  }

  const getUserTier = (): Tier => {
    if (!stakeInfo) return 'None'
    const stakedAmount = parseFloat(stakeInfo.tracAmount || stakeInfo.amount || '0')
    return getTierFromAmount(stakedAmount)
  }

  // Check network and load blockchain data
  useEffect(() => {
    if (address) {
      checkNetwork()
      loadBlockchainData()
    }
  }, [address])

  // Load API data (stats, leaderboard)
  useEffect(() => {
    loadApiData()
  }, [address])

  const checkNetwork = async () => {
    try {
      const currentChainId = await getCurrentNetwork()
      const expectedChainId = '0x7FB' // 2043 NeuroWeb Testnet

      if (currentChainId !== expectedChainId) {
        setWrongNetwork(true)
        setTxMessage(`Wrong network! Please switch to NeuroWeb Testnet (Chain ID: 2043)`)
      } else {
        setWrongNetwork(false)
        setTxMessage('')
      }
    } catch (error) {
      console.error('Network check failed:', error)
    }
  }

  const handleSwitchNetwork = async () => {
    try {
      await switchNetwork('0x7FB') // 2043
      setWrongNetwork(false)
      setTxMessage('Network switched successfully!')
      setTimeout(() => {
        loadBlockchainData()
        setTxMessage('')
      }, 2000)
    } catch (error: any) {
      console.error('Network switch failed:', error)
      const errorMsg = getErrorMessage(error)
      setTxMessage(errorMsg)
    }
  }

  const loadBlockchainData = async () => {
    if (!address) return

    try {
      const provider = getProvider()
      if (!provider) {
        setTxMessage('Please install MetaMask')
        return
      }

      const network = CONTRACT_ADDRESSES.neurowebTestnet

      // Initialize contracts
      const tracToken = new TokenContract(network.trac, provider)
      const stakingContract = new StakingContract(network.staking, provider)

      // Load balances
      const [trac, neuro] = await Promise.all([
        tracToken.getBalance(address),
        provider.getBalance(address)
      ])

      setTracBalance(parseFloat(trac).toFixed(2))
      setNeuroBalance((parseFloat(neuro.toString()) / 1e12).toFixed(4)) // MNEURO: 12 decimals!

      // Load allowance
      const allowance = await tracToken.getAllowance(address, network.staking)
      setTracAllowance(allowance)

      // Load stake info from contract
      const stake = await stakingContract.getStakeInfo(address)
      if (parseFloat(stake.tracAmount) > 0) {
        setStakeInfo({
          tracAmount: stake.tracAmount,
          neuroAmount: stake.neuroAmount,
          stakedAt: stake.stakedAt * 1000, // Convert to ms
          unlockedAt: stake.unlockedAt,
          tier: stake.tier,
          reputationBoost: stake.reputationBoost,
          isSlashed: stake.isSlashed,
          amount: parseFloat(stake.tracAmount) * 1e18, // For compatibility with tier calc
        })
      } else {
        setStakeInfo(null)
      }

    } catch (error: any) {
      console.error('Error loading blockchain data:', error)
      setTxMessage(`Failed to load data: ${parseContractError(error)}`)
    }
  }

  const loadApiData = async () => {
    try {
      // Load stats from API
      const statsRes = await stakingApi.getStats()
      if (statsRes.data.success && statsRes.data.data) {
        setStats(statsRes.data.data)
      } else {
        setStats(statsRes.data)
      }

      // Load top stakers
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
    } catch (error: any) {
      console.error('Error loading API data:', error)
    }
  }

  const handleStake = async () => {
    if (!address || !stakeAmount) {
      setTxMessage('Please connect wallet and enter amount')
      return
    }

    if (wrongNetwork) {
      setTxMessage('Please switch to NeuroWeb Testnet first')
      return
    }

    const amount = parseFloat(stakeAmount)
    if (amount < 1000) {
      setTxMessage('Minimum stake is 1,000 TRAC (Bronze tier)')
      return
    }

    if (amount > parseFloat(tracBalance)) {
      setTxMessage(`Insufficient TRAC balance. You have ${tracBalance} TRAC`)
      return
    }

    setLoading(true)
    setTxStatus('idle')
    setTxHash('')
    setTxMessage('')

    try {
      const provider = getProvider()
      if (!provider) throw new Error('MetaMask not installed')

      const signer = getSigner(provider)
      const network = CONTRACT_ADDRESSES.neurowebTestnet

      const tracToken = new TokenContract(network.trac, provider)
      const stakingContract = new StakingContract(network.staking, provider)

      // Step 1: Check and approve TRAC if needed
      const currentAllowance = parseFloat(await tracToken.getAllowance(address, network.staking))

      if (currentAllowance < amount) {
        setTxStatus('approving')
        setTxMessage(`Approving ${stakeAmount} TRAC... Please confirm in MetaMask`)

        const approvalReceipt = await tracToken.approve(
          network.staking,
          stakeAmount,
          signer
        )

        setTxStatus('approved')
        setTxHash(approvalReceipt.transactionHash)
        setTxMessage(`✅ Approval confirmed! TX: ${approvalReceipt.transactionHash.slice(0, 10)}...`)

        // Update allowance
        const newAllowance = await tracToken.getAllowance(address, network.staking)
        setTracAllowance(newAllowance)

        // Wait a bit for user to see approval success
        await new Promise(resolve => setTimeout(resolve, 2000))
      } else {
        setTxMessage(`✅ TRAC already approved`)
      }

      // Step 2: Stake on-chain
      setTxStatus('staking')
      setTxMessage(`Staking ${stakeAmount} TRAC... Please confirm in MetaMask`)

      const stakeReceipt = await stakingContract.stake(
        stakeAmount,
        neuroAmount, // Optional NEURO amount
        signer
      )

      setTxStatus('success')
      setTxHash(stakeReceipt.transactionHash)
      setTxMessage(`✅ Stake successful! TX: ${stakeReceipt.transactionHash.slice(0, 10)}...`)

      // Clear form
      setStakeAmount('')
      setNeuroAmount('0')

      // Wait a bit for blockchain to update (2 blocks = ~12 seconds)
      setTxMessage(`✅ Stake successful! Waiting for blockchain to update...`)
      await new Promise(resolve => setTimeout(resolve, 15000))

      // Reload data after blockchain has updated
      setTxMessage(`✅ Reloading your stake data...`)
      await loadBlockchainData()
      await loadApiData()

      setTxMessage(`✅ Complete! Your stake has been updated.`)

      // Show success for a bit
      setTimeout(() => {
        setTxStatus('idle')
        setTxMessage('')
      }, 3000)

    } catch (error: any) {
      console.error('Error staking:', error)
      setTxStatus('error')

      const errorMsg = parseContractError(error)

      // User rejected transaction
      if (error.code === 4001 || errorMsg.includes('user rejected')) {
        setTxMessage('❌ Transaction cancelled by user')
      } else {
        setTxMessage(`❌ Staking failed: ${errorMsg}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleUnstake = async () => {
    if (!address) {
      setTxMessage('Please connect wallet')
      return
    }

    if (wrongNetwork) {
      setTxMessage('Please switch to NeuroWeb Testnet first')
      return
    }

    if (!stakeInfo || parseFloat(stakeInfo.tracAmount) === 0) {
      setTxMessage('No active stake to unstake')
      return
    }

    // Check if unlock period has passed
    const now = Math.floor(Date.now() / 1000)
    if (stakeInfo.unlockedAt > now) {
      const remaining = formatTimeRemaining(stakeInfo.unlockedAt)
      setTxMessage(`❌ Cannot unstake yet. Lock period: ${remaining}`)
      return
    }

    setLoading(true)
    setTxStatus('unstaking')
    setTxHash('')
    setTxMessage('Unstaking... Please confirm in MetaMask')

    try {
      const provider = getProvider()
      if (!provider) throw new Error('MetaMask not installed')

      const signer = getSigner(provider)
      const network = CONTRACT_ADDRESSES.neurowebTestnet

      const stakingContract = new StakingContract(network.staking, provider)

      const unstakeReceipt = await stakingContract.unstake(signer)

      setTxStatus('success')
      setTxHash(unstakeReceipt.transactionHash)
      setTxMessage(`✅ Unstake successful! TX: ${unstakeReceipt.transactionHash.slice(0, 10)}...`)

      // Reload data
      await loadBlockchainData()
      await loadApiData()

      setTimeout(() => {
        setTxStatus('idle')
        setTxMessage('')
      }, 5000)

    } catch (error: any) {
      console.error('Error unstaking:', error)
      setTxStatus('error')

      const errorMsg = parseContractError(error)
      if (error.code === 4001 || errorMsg.includes('user rejected')) {
        setTxMessage('❌ Transaction cancelled by user')
      } else {
        setTxMessage(`❌ Unstaking failed: ${errorMsg}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleEmergencyUnstake = async () => {
    if (!address) {
      setTxMessage('Please connect wallet')
      return
    }

    if (!window.confirm(
      'Emergency unstake incurs a 10% penalty. Are you sure you want to continue?'
    )) {
      return
    }

    setLoading(true)
    setTxStatus('unstaking')
    setTxMessage('Emergency unstaking (10% penalty)... Please confirm in MetaMask')

    try {
      const provider = getProvider()
      if (!provider) throw new Error('MetaMask not installed')

      const signer = getSigner(provider)
      const network = CONTRACT_ADDRESSES.neurowebTestnet

      const stakingContract = new StakingContract(network.staking, provider)

      const receipt = await stakingContract.emergencyUnstake(signer)

      setTxStatus('success')
      setTxHash(receipt.transactionHash)
      setTxMessage(`✅ Emergency unstake successful! TX: ${receipt.transactionHash.slice(0, 10)}...`)

      await loadBlockchainData()
      await loadApiData()

      setTimeout(() => {
        setTxStatus('idle')
        setTxMessage('')
      }, 5000)

    } catch (error: any) {
      console.error('Error emergency unstaking:', error)
      setTxStatus('error')
      setTxMessage(`❌ Emergency unstake failed: ${parseContractError(error)}`)
    } finally {
      setLoading(false)
    }
  }

  const chartData = topStakers.slice(0, 5).map((staker, index) => ({
    name: `User ${index + 1}`,
    stake: parseFloat(staker.amount || '0') / 1e18,
  }))

  const userTier = getUserTier()

  // Transaction Status Banner
  const TxStatusBanner = () => {
    if (!txMessage && txStatus === 'idle') return null

    const statusConfig = {
      approving: { icon: Loader, color: 'blue', spinning: true },
      approved: { icon: CheckCircle, color: 'green', spinning: false },
      staking: { icon: Loader, color: 'blue', spinning: true },
      unstaking: { icon: Loader, color: 'blue', spinning: true },
      success: { icon: CheckCircle, color: 'green', spinning: false },
      error: { icon: AlertCircle, color: 'red', spinning: false },
      idle: { icon: Info, color: 'blue', spinning: false },
    }

    const config = statusConfig[txStatus]
    const Icon = config.icon

    return (
      <div className={`mb-6 p-4 rounded-xl border-2 ${
        config.color === 'green' ? 'bg-green-50 border-green-200' :
        config.color === 'red' ? 'bg-red-50 border-red-200' :
        'bg-blue-50 border-blue-200'
      } animate-scaleIn`}>
        <div className="flex items-start space-x-3">
          <Icon className={`w-5 h-5 mt-0.5 ${
            config.color === 'green' ? 'text-green-600' :
            config.color === 'red' ? 'text-red-600' :
            'text-blue-600'
          } ${config.spinning ? 'animate-spin' : ''}`} />
          <div className="flex-1">
            <p className={`font-medium ${
              config.color === 'green' ? 'text-green-900' :
              config.color === 'red' ? 'text-red-900' :
              'text-blue-900'
            }`}>
              {txMessage}
            </p>
            {txHash && (
              <a
                href={`https://neuroweb-testnet.subscan.io/extrinsic/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 underline mt-1 inline-block"
              >
                View on Explorer →
              </a>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Wrong Network Banner Component (shown inline, not blocking)
  const WrongNetworkBanner = () => {
    if (!wrongNetwork || !address) return null
    return (
      <Card className="border-2 border-yellow-200 bg-yellow-50 mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-8 h-8 text-yellow-600" />
              <div>
                <h3 className="font-bold text-yellow-900">Switch Network to Stake</h3>
                <p className="text-sm text-yellow-800">
                  Switch to <strong>NeuroWeb Testnet (Chain ID: 2043)</strong> to stake tokens.
                </p>
              </div>
            </div>
            <Button
              onClick={handleSwitchNetwork}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              Switch Network
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="space-y-2">
          <div className="h-8 w-48 skeleton rounded"></div>
          <div className="h-4 w-96 skeleton rounded"></div>
        </div>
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
      </div>

      {/* Wrong Network Warning */}
      <WrongNetworkBanner />

      {/* Transaction Status */}
      <TxStatusBanner />

      {/* Wallet Balances */}
      {address && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">TRAC Balance</p>
                  <p className="text-2xl font-bold text-blue-900">{tracBalance}</p>
                </div>
                <Coins className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">MNEURO Balance</p>
                  <p className="text-2xl font-bold text-purple-900">{neuroBalance}</p>
                </div>
                <Coins className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staked</CardTitle>
            <div className="p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg">
              <Coins className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
              {parseFloat(stats?.totalStaked || '0').toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TRAC
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.totalStakers || 0} stakers
            </p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.1s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stakers</CardTitle>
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
            <CardTitle className="text-sm font-medium">Average Stake</CardTitle>
            <div className="p-2 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
              {parseFloat(stats?.averageStake || '0').toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TRAC
            </div>
            <p className="text-xs text-muted-foreground mt-1">Per staker</p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.3s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">APY</CardTitle>
            <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg">
              <Percent className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
              {stats?.apy || 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Returns</p>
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
      {address && stakeInfo && parseFloat(stakeInfo.tracAmount) > 0 && (
        <Card className="hover-lift animate-scaleIn border-2 border-blue-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Your Staking Position</CardTitle>
              <TierBadge tier={userTier} showIcon={true} showMultiplier={true} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6 transition-all duration-300 hover:shadow-lg hover:scale-105">
                <div className="flex items-center space-x-3 mb-2">
                  <Coins className="w-6 h-6 text-blue-600" />
                  <span className="text-sm text-gray-600">TRAC Staked</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  {parseFloat(stakeInfo.tracAmount).toFixed(2)}
                </div>
                <div className="text-sm text-gray-500">TRAC</div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 transition-all duration-300 hover:shadow-lg hover:scale-105">
                <div className="flex items-center space-x-3 mb-2">
                  <Coins className="w-6 h-6 text-purple-600" />
                  <span className="text-sm text-gray-600">NEURO Staked</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  {parseFloat(stakeInfo.neuroAmount).toFixed(4)}
                </div>
                <div className="text-sm text-gray-500">MNEURO</div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 transition-all duration-300 hover:shadow-lg hover:scale-105">
                <div className="flex items-center space-x-3 mb-2">
                  <Award className="w-6 h-6 text-green-600" />
                  <span className="text-sm text-gray-600">Reputation Boost</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  +{stakeInfo.reputationBoost}
                </div>
                <div className="text-sm text-gray-500">points</div>
              </div>

              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg p-6 transition-all duration-300 hover:shadow-lg hover:scale-105">
                <div className="flex items-center space-x-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-yellow-600" />
                  <span className="text-sm text-gray-600">Unlock Status</span>
                </div>
                <div className="text-lg font-bold text-gray-900">
                  {formatTimeRemaining(stakeInfo.unlockedAt)}
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(stakeInfo.stakedAt).toLocaleDateString()}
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
                TRAC Amount (minimum 1,000)
              </label>
              <Input
                type="number"
                placeholder="1000"
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                disabled={loading}
              />
              <p className="text-xs text-gray-500 mt-1">
                Available: {tracBalance} TRAC
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                MNEURO Amount (optional)
              </label>
              <Input
                type="number"
                placeholder="0"
                value={neuroAmount}
                onChange={(e) => setNeuroAmount(e.target.value)}
                disabled={loading}
              />
              <p className="text-xs text-gray-500 mt-1">
                Available: {neuroBalance} MNEURO
              </p>
            </div>

            {parseFloat(tracAllowance) >= parseFloat(stakeAmount || '0') && parseFloat(stakeAmount || '0') > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm text-green-800">
                  ✅ TRAC approved ({parseFloat(tracAllowance).toFixed(2)} TRAC)
                </p>
              </div>
            )}

            <Button
              onClick={handleStake}
              disabled={loading || !address || !stakeAmount || parseFloat(stakeAmount) < 1000}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  {txStatus === 'approving' ? 'Approving...' : txStatus === 'staking' ? 'Staking...' : 'Processing...'}
                </span>
              ) : (
                'Stake TRAC'
              )}
            </Button>

          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle>Unstake Tokens</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stakeInfo && parseFloat(stakeInfo.tracAmount) > 0 ? (
              <>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-2">Current Stake</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {parseFloat(stakeInfo.tracAmount).toFixed(2)} TRAC
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    + {parseFloat(stakeInfo.neuroAmount).toFixed(4)} MNEURO
                  </p>
                </div>

                <Button
                  onClick={handleUnstake}
                  disabled={loading || !address}
                  variant="outline"
                  className="w-full"
                >
                  {loading && txStatus === 'unstaking' ? (
                    <span className="flex items-center justify-center">
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Unstaking...
                    </span>
                  ) : (
                    'Unstake (After Lock Period)'
                  )}
                </Button>

                <Button
                  onClick={handleEmergencyUnstake}
                  disabled={loading || !address}
                  variant="outline"
                  className="w-full border-red-200 text-red-600 hover:bg-red-50"
                >
                  Emergency Unstake (10% Penalty)
                </Button>

                <div className="bg-yellow-50 rounded-lg p-3 text-xs text-yellow-900">
                  <p>Lock ends: {stakeInfo.unlockedAt ? new Date(stakeInfo.unlockedAt * 1000).toLocaleDateString() : 'N/A'}</p>
                  <p>Status: {formatTimeRemaining(stakeInfo.unlockedAt)}</p>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No active stake</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Staking Distribution Chart */}
      {topStakers.length > 0 && (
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
      )}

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
                <Award className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">No stakers yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

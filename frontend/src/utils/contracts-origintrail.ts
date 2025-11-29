import { ethers } from 'ethers'

// ERC-20 Token ABI (minimal interface)
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
]

// Reputation Staking Contract V2 ABI - PRODUCTION with Native NEURO Support
const STAKING_ABI = [
  // V2 Stake Function - PAYABLE (accepts native NEURO via msg.value)
  'function stake(uint256 _tracAmount) external payable',
  'function unstake() external',
  'function emergencyUnstake() external',
  'function stakes(address) view returns (uint256 tracAmount, uint256 neuroAmount, uint256 stakedAt, uint256 unlockedAt, uint8 tier, uint256 reputationBoost, bool isSlashed)',
  'function getEffectiveReputation(address _user) view returns (uint256)',
  'function getStakingTier(address _user) view returns (uint8)',
  'function getTotalStaked(address _user) view returns (uint256)',
  'function totalTracStaked() view returns (uint256)',
  'function totalNeuroStaked() view returns (uint256)',
  'function totalStakers() view returns (uint256)',
  'event Staked(address indexed user, uint256 tracAmount, uint256 neuroAmount, uint8 tier, uint256 timestamp)',
  'event Unstaked(address indexed user, uint256 tracAmount, uint256 neuroAmount, uint256 timestamp)',
]

// Network configuration - OriginTrail DKG Networks
export const NETWORKS = {
  // Testnets (for development)
  neurowebTestnet: {
    chainId: '0x7FB', // 2043 (CORRECT - not 20430!)
    chainName: 'NeuroWeb Testnet',
    nativeCurrency: {
      name: 'MNEURO',
      symbol: 'MNEURO',
      decimals: 18, // MetaMask requires 18, we handle actual 12 decimal conversion in code
    },
    rpcUrls: ['https://lofar-testnet.origin-trail.network'],
    blockExplorerUrls: ['https://neuroweb-testnet.subscan.io/'],
  },
  baseSepolia: {
    chainId: '0x14A34', // 84532
    chainName: 'Base Sepolia',
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://sepolia.base.org'],
    blockExplorerUrls: ['https://sepolia.basescan.org'],
  },
  gnosisChiado: {
    chainId: '0x27D8', // 10200
    chainName: 'Gnosis Chiado',
    nativeCurrency: {
      name: 'Chiado xDAI',
      symbol: 'xDAI',
      decimals: 18,
    },
    rpcUrls: ['https://rpc.chiadochain.net'],
    blockExplorerUrls: ['https://blockscout.chiadochain.net'],
  },

  // Mainnets (for production)
  neurowebMainnet: {
    chainId: '0x7FB', // 2043
    chainName: 'NeuroWeb Mainnet',
    nativeCurrency: {
      name: 'NEURO',
      symbol: 'NEURO',
      decimals: 18, // MetaMask requires 18, we handle actual 12 decimal conversion in code
    },
    rpcUrls: ['https://astrosat-parachain-rpc.origin-trail.network/'],
    blockExplorerUrls: ['https://neuroweb.subscan.io/'],
  },
  baseMainnet: {
    chainId: '0x2105', // 8453
    chainName: 'Base',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://mainnet.base.org'],
    blockExplorerUrls: ['https://basescan.org'],
  },
  gnosisMainnet: {
    chainId: '0x64', // 100
    chainName: 'Gnosis',
    nativeCurrency: {
      name: 'xDAI',
      symbol: 'xDAI',
      decimals: 18,
    },
    rpcUrls: ['https://rpc.gnosischain.com'],
    blockExplorerUrls: ['https://gnosisscan.io'],
  },
}

// Contract addresses for OriginTrail DKG networks - PRODUCTION READY
export const CONTRACT_ADDRESSES = {
  // NeuroWeb Testnet (RECOMMENDED FOR DEVELOPMENT) - PRODUCTION ADDRESSES!
  neurowebTestnet: {
    trac: '0xFfFFFFff00000000000000000000000000000001', // REAL XC20 TRAC (NOT A MOCK!)
    neuro: '0x0000000000000000000000000000000000000000', // Native MNEURO (not ERC20)
    staking: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0xcCcE492F07c866b4f8b0fbA1e0A5f102C8a92a68', // V2 Production
    chainId: 2043, // CORRECT Chain ID
  },

  // Base Sepolia Testnet
  baseSepolia: {
    trac: import.meta.env.VITE_TRAC_TOKEN_ADDRESS || '0x0000000000000000000000000000000000000000',
    neuro: '0x0000000000000000000000000000000000000000',
    staking: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
    chainId: 84532,
  },

  // Gnosis Chiado Testnet
  gnosisChiado: {
    trac: import.meta.env.VITE_TRAC_TOKEN_ADDRESS || '0x0000000000000000000000000000000000000000',
    neuro: '0x0000000000000000000000000000000000000000',
    staking: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
    chainId: 10200,
  },

  // NeuroWeb Mainnet
  neurowebMainnet: {
    trac: '0xFfFFFFff00000000000000000000000000000001', // REAL XC20 TRAC
    neuro: '0x0000000000000000000000000000000000000000', // Native NEURO (not ERC20)
    staking: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
    chainId: 2043,
  },

  // Base Mainnet
  baseMainnet: {
    trac: import.meta.env.VITE_TRAC_TOKEN_ADDRESS || '0x0000000000000000000000000000000000000000',
    neuro: '0x0000000000000000000000000000000000000000',
    staking: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
    chainId: 8453,
  },

  // Gnosis Mainnet
  gnosisMainnet: {
    trac: import.meta.env.VITE_TRAC_TOKEN_ADDRESS || '0x0000000000000000000000000000000000000000',
    neuro: '0x0000000000000000000000000000000000000000',
    staking: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
    chainId: 100,
  },
}

/**
 * Get network config by chain ID
 */
export function getNetworkByChainId(chainId: number) {
  return Object.values(CONTRACT_ADDRESSES).find(network => network.chainId === chainId)
}

/**
 * ERC-20 Token Contract Wrapper
 */
export class TokenContract {
  private contract: ethers.Contract
  private provider: ethers.providers.Provider
  public address: string

  constructor(tokenAddress: string, provider: ethers.providers.Provider) {
    this.address = tokenAddress
    this.provider = provider
    this.contract = new ethers.Contract(tokenAddress, ERC20_ABI, provider)
  }

  async getBalance(address: string): Promise<string> {
    try {
      const balance = await this.contract.balanceOf(address)
      const decimals = await this.contract.decimals()
      return ethers.utils.formatUnits(balance, decimals)
    } catch (error) {
      console.error('Error getting balance:', error)
      return '0'
    }
  }

  async getAllowance(owner: string, spender: string): Promise<string> {
    try {
      const allowance = await this.contract.allowance(owner, spender)
      const decimals = await this.contract.decimals()
      return ethers.utils.formatUnits(allowance, decimals)
    } catch (error) {
      console.error('Error getting allowance:', error)
      return '0'
    }
  }

  async approve(
    spender: string,
    amount: string,
    signer: ethers.Signer
  ): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)
    const decimals = await this.contract.decimals()
    const amountWei = ethers.utils.parseUnits(amount, decimals)

    const tx = await contractWithSigner.approve(spender, amountWei)
    console.log('Approval transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Approval confirmed:', receipt.transactionHash)

    return receipt
  }

  async approveMax(
    spender: string,
    signer: ethers.Signer
  ): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)

    const tx = await contractWithSigner.approve(spender, ethers.constants.MaxUint256)
    console.log('Max approval transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Max approval confirmed:', receipt.transactionHash)

    return receipt
  }

  async getTokenInfo(): Promise<{ name: string; symbol: string; decimals: number }> {
    try {
      const [name, symbol, decimals] = await Promise.all([
        this.contract.name(),
        this.contract.symbol(),
        this.contract.decimals(),
      ])

      return { name, symbol, decimals }
    } catch (error) {
      console.error('Error getting token info:', error)
      return { name: 'Unknown', symbol: 'UNKNOWN', decimals: 18 }
    }
  }

  async transfer(
    to: string,
    amount: string,
    signer: ethers.Signer
  ): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)
    const decimals = await this.contract.decimals()
    const amountWei = ethers.utils.parseUnits(amount, decimals)

    const tx = await contractWithSigner.transfer(to, amountWei)
    console.log('Transfer transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Transfer confirmed:', receipt.transactionHash)

    return receipt
  }
}

/**
 * Reputation Staking Contract V2 Wrapper - PRODUCTION
 */
export class StakingContract {
  private contract: ethers.Contract
  private provider: ethers.providers.Provider
  public address: string

  constructor(stakingAddress: string, provider: ethers.providers.Provider) {
    this.address = stakingAddress
    this.provider = provider
    this.contract = new ethers.Contract(stakingAddress, STAKING_ABI, provider)
  }

  /**
   * Stake tokens (V2 - Payable for native NEURO)
   * @param tracAmount Amount of TRAC to stake (in TRAC units, not wei)
   * @param neuroAmount Amount of NEURO to stake (in NEURO units, not wei) - optional
   * @param signer Wallet signer
   */
  async stake(
    tracAmount: string,
    neuroAmount: string = '0',
    signer: ethers.Signer
  ): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)

    // TRAC has 18 decimals
    const tracWei = ethers.utils.parseUnits(tracAmount, 18)

    // MNEURO has 12 decimals! (Not 18)
    const neuroWei = neuroAmount && parseFloat(neuroAmount) > 0
      ? ethers.utils.parseUnits(neuroAmount, 12)
      : ethers.BigNumber.from(0)

    // V2 Contract: stake(uint256 _tracAmount) payable
    // msg.value = NEURO amount
    const tx = await contractWithSigner.stake(tracWei, {
      value: neuroWei,
      gasLimit: 500000, // Increased gas limit for safety
    })
    console.log('✅ Stake transaction sent:', tx.hash)
    console.log(`   TRAC: ${tracAmount}, NEURO: ${neuroAmount}`)

    const receipt = await tx.wait(1)
    console.log('✅ Stake confirmed in block:', receipt.blockNumber)
    console.log('   Transaction:', receipt.transactionHash)

    return receipt
  }

  /**
   * Unstake tokens (after lock period)
   */
  async unstake(signer: ethers.Signer): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)

    const tx = await contractWithSigner.unstake({
      gasLimit: 300000,
    })
    console.log('Unstake transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Unstake confirmed:', receipt.transactionHash)

    return receipt
  }

  /**
   * Emergency unstake with 10% penalty (anytime)
   */
  async emergencyUnstake(signer: ethers.Signer): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)

    const tx = await contractWithSigner.emergencyUnstake({
      gasLimit: 300000,
    })
    console.log('Emergency unstake transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Emergency unstake confirmed:', receipt.transactionHash)

    return receipt
  }

  /**
   * Get stake information for an address
   */
  async getStakeInfo(address: string): Promise<{
    tracAmount: string
    neuroAmount: string
    stakedAt: number
    unlockedAt: number
    tier: number
    reputationBoost: string
    isSlashed: boolean
  }> {
    try {
      const stake = await this.contract.stakes(address)

      return {
        tracAmount: ethers.utils.formatUnits(stake.tracAmount, 18), // TRAC: 18 decimals
        neuroAmount: ethers.utils.formatUnits(stake.neuroAmount, 12), // MNEURO: 12 decimals
        stakedAt: stake.stakedAt.toNumber(),
        unlockedAt: stake.unlockedAt.toNumber(),
        tier: stake.tier,
        reputationBoost: stake.reputationBoost.toString(),
        isSlashed: stake.isSlashed,
      }
    } catch (error) {
      console.error('Error getting stake info:', error)
      return {
        tracAmount: '0',
        neuroAmount: '0',
        stakedAt: 0,
        unlockedAt: 0,
        tier: 0,
        reputationBoost: '0',
        isSlashed: false,
      }
    }
  }

  /**
   * Get effective reputation (base score + staking boost)
   */
  async getEffectiveReputation(address: string): Promise<string> {
    try {
      const reputation = await this.contract.getEffectiveReputation(address)
      return reputation.toString()
    } catch (error) {
      console.error('Error getting reputation:', error)
      return '0'
    }
  }

  /**
   * Get staking tier for an address
   */
  async getStakingTier(address: string): Promise<number> {
    try {
      const tier = await this.contract.getStakingTier(address)
      return tier
    } catch (error) {
      console.error('Error getting tier:', error)
      return 0
    }
  }

  /**
   * Get contract-wide statistics
   */
  async getStats(): Promise<{
    totalTracStaked: string
    totalNeuroStaked: string
    totalStakers: string
  }> {
    try {
      const [totalTrac, totalNeuro, totalStakers] = await Promise.all([
        this.contract.totalTracStaked(),
        this.contract.totalNeuroStaked(),
        this.contract.totalStakers(),
      ])

      return {
        totalTracStaked: ethers.utils.formatUnits(totalTrac, 18),
        totalNeuroStaked: ethers.utils.formatUnits(totalNeuro, 12), // 12 decimals!
        totalStakers: totalStakers.toString(),
      }
    } catch (error) {
      console.error('Error getting stats:', error)
      return {
        totalTracStaked: '0',
        totalNeuroStaked: '0',
        totalStakers: '0',
      }
    }
  }
}

/**
 * Get TRAC faucet and purchase information
 */
export function getTRACFaucetInfo() {
  return {
    // Testnet Faucet (OriginTrail Discord)
    discord: 'https://discord.gg/origintrail',
    faucetChannel: '#faucet-bot',
    commands: {
      neurowebMNEURO: '!fundme_neuroweb',
      neurowebTRAC: '!fundme_trac_neuroweb',
      baseSepolia: '!fundme_trac_base_sepolia',
      gnosisChiadoXDAI: '!fundme_xdai_chiado',
      gnosisChiadoTRAC: '!fundme_trac_chiado',
    },
    instructions: [
      '1. Join OriginTrail Discord',
      '2. Go to #faucet-bot channel',
      '3. For NeuroWeb: First run !fundme_neuroweb (get MNEURO for gas)',
      '4. Then run !fundme_trac_neuroweb (get TRAC for staking)',
      '5. Wait for tokens to arrive (~30 seconds)',
    ],

    // Mainnet Purchase (for production)
    mainnet: {
      uniswap: 'https://app.uniswap.org/#/swap?outputCurrency=0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F',
      coinbase: 'https://www.coinbase.com/price/origintrail',
      etherscan: 'https://etherscan.io/token/0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F',
    },

    // Documentation
    docs: 'https://docs.origintrail.io/useful-resources/test-token-faucet',
    networks: 'https://docs.origintrail.io/useful-resources/networks',
    origintrail: 'https://origintrail.io',
  }
}

/**
 * Utility functions
 */

export function getProvider(): ethers.providers.Web3Provider | null {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.providers.Web3Provider(window.ethereum)
  }
  return null
}

export function getSigner(provider: ethers.providers.Web3Provider): ethers.Signer {
  return provider.getSigner()
}

export async function switchNetwork(chainId: string): Promise<void> {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed')
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId }],
    })
  } catch (error: any) {
    // Network not added, try adding it
    if (error.code === 4902) {
      const network = Object.values(NETWORKS).find((n) => n.chainId === chainId)
      if (network) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [network],
          })
        } catch (addError: any) {
          // Check if error is due to conflicting network with same RPC
          if (addError.message?.includes('same RPC endpoint') ||
              addError.message?.includes('already exists')) {
            throw new Error(
              `Network conflict detected. Please manually remove the old "NeuroWeb Testnet" network from MetaMask settings, then try again. ` +
              `Go to MetaMask → Settings → Networks → Find "NeuroWeb Testnet" with wrong chain ID → Delete it.`
            )
          }
          throw addError
        }
      }
    } else if (error.message?.includes('same RPC endpoint')) {
      // Also catch this error at the switch level
      throw new Error(
        `Network conflict detected. Please manually remove the old "NeuroWeb Testnet" network from MetaMask settings, then try again. ` +
        `Go to MetaMask → Settings → Networks → Find "NeuroWeb Testnet" with wrong chain ID → Delete it.`
      )
    } else {
      throw error
    }
  }
}

export async function getCurrentNetwork(): Promise<string> {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed')
  }

  const chainId = await window.ethereum.request({ method: 'eth_chainId' })
  return chainId
}

export function parseContractError(error: any): string {
  if (error.reason) return error.reason
  if (error.message) {
    const match = error.message.match(/reason="([^"]+)"/)
    if (match) return match[1]

    const msgMatch = error.message.match(/error=(\{[^}]+\})/)
    if (msgMatch) return msgMatch[1]

    return error.message
  }
  return 'Transaction failed'
}

export function formatTimeRemaining(unlockTimestamp: number): string {
  const now = Math.floor(Date.now() / 1000)
  const remaining = unlockTimestamp - now

  if (remaining <= 0) return 'Unlocked'

  const days = Math.floor(remaining / 86400)
  const hours = Math.floor((remaining % 86400) / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)

  if (days > 0) return `${days}d ${hours}h remaining`
  if (hours > 0) return `${hours}h ${minutes}m remaining`
  return `${minutes}m remaining`
}

export default {
  TokenContract,
  StakingContract,
  getProvider,
  getSigner,
  switchNetwork,
  getCurrentNetwork,
  getTRACFaucetInfo,
  getNetworkByChainId,
  parseContractError,
  formatTimeRemaining,
  CONTRACT_ADDRESSES,
  NETWORKS,
}

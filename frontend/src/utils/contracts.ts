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

// Reputation Staking Contract ABI (partial)
const STAKING_ABI = [
  'function stake(uint256 _tracAmount, uint256 _neuroAmount) external',
  'function unstake() external',
  'function emergencyUnstake() external',
  'function stakes(address) view returns (uint256 tracAmount, uint256 neuroAmount, uint256 stakedAt, uint256 unlockedAt, uint8 tier, uint256 reputationBoost, bool isSlashed)',
  'function getEffectiveReputation(address _user) view returns (uint256)',
  'function getStakingTier(address _user) view returns (uint8)',
  'function getTotalStaked(address _user) view returns (uint256)',
  'event Staked(address indexed user, uint256 tracAmount, uint256 neuroAmount, uint8 tier, uint256 timestamp)',
  'event Unstaked(address indexed user, uint256 tracAmount, uint256 neuroAmount, uint256 timestamp)',
]

// Note: Faucet not available for mainnet TRAC
// Users must buy TRAC from exchanges (Coinbase, Uniswap, etc.)

// Network configuration
export const NETWORKS = {
  sepolia: {
    chainId: '0xaa36a7', // 11155111
    chainName: 'Sepolia Test Network',
    nativeCurrency: {
      name: 'Sepolia ETH',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://sepolia.infura.io/v3/'],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
  },
  mainnet: {
    chainId: '0x1',
    chainName: 'Ethereum Mainnet',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://mainnet.infura.io/v3/'],
    blockExplorerUrls: ['https://etherscan.io'],
  },
}

// Contract addresses
export const CONTRACT_ADDRESSES = {
  mainnet: {
    // Official TRAC token on Ethereum
    trac: '0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F',
    neuro: import.meta.env.VITE_NEURO_TOKEN_ADDRESS || '0x0000000000000000000000000000000000000000',
    staking: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000',
    chainId: 1,
  },
  // Add other networks as needed (NeuroWeb, Base, Gnosis)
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

  /**
   * Get token balance for an address
   */
  async getBalance(address: string): Promise<string> {
    try {
      const balance = await this.contract.balanceOf(address)
      return ethers.utils.formatEther(balance)
    } catch (error) {
      console.error('Error getting balance:', error)
      return '0'
    }
  }

  /**
   * Get token allowance
   */
  async getAllowance(owner: string, spender: string): Promise<string> {
    try {
      const allowance = await this.contract.allowance(owner, spender)
      return ethers.utils.formatEther(allowance)
    } catch (error) {
      console.error('Error getting allowance:', error)
      return '0'
    }
  }

  /**
   * Approve token spending
   */
  async approve(
    spender: string,
    amount: string,
    signer: ethers.Signer
  ): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)
    const amountWei = ethers.utils.parseEther(amount)

    const tx = await contractWithSigner.approve(spender, amountWei)
    console.log('Approval transaction sent:', tx.hash)

    const receipt = await tx.wait(1) // Wait for 1 confirmation
    console.log('Approval confirmed:', receipt.transactionHash)

    return receipt
  }

  /**
   * Approve unlimited spending (for convenience)
   */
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

  /**
   * Get token information
   */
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

  /**
   * Transfer tokens
   */
  async transfer(
    to: string,
    amount: string,
    signer: ethers.Signer
  ): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)
    const amountWei = ethers.utils.parseEther(amount)

    const tx = await contractWithSigner.transfer(to, amountWei)
    console.log('Transfer transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Transfer confirmed:', receipt.transactionHash)

    return receipt
  }
}

/**
 * Reputation Staking Contract Wrapper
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
   * Stake tokens
   */
  async stake(
    tracAmount: string,
    neuroAmount: string,
    signer: ethers.Signer
  ): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)
    const tracWei = ethers.utils.parseEther(tracAmount)
    const neuroWei = ethers.utils.parseEther(neuroAmount)

    const tx = await contractWithSigner.stake(tracWei, neuroWei, {
      gasLimit: 300000, // Set reasonable gas limit
    })
    console.log('Stake transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Stake confirmed:', receipt.transactionHash)

    return receipt
  }

  /**
   * Unstake tokens
   */
  async unstake(signer: ethers.Signer): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)

    const tx = await contractWithSigner.unstake({
      gasLimit: 200000,
    })
    console.log('Unstake transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Unstake confirmed:', receipt.transactionHash)

    return receipt
  }

  /**
   * Emergency unstake with penalty
   */
  async emergencyUnstake(signer: ethers.Signer): Promise<ethers.providers.TransactionReceipt> {
    const contractWithSigner = this.contract.connect(signer)

    const tx = await contractWithSigner.emergencyUnstake({
      gasLimit: 200000,
    })
    console.log('Emergency unstake transaction sent:', tx.hash)

    const receipt = await tx.wait(1)
    console.log('Emergency unstake confirmed:', receipt.transactionHash)

    return receipt
  }

  /**
   * Get stake information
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
        tracAmount: ethers.utils.formatEther(stake.tracAmount),
        neuroAmount: ethers.utils.formatEther(stake.neuroAmount),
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
   * Get effective reputation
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
   * Get staking tier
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
}

/**
 * Get TRAC purchase links
 */
export function getTRACPurchaseLinks() {
  return {
    uniswap: 'https://app.uniswap.org/#/swap?outputCurrency=0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F',
    coinbase: 'https://www.coinbase.com/price/origintrail',
    origintrail: 'https://origintrail.io',
    etherscan: 'https://etherscan.io/token/0xaA7a9CA87d3694B5755f213B5D04094b8d0F0A6F',
  }
}

/**
 * Utility functions
 */

/**
 * Get Web3 provider from window.ethereum
 */
export function getProvider(): ethers.providers.Web3Provider | null {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.providers.Web3Provider(window.ethereum)
  }
  return null
}

/**
 * Get signer from provider
 */
export function getSigner(provider: ethers.providers.Web3Provider): ethers.Signer {
  return provider.getSigner()
}

/**
 * Switch network
 */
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
      const network = chainId === '0xaa36a7' ? NETWORKS.sepolia : NETWORKS.mainnet
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [network],
      })
    } else {
      throw error
    }
  }
}

/**
 * Get current network
 */
export async function getCurrentNetwork(): Promise<string> {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed')
  }

  const chainId = await window.ethereum.request({ method: 'eth_chainId' })
  return chainId
}

/**
 * Format time remaining
 */
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return 'Available now'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  if (hours > 24) {
    const days = Math.floor(hours / 24)
    return `${days} day${days > 1 ? 's' : ''}`
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  return `${minutes}m`
}

/**
 * Parse error message from contract
 */
export function parseContractError(error: any): string {
  if (error.reason) return error.reason
  if (error.message) {
    // Extract revert reason
    const match = error.message.match(/reason="([^"]+)"/)
    if (match) return match[1]

    // Extract error message
    const msgMatch = error.message.match(/error=(\{[^}]+\})/)
    if (msgMatch) return msgMatch[1]

    return error.message
  }
  return 'Transaction failed'
}

/**
 * Wait for transaction with retries
 */
export async function waitForTransaction(
  provider: ethers.providers.Provider,
  txHash: string,
  confirmations: number = 1,
  timeout: number = 60000
): Promise<ethers.providers.TransactionReceipt> {
  const startTime = Date.now()

  while (Date.now() - startTime < timeout) {
    try {
      const receipt = await provider.getTransactionReceipt(txHash)
      if (receipt && receipt.confirmations >= confirmations) {
        return receipt
      }
    } catch (error) {
      console.error('Error waiting for transaction:', error)
    }

    // Wait 2 seconds before retry
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }

  throw new Error('Transaction timeout')
}

export default {
  TokenContract,
  StakingContract,
  getProvider,
  getSigner,
  switchNetwork,
  getCurrentNetwork,
  getTRACPurchaseLinks,
  CONTRACT_ADDRESSES,
  NETWORKS,
}

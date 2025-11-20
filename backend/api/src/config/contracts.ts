/**
 * Smart Contract Configuration
 * Contains deployed contract addresses and ABIs for all networks
 */

export const NETWORKS = {
  SEPOLIA: {
    chainId: 20430,
    name: 'sepolia',
    rpcUrl: process.env.TESTNET_RPC_URL || 'https://lofar-testnet.origin-trail.network',
  },
  MAINNET: {
    chainId: 1,
    name: 'mainnet',
    rpcUrl: process.env.ETHEREUM_RPC_URL || '',
  },
} as const;

export const CONTRACT_ADDRESSES = {
  sepolia: {
    tracToken: process.env.TRAC_TOKEN_ADDRESS || '0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26',
    neuroToken: process.env.NEURO_TOKEN_ADDRESS || '0xd5499e0d781b123724dF253776Aa1EB09780AfBf',
    reputationStaking: process.env.REPUTATION_STAKING_ADDRESS || '0x8108e615E7858F246F820EAe0844c983eA5e9a12',
  },
  mainnet: {
    tracToken: process.env.MAINNET_TRAC_TOKEN_ADDRESS || '',
    neuroToken: process.env.MAINNET_NEURO_TOKEN_ADDRESS || '',
    reputationStaking: process.env.MAINNET_REPUTATION_STAKING_ADDRESS || '',
  },
} as const;

// Staking tier enum (matches Solidity)
export enum StakingTier {
  None = 0,
  Bronze = 1,
  Silver = 2,
  Gold = 3,
  Platinum = 4,
}

// Tier thresholds (in wei)
export const TIER_THRESHOLDS = {
  BRONZE: '1000000000000000000000', // 1,000 TRAC
  SILVER: '10000000000000000000000', // 10,000 TRAC
  GOLD: '100000000000000000000000', // 100,000 TRAC
  PLATINUM: '1000000000000000000000000', // 1,000,000 TRAC
} as const;

// Reputation multipliers (in basis points, 10000 = 1x)
export const TIER_MULTIPLIERS = {
  [StakingTier.None]: 10000, // 1.0x
  [StakingTier.Bronze]: 11000, // 1.1x
  [StakingTier.Silver]: 12500, // 1.25x
  [StakingTier.Gold]: 15000, // 1.5x
  [StakingTier.Platinum]: 20000, // 2.0x
} as const;

export const LOCK_PERIOD_SECONDS = 2592000; // 30 days

// ReputationStaking ABI
export const REPUTATION_STAKING_ABI = [
  {
    "inputs": [
      {"internalType": "address", "name": "_tracToken", "type": "address"},
      {"internalType": "address", "name": "_neuroToken", "type": "address"}
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "user", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "tracAmount", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "neuroAmount", "type": "uint256"},
      {"indexed": false, "internalType": "uint8", "name": "tier", "type": "uint8"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "name": "Staked",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "user", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "tracAmount", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "neuroAmount", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "name": "Unstaked",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "user", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256"},
      {"indexed": false, "internalType": "string", "name": "reason", "type": "string"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "name": "Slashed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "user", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "newScore", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "name": "ReputationUpdated",
    "type": "event"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "_tracAmount", "type": "uint256"},
      {"internalType": "uint256", "name": "_neuroAmount", "type": "uint256"}
    ],
    "name": "stake",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "unstake",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "emergencyUnstake",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_user", "type": "address"}],
    "name": "getStakingTier",
    "outputs": [{"internalType": "uint8", "name": "", "type": "uint8"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_user", "type": "address"}],
    "name": "getTotalStaked",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_user", "type": "address"}],
    "name": "getEffectiveReputation",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "stakes",
    "outputs": [
      {"internalType": "uint256", "name": "tracAmount", "type": "uint256"},
      {"internalType": "uint256", "name": "neuroAmount", "type": "uint256"},
      {"internalType": "uint256", "name": "stakedAt", "type": "uint256"},
      {"internalType": "uint256", "name": "unlockedAt", "type": "uint256"},
      {"internalType": "uint8", "name": "tier", "type": "uint8"},
      {"internalType": "uint256", "name": "reputationBoost", "type": "uint256"},
      {"internalType": "bool", "name": "isSlashed", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_user", "type": "address"},
      {"internalType": "uint256", "name": "_score", "type": "uint256"}
    ],
    "name": "updateReputationScore",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_user", "type": "address"},
      {"internalType": "uint256", "name": "_percentage", "type": "uint256"},
      {"internalType": "string", "name": "_reason", "type": "string"}
    ],
    "name": "slash",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalTracStaked",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalNeuroStaked",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalStakers",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "tracToken",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "neuroToken",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "paused",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// ERC20 ABI (minimal, for token interactions)
export const ERC20_ABI = [
  {
    "inputs": [
      {"internalType": "address", "name": "owner", "type": "address"},
      {"internalType": "address", "name": "spender", "type": "address"}
    ],
    "name": "allowance",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "spender", "type": "address"},
      {"internalType": "uint256", "name": "amount", "type": "uint256"}
    ],
    "name": "approve",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "account", "type": "address"}],
    "name": "balanceOf",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "to", "type": "address"},
      {"internalType": "uint256", "name": "amount", "type": "uint256"}
    ],
    "name": "transfer",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

// Helper to get contract config for current environment
export function getContractConfig(network: 'sepolia' | 'mainnet' = 'sepolia') {
  return {
    addresses: CONTRACT_ADDRESSES[network],
    abis: {
      reputationStaking: REPUTATION_STAKING_ABI,
      erc20: ERC20_ABI,
    },
    network: NETWORKS[network.toUpperCase() as keyof typeof NETWORKS],
  };
}

// Type definitions
export interface StakeInfo {
  tracAmount: bigint;
  neuroAmount: bigint;
  stakedAt: bigint;
  unlockedAt: bigint;
  tier: StakingTier;
  reputationBoost: bigint;
  isSlashed: boolean;
}

export interface StakingStats {
  totalTracStaked: bigint;
  totalNeuroStaked: bigint;
  totalStakers: bigint;
}

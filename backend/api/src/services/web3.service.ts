/**
 * Web3 Service
 * Handles all blockchain interactions and smart contract calls
 */

import { ethers } from 'ethers';
import {
  getContractConfig,
  REPUTATION_STAKING_ABI,
  ERC20_ABI,
  StakeInfo,
  StakingStats,
  StakingTier,
  TIER_MULTIPLIERS,
} from '../config/contracts';
import { logger } from '../utils/logger';

export class Web3Service {
  private provider: ethers.JsonRpcProvider;
  private signer: ethers.Wallet | null = null;
  private stakingContract: ethers.Contract;
  private tracTokenContract: ethers.Contract;

  constructor(network: 'sepolia' | 'mainnet' = 'sepolia') {
    const config = getContractConfig(network);

    // Initialize provider
    this.provider = new ethers.JsonRpcProvider(config.network.rpcUrl);

    // Initialize contracts (read-only by default)
    this.stakingContract = new ethers.Contract(
      config.addresses.reputationStaking,
      REPUTATION_STAKING_ABI,
      this.provider
    );

    this.tracTokenContract = new ethers.Contract(
      config.addresses.tracToken,
      ERC20_ABI,
      this.provider
    );

    // NOTE: NEURO is native currency in V2 - no ERC20 contract needed!

    // Initialize signer if private key is available (for oracle/admin operations)
    if (process.env.DEPLOYER_PRIVATE_KEY) {
      this.signer = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, this.provider);
      logger.info(`Web3Service initialized with signer: ${this.signer.address}`);
    } else {
      logger.warn('Web3Service initialized without signer (read-only mode)');
    }

    logger.info(`Web3Service initialized for network: ${network}`);
    logger.info(`Staking contract: ${config.addresses.reputationStaking}`);
  }

  /**
   * Get staking information for a user
   */
  async getUserStake(userAddress: string): Promise<StakeInfo> {
    try {
      const stake = await this.stakingContract.stakes(userAddress);

      return {
        tracAmount: stake.tracAmount,
        neuroAmount: stake.neuroAmount,
        stakedAt: stake.stakedAt,
        unlockedAt: stake.unlockedAt,
        tier: stake.tier as StakingTier,
        reputationBoost: stake.reputationBoost,
        isSlashed: stake.isSlashed,
      };
    } catch (error: any) {
      // Handle addresses with no staking records (contract returns 0x)
      if (error?.code === 'BAD_DATA') {
        logger.debug(`No staking data for ${userAddress}, returning defaults`);
        return {
          tracAmount: BigInt(0),
          neuroAmount: BigInt(0),
          stakedAt: BigInt(0),
          unlockedAt: BigInt(0),
          tier: StakingTier.None,
          reputationBoost: 0,
          isSlashed: false,
        };
      }
      logger.error(`Error getting user stake for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get user's staking tier
   */
  async getStakingTier(userAddress: string): Promise<StakingTier> {
    try {
      const tier = await this.stakingContract.getStakingTier(userAddress);
      return Number(tier) as StakingTier;
    } catch (error) {
      logger.error(`Error getting staking tier for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get total staked amount for a user
   */
  async getTotalStaked(userAddress: string): Promise<bigint> {
    try {
      return await this.stakingContract.getTotalStaked(userAddress);
    } catch (error: any) {
      // Handle addresses with no staking records (contract returns 0x)
      if (error?.code === 'BAD_DATA') {
        logger.debug(`No total staked data for ${userAddress}, returning 0`);
        return BigInt(0);
      }
      logger.error(`Error getting total staked for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get effective reputation (base score + staking multiplier)
   */
  async getEffectiveReputation(userAddress: string): Promise<number> {
    try {
      const effectiveRep = await this.stakingContract.getEffectiveReputation(userAddress);
      return Number(effectiveRep);
    } catch (error) {
      logger.error(`Error getting effective reputation for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get global staking statistics
   */
  async getStakingStats(): Promise<StakingStats> {
    try {
      const [totalTracStaked, totalNeuroStaked, totalStakers] = await Promise.all([
        this.stakingContract.totalTracStaked(),
        this.stakingContract.totalNeuroStaked(),
        this.stakingContract.totalStakers(),
      ]);

      return {
        totalTracStaked,
        totalNeuroStaked,
        totalStakers,
      };
    } catch (error) {
      logger.error('Error getting staking stats:', error);
      throw error;
    }
  }

  /**
   * Get token balances for a user
   * NOTE: NEURO is native currency (12 decimals), not an ERC20 token
   */
  async getTokenBalances(userAddress: string): Promise<{ trac: bigint; neuro: bigint }> {
    try {
      const [tracBalance, neuroBalance] = await Promise.all([
        this.tracTokenContract.balanceOf(userAddress),
        this.provider.getBalance(userAddress), // Native NEURO balance (12 decimals!)
      ]);

      return {
        trac: tracBalance,
        neuro: neuroBalance,
      };
    } catch (error) {
      logger.error(`Error getting token balances for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Check if contract is paused
   */
  async isPaused(): Promise<boolean> {
    try {
      return await this.stakingContract.paused();
    } catch (error) {
      logger.error('Error checking if contract is paused:', error);
      throw error;
    }
  }

  /**
   * Update reputation score on-chain (requires oracle/admin role)
   */
  async updateReputationScore(userAddress: string, score: number): Promise<string> {
    if (!this.signer) {
      throw new Error('Signer not configured. Cannot perform write operations.');
    }

    try {
      const stakingWithSigner = this.stakingContract.connect(this.signer) as ethers.Contract;
      const tx = await stakingWithSigner.updateReputationScore(userAddress, score);
      const receipt = await tx.wait();

      logger.info(`Reputation score updated for ${userAddress}: ${score}. Tx: ${receipt.hash}`);
      return receipt.hash;
    } catch (error) {
      logger.error(`Error updating reputation score for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Slash a user's stake (requires oracle/admin role)
   */
  async slashStake(
    userAddress: string,
    percentage: number,
    reason: string
  ): Promise<string> {
    if (!this.signer) {
      throw new Error('Signer not configured. Cannot perform write operations.');
    }

    try {
      const stakingWithSigner = this.stakingContract.connect(this.signer) as ethers.Contract;
      const tx = await stakingWithSigner.slash(userAddress, percentage, reason);
      const receipt = await tx.wait();

      logger.info(
        `Slashed ${percentage}% of ${userAddress}'s stake. Reason: ${reason}. Tx: ${receipt.hash}`
      );
      return receipt.hash;
    } catch (error) {
      logger.error(`Error slashing stake for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Calculate reputation multiplier based on staking tier
   */
  getReputationMultiplier(tier: StakingTier): number {
    const multiplier = TIER_MULTIPLIERS[tier] || 10000;
    return multiplier / 10000; // Convert basis points to decimal (e.g., 12500 -> 1.25)
  }

  /**
   * Calculate effective reputation locally (without blockchain call)
   */
  calculateEffectiveReputation(baseScore: number, tier: StakingTier): number {
    const multiplier = this.getReputationMultiplier(tier);
    const effectiveScore = Math.floor(baseScore * multiplier);
    return Math.min(effectiveScore, 1000); // Cap at 1000
  }

  /**
   * Get tier name from enum
   */
  getTierName(tier: StakingTier): string {
    const tierNames: Record<StakingTier, string> = {
      [StakingTier.None]: 'None',
      [StakingTier.Bronze]: 'Bronze',
      [StakingTier.Silver]: 'Silver',
      [StakingTier.Gold]: 'Gold',
      [StakingTier.Platinum]: 'Platinum',
    };
    return tierNames[tier] || 'Unknown';
  }

  /**
   * Listen to staking events
   */
  async listenToStakingEvents(
    callback: (eventName: string, eventData: any) => void
  ): Promise<void> {
    try {
      // Listen to Staked events
      this.stakingContract.on(
        'Staked',
        (user, tracAmount, neuroAmount, tier, timestamp, event) => {
          logger.info(`Staked event: ${user} staked ${ethers.formatEther(tracAmount)} TRAC`);
          callback('Staked', {
            user,
            tracAmount: tracAmount.toString(),
            neuroAmount: neuroAmount.toString(),
            tier: Number(tier),
            timestamp: Number(timestamp),
            transactionHash: event.log.transactionHash,
          });
        }
      );

      // Listen to Unstaked events
      this.stakingContract.on(
        'Unstaked',
        (user, tracAmount, neuroAmount, timestamp, event) => {
          logger.info(`Unstaked event: ${user} unstaked ${ethers.formatEther(tracAmount)} TRAC`);
          callback('Unstaked', {
            user,
            tracAmount: tracAmount.toString(),
            neuroAmount: neuroAmount.toString(),
            timestamp: Number(timestamp),
            transactionHash: event.log.transactionHash,
          });
        }
      );

      // Listen to ReputationUpdated events
      this.stakingContract.on('ReputationUpdated', (user, newScore, timestamp, event) => {
        logger.info(`ReputationUpdated event: ${user} new score ${newScore}`);
        callback('ReputationUpdated', {
          user,
          newScore: Number(newScore),
          timestamp: Number(timestamp),
          transactionHash: event.log.transactionHash,
        });
      });

      // Listen to Slashed events
      this.stakingContract.on('Slashed', (user, amount, reason, timestamp, event) => {
        logger.warn(`Slashed event: ${user} slashed ${ethers.formatEther(amount)} - ${reason}`);
        callback('Slashed', {
          user,
          amount: amount.toString(),
          reason,
          timestamp: Number(timestamp),
          transactionHash: event.log.transactionHash,
        });
      });

      logger.info('Started listening to staking contract events');
    } catch (error) {
      logger.error('Error setting up event listeners:', error);
      throw error;
    }
  }

  /**
   * Stop listening to events
   */
  removeAllListeners(): void {
    this.stakingContract.removeAllListeners();
    logger.info('Removed all event listeners');
  }

  /**
   * Get current block number
   */
  async getBlockNumber(): Promise<number> {
    try {
      return await this.provider.getBlockNumber();
    } catch (error) {
      logger.error('Error getting block number:', error);
      throw error;
    }
  }

  /**
   * Get network information
   */
  async getNetworkInfo() {
    try {
      const network = await this.provider.getNetwork();
      const blockNumber = await this.provider.getBlockNumber();

      return {
        name: network.name,
        chainId: Number(network.chainId),
        blockNumber,
      };
    } catch (error) {
      logger.error('Error getting network info:', error);
      throw error;
    }
  }

  /**
   * Format wei to ether string
   */
  formatEther(wei: bigint): string {
    return ethers.formatEther(wei);
  }

  /**
   * Parse ether string to wei
   */
  parseEther(ether: string): bigint {
    return ethers.parseEther(ether);
  }

  /**
   * Get provider instance
   */
  getProvider(): ethers.JsonRpcProvider {
    return this.provider;
  }

  /**
   * Get signer instance
   */
  getSigner(): ethers.Wallet | null {
    return this.signer;
  }

  /**
   * Get staking contract instance
   */
  getStakingContract(): ethers.Contract {
    return this.stakingContract;
  }

  /**
   * Get staking data (alias for getUserStake)
   */
  async getStakingData(userAddress: string): Promise<StakeInfo> {
    return this.getUserStake(userAddress);
  }

  /**
   * Get all stakers (returns empty array - full implementation would query events)
   */
  async getAllStakers(): Promise<string[]> {
    // In production, this would query Staked events or use a subgraph
    // For now, return empty array
    logger.info('getAllStakers called - returning empty array (use subgraph in production)');
    return [];
  }
}

// Export singleton instance
export const web3Service = new Web3Service(
  (process.env.NODE_ENV === 'production' ? 'mainnet' : 'sepolia') as 'sepolia' | 'mainnet'
);

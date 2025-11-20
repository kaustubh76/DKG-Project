/**
 * Staking Service
 * Manages staking data synchronization between blockchain and database
 */

import { web3Service } from './web3.service';
import { StakingTier } from '../config/contracts';
import { logger } from '../utils/logger';

// Simple in-memory cache fallback
class SimpleCache {
  private cache: Map<string, { value: any; expiry: number }> = new Map();

  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.value as T;
  }

  async set<T>(key: string, value: T, ttl: number): Promise<void> {
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttl * 1000,
    });
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }
}

const cacheService = new SimpleCache();

export interface UserStakingData {
  address: string;
  tracAmount: string;
  neuroAmount: string;
  totalStaked: string;
  tier: StakingTier;
  tierName: string;
  multiplier: number;
  stakedAt: number;
  unlockedAt: number;
  isLocked: boolean;
  isSlashed: boolean;
  reputationBoost: string;
}

export interface StakingOverview {
  totalTracStaked: string;
  totalNeuroStaked: string;
  totalStakers: number;
  averageStake: string;
}

export class StakingService {
  private readonly CACHE_TTL = 60; // 60 seconds cache for staking data

  /**
   * Get comprehensive staking data for a user
   */
  async getUserStakingData(userAddress: string): Promise<UserStakingData> {
    const cacheKey = `staking:user:${userAddress.toLowerCase()}`;

    try {
      // Check cache first
      const cached = await cacheService.get<UserStakingData>(cacheKey);
      if (cached) {
        logger.debug(`Cache hit for staking data: ${userAddress}`);
        return cached;
      }

      // Fetch from blockchain
      const [stake, tier, totalStaked] = await Promise.all([
        web3Service.getUserStake(userAddress),
        web3Service.getStakingTier(userAddress),
        web3Service.getTotalStaked(userAddress),
      ]);

      const now = Math.floor(Date.now() / 1000);
      const unlockedAt = Number(stake.unlockedAt);
      const multiplier = web3Service.getReputationMultiplier(tier);

      const stakingData: UserStakingData = {
        address: userAddress,
        tracAmount: web3Service.formatEther(stake.tracAmount),
        neuroAmount: web3Service.formatEther(stake.neuroAmount),
        totalStaked: web3Service.formatEther(totalStaked),
        tier,
        tierName: web3Service.getTierName(tier),
        multiplier,
        stakedAt: Number(stake.stakedAt),
        unlockedAt,
        isLocked: now < unlockedAt,
        isSlashed: stake.isSlashed,
        reputationBoost: stake.reputationBoost.toString(),
      };

      // Cache the result
      await cacheService.set(cacheKey, stakingData, this.CACHE_TTL);

      return stakingData;
    } catch (error) {
      logger.error(`Error getting staking data for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get staking tier for a user
   */
  async getUserTier(userAddress: string): Promise<{
    tier: StakingTier;
    tierName: string;
    multiplier: number;
  }> {
    try {
      const tier = await web3Service.getStakingTier(userAddress);
      const multiplier = web3Service.getReputationMultiplier(tier);

      return {
        tier,
        tierName: web3Service.getTierName(tier),
        multiplier,
      };
    } catch (error) {
      logger.error(`Error getting tier for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get global staking overview
   */
  async getStakingOverview(): Promise<StakingOverview> {
    const cacheKey = 'staking:overview';

    try {
      // Check cache
      const cached = await cacheService.get<StakingOverview>(cacheKey);
      if (cached) {
        return cached;
      }

      // Fetch from blockchain
      const stats = await web3Service.getStakingStats();

      const totalStakers = Number(stats.totalStakers);
      const totalTracStaked = stats.totalTracStaked;
      const totalNeuroStaked = stats.totalNeuroStaked;

      // Calculate average stake
      const averageStakeBigInt =
        totalStakers > 0 ? totalTracStaked / BigInt(totalStakers) : 0n;

      const overview: StakingOverview = {
        totalTracStaked: web3Service.formatEther(totalTracStaked),
        totalNeuroStaked: web3Service.formatEther(totalNeuroStaked),
        totalStakers,
        averageStake: web3Service.formatEther(averageStakeBigInt),
      };

      // Cache for 60 seconds
      await cacheService.set(cacheKey, overview, this.CACHE_TTL);

      return overview;
    } catch (error) {
      logger.error('Error getting staking overview:', error);
      throw error;
    }
  }

  /**
   * Get effective reputation for a user (base score + staking boost)
   */
  async getEffectiveReputation(userAddress: string, baseScore: number): Promise<{
    baseScore: number;
    tier: StakingTier;
    tierName: string;
    multiplier: number;
    effectiveScore: number;
    boost: number;
  }> {
    try {
      const { tier, tierName, multiplier } = await this.getUserTier(userAddress);

      const effectiveScore = web3Service.calculateEffectiveReputation(baseScore, tier);
      const boost = effectiveScore - baseScore;

      return {
        baseScore,
        tier,
        tierName,
        multiplier,
        effectiveScore,
        boost,
      };
    } catch (error) {
      logger.error(`Error calculating effective reputation for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Update user reputation score on blockchain
   * This should be called by the reputation engine when scores are calculated
   */
  async syncReputationToChain(userAddress: string, reputationScore: number): Promise<string> {
    try {
      logger.info(`Syncing reputation to chain for ${userAddress}: ${reputationScore}`);

      const txHash = await web3Service.updateReputationScore(userAddress, reputationScore);

      // Invalidate cache
      await this.invalidateUserCache(userAddress);

      return txHash;
    } catch (error) {
      logger.error(`Error syncing reputation for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Slash a user's stake (for malicious behavior detected by Sybil detection)
   */
  async slashUser(
    userAddress: string,
    percentage: number,
    reason: string
  ): Promise<string> {
    try {
      logger.warn(`Slashing ${userAddress} by ${percentage}%: ${reason}`);

      if (percentage < 0 || percentage > 100) {
        throw new Error('Percentage must be between 0 and 100');
      }

      const txHash = await web3Service.slashStake(userAddress, percentage, reason);

      // Invalidate cache
      await this.invalidateUserCache(userAddress);

      return txHash;
    } catch (error) {
      logger.error(`Error slashing ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get token balances for a user
   */
  async getTokenBalances(userAddress: string): Promise<{
    trac: string;
    neuro: string;
  }> {
    try {
      const balances = await web3Service.getTokenBalances(userAddress);

      return {
        trac: web3Service.formatEther(balances.trac),
        neuro: web3Service.formatEther(balances.neuro),
      };
    } catch (error) {
      logger.error(`Error getting token balances for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Check if user can unstake (lock period passed)
   */
  async canUnstake(userAddress: string): Promise<{
    canUnstake: boolean;
    unlockedAt: number;
    remainingSeconds: number;
  }> {
    try {
      const stake = await web3Service.getUserStake(userAddress);
      const now = Math.floor(Date.now() / 1000);
      const unlockedAt = Number(stake.unlockedAt);
      const remainingSeconds = Math.max(0, unlockedAt - now);

      return {
        canUnstake: now >= unlockedAt,
        unlockedAt,
        remainingSeconds,
      };
    } catch (error) {
      logger.error(`Error checking unstake status for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Get tier requirements and current progress for a user
   */
  async getTierProgress(userAddress: string): Promise<{
    currentTier: { tier: StakingTier; name: string; multiplier: number };
    nextTier: { tier: StakingTier; name: string; multiplier: number; requiredAmount: string } | null;
    currentAmount: string;
    progress: number;
  }> {
    try {
      const [stakingData, totalStaked] = await Promise.all([
        this.getUserStakingData(userAddress),
        web3Service.getTotalStaked(userAddress),
      ]);

      const tierThresholds = [
        { tier: StakingTier.Bronze, amount: web3Service.parseEther('1000') },
        { tier: StakingTier.Silver, amount: web3Service.parseEther('10000') },
        { tier: StakingTier.Gold, amount: web3Service.parseEther('100000') },
        { tier: StakingTier.Platinum, amount: web3Service.parseEther('1000000') },
      ];

      let nextTierInfo = null;
      let progress = 100; // Default to 100% if at max tier

      // Find next tier
      for (const threshold of tierThresholds) {
        if (totalStaked < threshold.amount) {
          nextTierInfo = {
            tier: threshold.tier,
            name: web3Service.getTierName(threshold.tier),
            multiplier: web3Service.getReputationMultiplier(threshold.tier),
            requiredAmount: web3Service.formatEther(threshold.amount),
          };

          // Calculate progress to next tier
          const prevThreshold =
            threshold.tier > StakingTier.Bronze
              ? tierThresholds[threshold.tier - 2].amount
              : 0n;
          const range = threshold.amount - prevThreshold;
          const current = totalStaked - prevThreshold;
          progress = range > 0n ? Number((current * 100n) / range) : 0;
          break;
        }
      }

      return {
        currentTier: {
          tier: stakingData.tier,
          name: stakingData.tierName,
          multiplier: stakingData.multiplier,
        },
        nextTier: nextTierInfo,
        currentAmount: stakingData.totalStaked,
        progress,
      };
    } catch (error) {
      logger.error(`Error getting tier progress for ${userAddress}:`, error);
      throw error;
    }
  }

  /**
   * Invalidate user staking cache
   */
  private async invalidateUserCache(userAddress: string): Promise<void> {
    const cacheKey = `staking:user:${userAddress.toLowerCase()}`;
    await cacheService.delete(cacheKey);
    // Also invalidate overview since global stats changed
    await cacheService.delete('staking:overview');
  }

  /**
   * Check contract health
   */
  async getContractHealth(): Promise<{
    isHealthy: boolean;
    isPaused: boolean;
    blockNumber: number;
    network: any;
  }> {
    try {
      const [isPaused, blockNumber, network] = await Promise.all([
        web3Service.isPaused(),
        web3Service.getBlockNumber(),
        web3Service.getNetworkInfo(),
      ]);

      return {
        isHealthy: !isPaused,
        isPaused,
        blockNumber,
        network,
      };
    } catch (error) {
      logger.error('Error checking contract health:', error);
      return {
        isHealthy: false,
        isPaused: true,
        blockNumber: 0,
        network: null,
      };
    }
  }

  /**
   * Get top stakers from contract events and current state
   * NOTE: This requires event indexing to be implemented.
   * Returns empty array until event listener and database are set up.
   */
  async getTopStakers(limit: number = 10): Promise<Array<{
    address: string;
    amount: string;
    tier: string;
    lastUpdate: string;
  }>> {
    try {
      // This requires:
      // 1. Event listener to track Staked/Unstaked events
      // 2. Database to store and query staker data
      // 3. Periodic updates to keep data fresh
      //
      // For now, return empty array with clear explanation
      logger.info(`Top stakers query requested (limit: ${limit}) - requires event indexing`);

      return [];

      // TODO: Implement when event indexing is ready:
      // 1. Query database for top stakers by totalStaked amount
      // 2. Order by amount DESC
      // 3. Limit to requested number
      // 4. Enrich with tier information
      //
      // Example implementation:
      // const stakers = await db.query(`
      //   SELECT address, total_staked as amount, tier, last_updated
      //   FROM stakers
      //   ORDER BY total_staked DESC
      //   LIMIT $1
      // `, [limit]);

    } catch (error) {
      logger.error('Error getting top stakers:', error);
      return [];
    }
  }
}

// Export singleton instance
export const stakingService = new StakingService();

/**
 * Reputation Integration Service
 * Combines reputation calculation with staking multipliers and blockchain sync
 */

import { stakingService } from './staking.service';
import { web3Service } from './web3.service';
import { logger } from '../utils/logger';
import { StakingTier, getContractConfig } from '../config/contracts';
import { ethers } from 'ethers';

export interface ReputationResult {
  address: string;
  baseScore: number;
  stakingTier: StakingTier;
  stakingTierName: string;
  multiplier: number;
  effectiveScore: number;
  boost: number;
  breakdown: {
    twitterScore: number;
    githubScore: number;
    onChainScore: number;
    sybilPenalty: number;
  };
  syncedToBlockchain: boolean;
  transactionHash?: string;
}

export class ReputationIntegrationService {
  private provider: ethers.JsonRpcProvider;

  constructor() {
    // Initialize provider for on-chain data fetching
    const config = getContractConfig('sepolia');
    this.provider = new ethers.JsonRpcProvider(config.network.rpcUrl);
  }

  /**
   * Calculate complete reputation with staking boost
   */
  async calculateReputation(
    address: string,
    options: {
      syncToChain?: boolean;
      includeBreakdown?: boolean;
    } = {}
  ): Promise<ReputationResult> {
    try {
      logger.info(`📊 Calculating reputation for ${address}`);

      // Step 1: Calculate base reputation score
      const baseScore = await this.calculateBaseScore(address, options.includeBreakdown);

      // Step 2: Get staking tier and multiplier
      const { tier, tierName, multiplier } = await stakingService.getUserTier(address);

      // Step 3: Calculate effective score with boost
      const effectiveScore = web3Service.calculateEffectiveReputation(baseScore.total, tier);
      const boost = effectiveScore - baseScore.total;

      // Step 4: Optionally sync to blockchain
      let syncedToBlockchain = false;
      let transactionHash: string | undefined;

      if (options.syncToChain) {
        try {
          transactionHash = await stakingService.syncReputationToChain(address, baseScore.total);
          syncedToBlockchain = true;
          logger.info(`✅ Synced reputation to blockchain: ${transactionHash}`);
        } catch (error) {
          logger.error(`Failed to sync reputation to blockchain:`, error);
          // Don't fail the whole operation if sync fails
        }
      }

      const result: ReputationResult = {
        address,
        baseScore: baseScore.total,
        stakingTier: tier,
        stakingTierName: tierName,
        multiplier,
        effectiveScore,
        boost,
        breakdown: baseScore.breakdown,
        syncedToBlockchain,
        transactionHash,
      };

      logger.info(
        `✅ Reputation calculated: ${baseScore.total} → ${effectiveScore} (${tierName} tier, ${multiplier}x)`
      );

      return result;
    } catch (error) {
      logger.error(`Error calculating reputation for ${address}:`, error);
      throw error;
    }
  }

  /**
   * Calculate base reputation score from multiple sources
   */
  private async calculateBaseScore(
    address: string,
    includeBreakdown: boolean = true
  ): Promise<{
    total: number;
    breakdown: {
      twitterScore: number;
      githubScore: number;
      onChainScore: number;
      sybilPenalty: number;
    };
  }> {
    // Calculate actual on-chain reputation score
    // Get on-chain metrics
    const [txCount, balance] = await Promise.all([
      this.provider.getTransactionCount(address),
      this.provider.getBalance(address)
    ]);

    const balanceEth = Number(ethers.formatEther(balance));

    // Calculate on-chain score (0-400 points)
    // Transaction count contributes up to 200 points
    const txScore = Math.min(200, Math.floor(txCount * 2));

    // Balance contributes up to 200 points
    // 0.01 ETH = 50 points, 0.1 ETH = 100 points, 1 ETH = 150 points, 10+ ETH = 200 points
    let balanceScore = 0;
    if (balanceEth >= 10) balanceScore = 200;
    else if (balanceEth >= 1) balanceScore = 150;
    else if (balanceEth >= 0.1) balanceScore = 100;
    else if (balanceEth >= 0.01) balanceScore = 50;
    else if (balanceEth >= 0.001) balanceScore = 25;

    const onChainScore = txScore + balanceScore;

    // Social scores - NOT IMPLEMENTED
    // TODO: Integrate with Twitter API, GitHub API for real social scores
    // Set to 0 until real integrations are built
    const twitterScore = 0;  // TODO: Integrate Twitter API (followers, activity, verification)
    const githubScore = 0;   // TODO: Integrate GitHub API (repos, contributions, stars)

    // Sybil penalty calculation (basic heuristics)
    let sybilPenalty = 0;

    // Penalize very new accounts with no activity
    if (txCount === 0 && balanceEth < 0.001) {
      sybilPenalty = -100;
    } else if (txCount < 5 && balanceEth < 0.01) {
      sybilPenalty = -50;
    }

    // Penalize suspiciously round balances (common in Sybil attacks)
    const balanceStr = balanceEth.toString();
    if (balanceStr.match(/^[1-9]0+$/)) {
      sybilPenalty -= 25;
    }

    const breakdown = {
      twitterScore,
      githubScore,
      onChainScore,
      sybilPenalty,
    };

    const total = Math.max(
      0,
      breakdown.twitterScore +
        breakdown.githubScore +
        breakdown.onChainScore +
        breakdown.sybilPenalty
    );

    logger.info(`💡 Reputation breakdown for ${address}: TX=${txCount}, Balance=${balanceEth.toFixed(4)} ETH, Score=${total}`);

    return {
      total: Math.min(1000, total), // Cap at 1000
      breakdown,
    };
  }

  /**
   * Batch calculate reputation for multiple users
   */
  async batchCalculateReputation(
    addresses: string[],
    options: {
      syncToChain?: boolean;
      parallel?: boolean;
    } = {}
  ): Promise<ReputationResult[]> {
    logger.info(`📊 Batch calculating reputation for ${addresses.length} users`);

    if (options.parallel) {
      // Calculate in parallel
      return await Promise.all(
        addresses.map(address =>
          this.calculateReputation(address, { syncToChain: options.syncToChain })
        )
      );
    } else {
      // Calculate sequentially
      const results: ReputationResult[] = [];
      for (const address of addresses) {
        const result = await this.calculateReputation(address, {
          syncToChain: options.syncToChain,
        });
        results.push(result);
      }
      return results;
    }
  }

  /**
   * Get reputation leaderboard with staking boosts
   */
  async getLeaderboard(limit: number = 100): Promise<{
    users: Array<{
      address: string;
      baseScore: number;
      effectiveScore: number;
      tier: string;
      rank: number;
    }>;
    totalUsers: number;
  }> {
    // TODO: Implement with database query
    // This would query all users, calculate effective scores, and sort

    logger.info(`📊 Generating leaderboard (top ${limit})`);

    // Mock implementation
    return {
      users: [],
      totalUsers: 0,
    };
  }

  /**
   * Check if reputation needs update
   */
  async needsUpdate(address: string, maxAgeSeconds: number = 86400): Promise<boolean> {
    // Check if reputation was last updated more than maxAgeSeconds ago
    // TODO: Implement with database query

    return true; // For now, always return true
  }

  /**
   * Schedule periodic reputation updates
   */
  async schedulePeriodicUpdates(
    addresses: string[],
    intervalHours: number = 24
  ): Promise<void> {
    logger.info(
      `⏰ Scheduling periodic reputation updates for ${addresses.length} users every ${intervalHours} hours`
    );

    // TODO: Implement with job queue (Bull, BullMQ, etc.)
    // This would:
    // 1. Add jobs to queue
    // 2. Process jobs periodically
    // 3. Calculate and sync reputation
    // 4. Handle failures and retries
  }

  /**
   * Get reputation statistics
   */
  async getStats(): Promise<{
    averageBaseScore: number;
    averageEffectiveScore: number;
    averageBoost: number;
    tierDistribution: Record<string, number>;
  }> {
    // TODO: Implement with database aggregation query

    logger.info('📊 Calculating reputation statistics');

    return {
      averageBaseScore: 0,
      averageEffectiveScore: 0,
      averageBoost: 0,
      tierDistribution: {
        None: 0,
        Bronze: 0,
        Silver: 0,
        Gold: 0,
        Platinum: 0,
      },
    };
  }

  /**
   * Simulate reputation calculation (for testing)
   */
  simulateReputation(
    baseScore: number,
    stakingTier: StakingTier
  ): {
    baseScore: number;
    tier: string;
    multiplier: number;
    effectiveScore: number;
    boost: number;
  } {
    const multiplier = web3Service.getReputationMultiplier(stakingTier);
    const effectiveScore = web3Service.calculateEffectiveReputation(baseScore, stakingTier);
    const boost = effectiveScore - baseScore;

    return {
      baseScore,
      tier: web3Service.getTierName(stakingTier),
      multiplier,
      effectiveScore,
      boost,
    };
  }
}

// Export singleton instance
export const reputationIntegrationService = new ReputationIntegrationService();

/**
 * Comprehensive Reputation Service
 * Integrates Guardian MCP social graph + PageRank + Token Staking + Sybil Detection
 * This is the CORE hackathon implementation tying all components together
 */

import { logger } from '../utils/logger';
import { guardianMCPService, GuardianDataset } from './guardian-mcp.service';
import { graphIngestionService } from './graph-ingestion.service';
import { pagerankService } from './pagerank.service';
import { sybilDetectionService } from './sybil-detection.service';
import { web3Service } from './web3.service';
import { dkgService } from './dkg.service';
import { communityVouchingService } from './community-vouching.service';
import { ethers } from 'ethers';

export interface ComprehensiveReputationScore {
  address: string;

  // Core Scores (0-1000 scale)
  finalScore: number;           // Composite final reputation
  pagerankScore: number;         // Graph-based social reputation
  stakingScore: number;          // Token economic signal
  onchainScore: number;          // Blockchain activity
  socialScore: number;           // Social metrics from Guardian

  // Sybil Analysis
  sybilRiskScore: number;        // 0-100, higher = more suspicious
  sybilRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  isFlagged: boolean;

  // Rankings
  globalRank: number;            // Overall rank
  percentile: number;            // Top X%

  // Metadata
  socialProfiles: Array<{
    platform: string;
    username: string;
    followers: number;
    verified: boolean;
  }>;

  stakingDetails: {
    tracStaked: string;
    neuroStaked: string;
    tier: string;
    lockUntil: number;
  };

  graphMetrics: {
    degree: number;              // Number of connections
    clusterCoefficient: number;  // Network clustering
    community: string;           // Community/cluster ID
  };

  // Provenance
  lastUpdated: number;
  dataSourcesUsed: string[];
  dkgAssetUAL?: string;          // Published to DKG
}

export interface ReputationCalculationOptions {
  useGuardianData: boolean;
  calculatePageRank: boolean;
  runSybilDetection: boolean;
  publishToDKG: boolean;
  forceRefresh: boolean;
}

export class ComprehensiveReputationService {
  private scoreCache: Map<string, ComprehensiveReputationScore> = new Map();
  private lastIngestionTime: number = 0;
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Calculate comprehensive reputation for a single address
   * This is the MAIN function that demonstrates all hackathon objectives
   */
  async calculateReputation(
    address: string,
    options: Partial<ReputationCalculationOptions> = {}
  ): Promise<ComprehensiveReputationScore> {
    const opts: ReputationCalculationOptions = {
      useGuardianData: options.useGuardianData ?? false,  // Disabled - Guardian MCP unavailable, uses real on-chain data only
      calculatePageRank: options.calculatePageRank ?? false,  // Disabled - requires Guardian data
      runSybilDetection: options.runSybilDetection ?? true,
      publishToDKG: options.publishToDKG ?? false,
      forceRefresh: options.forceRefresh ?? false,
    };

    logger.info(`🧮 Calculating comprehensive reputation for ${address}`);

    try {
      // Check cache
      if (!opts.forceRefresh) {
        const cached = this.scoreCache.get(address.toLowerCase());
        if (cached && Date.now() - cached.lastUpdated < this.CACHE_TTL) {
          logger.info(`✅ Returning cached score for ${address}`);
          return cached;
        }
      }

      const dataSources: string[] = [];

      // Step 1: Ensure Guardian data is ingested
      if (opts.useGuardianData) {
        await this.ensureGraphDataIngested();
        dataSources.push('Guardian MCP');
      }

      // Step 2: Get staking information (tokenomics signal)
      logger.info('📊 Fetching staking data...');
      const stakingInfo = await web3Service.getUserStake(address);
      const stakingScore = this.calculateStakingScore(stakingInfo);
      dataSources.push('On-chain Staking');

      // Step 3: Calculate PageRank (graph-based reputation)
      let pagerankScore = 0;
      let graphMetrics = {
        degree: 0,
        clusterCoefficient: 0,
        community: 'unknown',
      };

      if (opts.calculatePageRank) {
        logger.info('🔢 Calculating PageRank...');
        const prResult = await pagerankService.getScore(address);
        if (prResult) {
          pagerankScore = prResult.pagerankScore;
          dataSources.push('PageRank Algorithm');
        }
      }

      // Step 4: Get social graph metrics from Guardian
      logger.info('👥 Fetching social profiles...');
      const socialProfiles = await this.getSocialProfiles(address);
      const socialScore = this.calculateSocialScore(socialProfiles);
      if (socialProfiles.length > 0) {
        dataSources.push('Social Graph');
      }

      // Step 5: Get on-chain activity score
      logger.info('⛓️  Analyzing on-chain activity...');
      const onchainScore = await this.calculateOnchainScore(address);
      dataSources.push('Blockchain Analysis');

      // Step 6: Get community vouching boost
      logger.info('🤝 Checking community vouches...');
      const vouchingBoost = communityVouchingService.getReputationBoost(address);
      dataSources.push('Community Vouching');

      // Step 7: Run Sybil detection
      let sybilRiskScore = 0;
      let sybilRiskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
      let isFlagged = false;

      if (opts.runSybilDetection) {
        logger.info('🔍 Running Sybil detection...');
        const sybilResult = await sybilDetectionService.analyzeSybilRisk(address);
        sybilRiskScore = sybilResult.riskScore.riskScore;
        sybilRiskLevel = sybilResult.riskScore.riskLevel;
        isFlagged = sybilResult.shouldFlag;
        dataSources.push('Sybil Detection');
      }

      // Step 8: Calculate composite final score
      const finalScore = this.calculateFinalScore({
        pagerankScore,
        stakingScore,
        onchainScore,
        socialScore,
        sybilRiskScore,
        vouchingBoost,
      });

      // Step 8: Build comprehensive result
      const result: ComprehensiveReputationScore = {
        address,
        finalScore,
        pagerankScore,
        stakingScore,
        onchainScore,
        socialScore,
        sybilRiskScore,
        sybilRiskLevel,
        isFlagged,
        globalRank: 0, // Will be calculated in batch processing
        percentile: 0,
        socialProfiles,
        stakingDetails: {
          tracStaked: ethers.formatEther(stakingInfo.tracAmount),
          neuroStaked: ethers.formatEther(stakingInfo.neuroAmount),
          tier: String(stakingInfo.tier),
          lockUntil: Number(stakingInfo.unlockedAt),
        },
        graphMetrics,
        lastUpdated: Date.now(),
        dataSourcesUsed: dataSources,
      };

      // Step 9: Publish to DKG if requested
      if (opts.publishToDKG) {
        logger.info('📝 Publishing reputation to DKG...');
        try {
          const ual = await this.publishToDKG(result);
          result.dkgAssetUAL = ual;
          dataSources.push('DKG Publication');
        } catch (error) {
          logger.warn('Failed to publish to DKG:', error);
        }
      }

      // Cache the result
      this.scoreCache.set(address.toLowerCase(), result);

      logger.info(`✅ Comprehensive reputation calculated for ${address}: ${finalScore}/1000`);

      return result;
    } catch (error) {
      logger.error(`Error calculating reputation for ${address}:`, error);
      throw error;
    }
  }

  /**
   * Calculate reputation for multiple addresses in batch
   * Optimized for efficiency
   */
  async calculateBatchReputation(
    addresses: string[],
    options: Partial<ReputationCalculationOptions> = {}
  ): Promise<Map<string, ComprehensiveReputationScore>> {
    logger.info(`🔄 Batch calculating reputation for ${addresses.length} addresses`);

    // Ensure graph data is ingested once
    if (options.useGuardianData !== false) {
      await this.ensureGraphDataIngested();
    }

    // Calculate PageRank for all addresses at once (more efficient)
    const allPageRankScores = new Map<string, number>();
    if (options.calculatePageRank !== false) {
      logger.info('🔢 Calculating PageRank for all addresses...');
      const prScores = await pagerankService.calculateAllScores();
      prScores.forEach((result, addr) => {
        allPageRankScores.set(addr.toLowerCase(), result.pagerankScore);
      });
    }

    // Process addresses in parallel batches
    const results = new Map<string, ComprehensiveReputationScore>();
    const batchSize = 10;

    for (let i = 0; i < addresses.length; i += batchSize) {
      const batch = addresses.slice(i, i + batchSize);

      const batchResults = await Promise.all(
        batch.map(async (addr) => {
          try {
            // Use pre-calculated PageRank scores
            const score = await this.calculateReputation(addr, {
              ...options,
              calculatePageRank: false, // Already calculated
            });

            // Inject the PageRank score
            if (allPageRankScores.has(addr.toLowerCase())) {
              score.pagerankScore = allPageRankScores.get(addr.toLowerCase())!;
              // Recalculate final score with correct PageRank
              score.finalScore = this.calculateFinalScore(score);
            }

            return { address: addr, score };
          } catch (error) {
            logger.error(`Error calculating reputation for ${addr}:`, error);
            return null;
          }
        })
      );

      batchResults.forEach((result) => {
        if (result) {
          results.set(result.address.toLowerCase(), result.score);
        }
      });
    }

    // Calculate global ranks
    this.calculateGlobalRanks(results);

    logger.info(`✅ Batch calculation complete: ${results.size}/${addresses.length} successful`);

    return results;
  }

  /**
   * Get top reputation addresses
   */
  async getTopReputation(limit: number = 100): Promise<ComprehensiveReputationScore[]> {
    logger.info(`📊 Getting top ${limit} reputation addresses`);

    // Get all staking addresses
    const stakingAddresses = await web3Service.getAllStakers();

    // Calculate reputation for all
    const scores = await this.calculateBatchReputation(stakingAddresses, {
      useGuardianData: true,
      calculatePageRank: true,
      runSybilDetection: true,
      publishToDKG: false,
      forceRefresh: false,
    });

    // Sort by final score
    const sorted = Array.from(scores.values())
      .sort((a, b) => b.finalScore - a.finalScore)
      .slice(0, limit);

    return sorted;
  }

  /**
   * Ensure Guardian social graph data is ingested into Neo4j
   */
  private async ensureGraphDataIngested(): Promise<void> {
    const now = Date.now();
    const timeSinceLastIngestion = now - this.lastIngestionTime;
    const INGESTION_INTERVAL = 60 * 60 * 1000; // 1 hour

    // Check if we need to ingest
    if (timeSinceLastIngestion < INGESTION_INTERVAL) {
      logger.info('✅ Graph data already ingested recently');
      return;
    }

    logger.info('🔄 Ingesting Guardian social graph data...');

    try {
      const result = await graphIngestionService.ingestGuardianData({
        platforms: ['twitter', 'reddit', 'tiktok', 'youtube'],
        limit: 100, // Reduced for faster response when using mock data
        mapToAddresses: true,
      });

      this.lastIngestionTime = now;

      logger.info(
        `✅ Graph ingestion complete: ${result.nodesCreated} nodes, ${result.edgesCreated} edges`
      );
    } catch (error) {
      logger.warn('Graph ingestion failed, continuing with existing data:', error);
    }
  }

  /**
   * Get social profiles for an address from Guardian data
   */
  private async getSocialProfiles(address: string): Promise<Array<{
    platform: string;
    username: string;
    followers: number;
    verified: boolean;
  }>> {
    // In production, query Neo4j for mapped social accounts
    // For now, return empty array or mock data
    return [];
  }

  /**
   * Calculate staking score (0-1000)
   */
  private calculateStakingScore(stakingInfo: any): number {
    const tracAmount = Number(ethers.formatEther(stakingInfo.tracAmount));
    const neuroAmount = Number(ethers.formatEther(stakingInfo.neuroAmount));
    const totalStaked = tracAmount + neuroAmount;

    // Tier-based scoring
    const tierScores = {
      'None': 0,
      'Bronze': 200,    // 100 TRAC
      'Silver': 400,    // 1,000 TRAC
      'Gold': 600,      // 10,000 TRAC
      'Platinum': 800,  // 100,000 TRAC
    };

    const baseScore = tierScores[stakingInfo.tier as keyof typeof tierScores] || 0;

    // Add bonus for amount beyond tier minimum
    const amountBonus = Math.min(200, Math.log10(totalStaked + 1) * 50);

    return Math.min(1000, baseScore + amountBonus);
  }

  /**
   * Calculate social score from Guardian profiles
   */
  private calculateSocialScore(profiles: Array<any>): number {
    if (profiles.length === 0) return 0;

    let score = 0;

    profiles.forEach((profile) => {
      // Base score for having a profile
      score += 100;

      // Follower score (logarithmic scale)
      score += Math.min(200, Math.log10(profile.followers + 1) * 30);

      // Verification bonus
      if (profile.verified) {
        score += 100;
      }
    });

    return Math.min(1000, score / profiles.length);
  }

  /**
   * Calculate on-chain activity score
   */
  private async calculateOnchainScore(address: string): Promise<number> {
    try {
      const provider = web3Service.getProvider();
      const txCount = await provider.getTransactionCount(address);
      const balance = await provider.getBalance(address);
      const balanceEth = Number(ethers.formatEther(balance));

      let score = 0;

      // Transaction count score
      if (txCount > 0) {
        score += Math.min(400, Math.log10(txCount) * 100);
      }

      // Balance score
      if (balanceEth > 0) {
        score += Math.min(300, Math.log10(balanceEth + 1) * 50);
      }

      // Age/activity bonus (estimated)
      if (txCount > 50) {
        score += 100; // Active account bonus
      }

      return Math.min(1000, score);
    } catch (error) {
      logger.warn(`Error calculating on-chain score for ${address}:`, error);
      return 0;
    }
  }

  /**
   * Calculate final composite score
   * Weights: PageRank 30%, Staking 30%, Social 20%, OnChain 20%
   * Apply Sybil penalty and community vouching boost
   */
  private calculateFinalScore(scores: {
    pagerankScore: number;
    stakingScore: number;
    socialScore: number;
    onchainScore: number;
    sybilRiskScore: number;
    vouchingBoost?: number;
  }): number {
    const {
      pagerankScore,
      stakingScore,
      socialScore,
      onchainScore,
      sybilRiskScore,
      vouchingBoost = 0,
    } = scores;

    // Weighted combination
    let finalScore =
      pagerankScore * 0.30 +
      stakingScore * 0.30 +
      socialScore * 0.20 +
      onchainScore * 0.20;

    // Apply community vouching boost (directly adds points, max 80)
    finalScore += Math.min(vouchingBoost, 80);

    // Apply Sybil penalty
    if (sybilRiskScore > 0) {
      const penaltyFactor = 1 - (sybilRiskScore / 100) * 0.5; // Max 50% penalty
      finalScore *= penaltyFactor;
    }

    return Math.round(Math.min(1000, Math.max(0, finalScore)));
  }

  /**
   * Calculate global ranks for a set of scores
   */
  private calculateGlobalRanks(scores: Map<string, ComprehensiveReputationScore>): void {
    const sorted = Array.from(scores.values())
      .sort((a, b) => b.finalScore - a.finalScore);

    sorted.forEach((score, index) => {
      score.globalRank = index + 1;
      score.percentile = ((sorted.length - index) / sorted.length) * 100;
    });
  }

  /**
   * Publish reputation score to DKG as Knowledge Asset
   */
  private async publishToDKG(score: ComprehensiveReputationScore): Promise<string> {
    try {
      const ual = await dkgService.createReputationAsset({
        address: score.address,
        baseScore: score.finalScore,
        pagerankScore: score.pagerankScore,
        stakingTier: score.stakingDetails.tier,
        effectiveScore: score.finalScore,
        sybilProbability: score.sybilRiskScore / 100,
        socialProfiles: score.socialProfiles.map((p) => ({
          platform: p.platform,
          username: p.username,
          id: `${p.platform}_${p.username}`,
        })),
        breakdown: {
          pagerank: score.pagerankScore,
          staking: score.stakingScore,
          social: score.socialScore,
          onchain: score.onchainScore,
          sybilRisk: score.sybilRiskScore,
        },
      });

      logger.info(`✅ Published reputation to DKG: ${ual}`);
      return ual;
    } catch (error) {
      logger.error('Error publishing to DKG:', error);
      throw error;
    }
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.scoreCache.clear();
    logger.info('🧹 Score cache cleared');
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    cachedAddresses: number;
    oldestEntry: number | null;
    newestEntry: number | null;
  } {
    const entries = Array.from(this.scoreCache.values());

    return {
      cachedAddresses: entries.length,
      oldestEntry: entries.length > 0 ? Math.min(...entries.map((e) => e.lastUpdated)) : null,
      newestEntry: entries.length > 0 ? Math.max(...entries.map((e) => e.lastUpdated)) : null,
    };
  }
}

// Export singleton instance
export const comprehensiveReputationService = new ComprehensiveReputationService();

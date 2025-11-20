import { Request, Response, NextFunction } from 'express';
import { DKGService } from '../services/dkg.service';
import { GraphDBService } from '../services/graphdb.service';
import { CacheService } from '../services/cache.service';
import { reputationIntegrationService } from '../services/reputation-integration.service';
import { StakingTier } from '../config/contracts';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class ReputationController {
  private dkgService: DKGService;
  private graphDBService: GraphDBService;
  private cacheService: CacheService;

  constructor() {
    this.dkgService = new DKGService();
    this.graphDBService = new GraphDBService();
    this.cacheService = new CacheService();
  }

  async getScore(req: Request, res: Response, next: NextFunction) {
    try {
      const { did } = req.params;

      // Check if DID is an Ethereum address
      const isEthAddress = did.match(/^0x[a-fA-F0-9]{40}$/);

      if (!isEthAddress) {
        return res.status(400).json({
          success: false,
          error: 'DID must be a valid Ethereum address (0x...)',
        });
      }

      // Check cache first
      const cachedScore = await this.cacheService.get(`reputation:${did}`);
      if (cachedScore) {
        logger.info(`Cache hit for reputation score: ${did}`);
        return res.json(JSON.parse(cachedScore));
      }

      // Use real reputation calculation
      const result = await reputationIntegrationService.calculateReputation(did, {
        syncToChain: false,
        includeBreakdown: true,
      });

      const reputationData = {
        did,
        score: result.effectiveScore,
        rank: null, // Requires leaderboard indexing
        confidence: result.breakdown ? 1.0 : 0.5, // Full confidence if we have breakdown
        lastUpdated: new Date().toISOString(),
      };

      // Cache the result
      await this.cacheService.set(
        `reputation:${did}`,
        JSON.stringify(reputationData),
        300 // 5 minutes TTL
      );

      res.json(reputationData);
    } catch (error) {
      logger.error('Error getting reputation score:', error);
      next(createError('Failed to get reputation score', 500));
    }
  }

  async getDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const { did } = req.params;

      // Check if DID is an Ethereum address
      const isEthAddress = did.match(/^0x[a-fA-F0-9]{40}$/);

      if (!isEthAddress) {
        return res.status(400).json({
          success: false,
          error: 'DID must be a valid Ethereum address (0x...)',
        });
      }

      // Get real reputation calculation with breakdown
      const result = await reputationIntegrationService.calculateReputation(did, {
        syncToChain: false,
        includeBreakdown: true,
      });

      const detailsData = {
        did,
        score: result.effectiveScore,
        breakdown: {
          twitter: result.breakdown?.twitterScore || 0,
          github: result.breakdown?.githubScore || 0,
          onChain: result.breakdown?.onChainScore || 0,
          sybilPenalty: result.breakdown?.sybilPenalty || 0,
        },
        staking: {
          tier: result.stakingTierName,
          multiplier: result.multiplier,
          boost: result.boost,
        },
        sybilProbability: null, // Would require Sybil detection API call
        lastUpdated: new Date().toISOString(),
      };

      res.json(detailsData);
    } catch (error) {
      logger.error('Error getting reputation details:', error);
      next(createError('Failed to get reputation details', 500));
    }
  }

  async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const { limit = 100, offset = 0 } = req.query;

      // TODO: Implement actual leaderboard query
      const leaderboard = [];

      res.json({
        total: 0,
        limit: Number(limit),
        offset: Number(offset),
        results: leaderboard,
      });
    } catch (error) {
      logger.error('Error getting leaderboard:', error);
      next(createError('Failed to get leaderboard', 500));
    }
  }

  async updateReputation(req: Request, res: Response, next: NextFunction) {
    try {
      const { did } = req.params;

      // TODO: Implement reputation update logic
      logger.info(`Updating reputation for ${did}`);

      res.json({
        success: true,
        message: 'Reputation update initiated',
      });
    } catch (error) {
      logger.error('Error updating reputation:', error);
      next(createError('Failed to update reputation', 500));
    }
  }

  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const { did } = req.params;
      const { limit = 30 } = req.query;

      // TODO: Implement history query
      const history = [];

      res.json({
        did,
        history,
      });
    } catch (error) {
      logger.error('Error getting reputation history:', error);
      next(createError('Failed to get reputation history', 500));
    }
  }

  async verifyReputation(req: Request, res: Response, next: NextFunction) {
    try {
      const { did } = req.params;
      const { paymentProof } = req.body;

      // Check if DID is an Ethereum address
      const isEthAddress = did.match(/^0x[a-fA-F0-9]{40}$/);

      if (!isEthAddress) {
        return res.status(400).json({
          success: false,
          error: 'DID must be a valid Ethereum address (0x...)',
        });
      }

      // Get real reputation score
      const result = await reputationIntegrationService.calculateReputation(did, {
        syncToChain: false,
        includeBreakdown: false,
      });

      // ZK proof generation requires:
      // 1. ZK circuit for reputation threshold verification
      // 2. Trusted setup ceremony
      // 3. Prover/Verifier implementation
      // For now, return verification status without ZK proof

      res.json({
        verified: true,
        zkProof: null, // ZK proof generation not implemented yet
        threshold: result.effectiveScore >= 500, // Example threshold
        score: result.effectiveScore,
        note: 'ZK proof generation requires circuit implementation',
      });
    } catch (error) {
      logger.error('Error verifying reputation:', error);
      next(createError('Failed to verify reputation', 500));
    }
  }

  // ===== New Reputation Integration Methods =====

  /**
   * Calculate reputation with staking boost for a single user
   * POST /api/v1/reputation/calculate
   * Body: { address: string, syncToChain?: boolean, includeBreakdown?: boolean }
   */
  async calculateReputation(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, syncToChain = false, includeBreakdown = true } = req.body;

      // Validate address
      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      const result = await reputationIntegrationService.calculateReputation(address, {
        syncToChain,
        includeBreakdown,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Error in calculateReputation:', error);
      next(error);
    }
  }

  /**
   * Batch calculate reputation for multiple users
   * POST /api/v1/reputation/batch
   * Body: { addresses: string[], syncToChain?: boolean, parallel?: boolean }
   */
  async batchCalculateReputation(req: Request, res: Response, next: NextFunction) {
    try {
      const { addresses, syncToChain = false, parallel = true } = req.body;

      // Validate addresses
      if (!Array.isArray(addresses) || addresses.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'addresses must be a non-empty array',
        });
      }

      if (addresses.length > 100) {
        return res.status(400).json({
          success: false,
          error: 'Maximum 100 addresses allowed per batch',
        });
      }

      // Validate each address
      for (const address of addresses) {
        if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
          return res.status(400).json({
            success: false,
            error: `Invalid Ethereum address: ${address}`,
          });
        }
      }

      const results = await reputationIntegrationService.batchCalculateReputation(addresses, {
        syncToChain,
        parallel,
      });

      res.json({
        success: true,
        data: {
          count: results.length,
          results,
        },
      });
    } catch (error) {
      logger.error('Error in batchCalculateReputation:', error);
      next(error);
    }
  }

  /**
   * Get reputation statistics
   * GET /api/v1/reputation/stats
   */
  async getReputationStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await reputationIntegrationService.getStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Error in getReputationStats:', error);
      next(error);
    }
  }

  /**
   * Check if reputation needs update
   * GET /api/v1/reputation/:address/needs-update?maxAge=86400
   */
  async checkNeedsUpdate(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const maxAgeSeconds = parseInt(req.query.maxAge as string) || 86400; // 24 hours default

      // Validate address
      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      const needsUpdate = await reputationIntegrationService.needsUpdate(address, maxAgeSeconds);

      res.json({
        success: true,
        data: {
          address,
          needsUpdate,
          maxAgeSeconds,
        },
      });
    } catch (error) {
      logger.error('Error in checkNeedsUpdate:', error);
      next(error);
    }
  }

  /**
   * Simulate reputation calculation (for testing/preview)
   * POST /api/v1/reputation/simulate
   * Body: { address: string, changes: object } OR { baseScore: number, stakingTier: number }
   */
  async simulateReputation(req: Request, res: Response, next: NextFunction) {
    try {
      const { baseScore, stakingTier, address, changes } = req.body;

      // Support two formats:
      // 1. Direct simulation: { baseScore, stakingTier }
      // 2. Address-based simulation: { address, changes }

      if (address && changes) {
        // Address-based simulation - get current reputation and apply changes
        const currentRepResult = await reputationIntegrationService.calculateReputation(address);
        const currentBase = currentRepResult.baseReputation;
        const currentTier = currentRepResult.tier;

        // Apply changes to base score
        let newBaseScore = currentBase;
        if (changes.twitterScore) newBaseScore += changes.twitterScore;
        if (changes.githubScore) newBaseScore += changes.githubScore;
        if (changes.onchainScore) newBaseScore += changes.onchainScore;

        // Ensure within bounds
        newBaseScore = Math.max(0, Math.min(10000, newBaseScore));

        const result = reputationIntegrationService.simulateReputation(
          newBaseScore,
          currentTier
        );

        return res.json({
          success: true,
          data: {
            ...result,
            originalBase: currentBase,
            changesApplied: changes,
          },
        });
      }

      // Direct simulation format
      // Validate inputs
      if (typeof baseScore !== 'number' || baseScore < 0 || baseScore > 10000) {
        return res.status(400).json({
          success: false,
          error: 'baseScore must be a number between 0 and 10000 OR provide address and changes',
        });
      }

      const tier = stakingTier !== undefined ? stakingTier : StakingTier.None;

      if (
        typeof tier !== 'number' ||
        tier < StakingTier.None ||
        tier > StakingTier.Platinum
      ) {
        return res.status(400).json({
          success: false,
          error: `stakingTier must be a number between ${StakingTier.None} and ${StakingTier.Platinum}`,
        });
      }

      const result = reputationIntegrationService.simulateReputation(
        baseScore,
        tier as StakingTier
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Error in simulateReputation:', error);
      next(error);
    }
  }

  /**
   * Schedule periodic reputation updates
   * POST /api/v1/reputation/schedule
   * Body: { addresses: string[], intervalHours: number }
   */
  async schedulePeriodicUpdates(req: Request, res: Response, next: NextFunction) {
    try {
      const { addresses, intervalHours = 24 } = req.body;

      // Validate addresses
      if (!Array.isArray(addresses) || addresses.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'addresses must be a non-empty array',
        });
      }

      // Validate each address
      for (const address of addresses) {
        if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
          return res.status(400).json({
            success: false,
            error: `Invalid Ethereum address: ${address}`,
          });
        }
      }

      // Validate interval
      if (typeof intervalHours !== 'number' || intervalHours < 1 || intervalHours > 168) {
        return res.status(400).json({
          success: false,
          error: 'intervalHours must be between 1 and 168 (1 week)',
        });
      }

      await reputationIntegrationService.schedulePeriodicUpdates(addresses, intervalHours);

      res.json({
        success: true,
        data: {
          message: `Scheduled periodic updates for ${addresses.length} addresses`,
          count: addresses.length,
          intervalHours,
        },
      });
    } catch (error) {
      logger.error('Error in schedulePeriodicUpdates:', error);
      next(error);
    }
  }
}

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';
import { stakingService } from '../services/staking.service';

export class StakingController {
  /**
   * GET /api/staking/:address
   * Get comprehensive staking data for a user
   */
  async getStakingInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return next(createError('Invalid Ethereum address', 400));
      }

      const stakingData = await stakingService.getUserStakingData(address);

      res.json({
        success: true,
        data: stakingData,
      });
    } catch (error) {
      logger.error('Error getting staking info:', error);
      next(createError('Failed to get staking info', 500));
    }
  }

  /**
   * GET /api/staking/:address/tier
   * Get staking tier for a user
   */
  async getTier(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return next(createError('Invalid Ethereum address', 400));
      }

      const tierData = await stakingService.getUserTier(address);

      res.json({
        success: true,
        data: tierData,
      });
    } catch (error) {
      logger.error('Error getting tier:', error);
      next(createError('Failed to get tier', 500));
    }
  }

  /**
   * GET /api/staking/total
   * Get global staking statistics
   */
  async getTotalStaked(req: Request, res: Response, next: NextFunction) {
    try {
      const overview = await stakingService.getStakingOverview();

      res.json({
        success: true,
        data: overview,
      });
    } catch (error) {
      logger.error('Error getting total staked:', error);
      next(createError('Failed to get total staked', 500));
    }
  }

  /**
   * GET /api/staking/stats
   * Get aggregate staking statistics (total users, total staked, etc.)
   */
  async getStakingStats(req: Request, res: Response, next: NextFunction) {
    try {
      const overview = await stakingService.getStakingOverview();

      res.json({
        success: true,
        data: {
          totalStaked: overview.totalTracStaked, // Use the correct field from StakingOverview
          totalNeuroStaked: overview.totalNeuroStaked,
          totalUsers: overview.totalStakers || 0, // Use totalStakers from StakingOverview
          totalStakers: overview.totalStakers || 0,
          averageStake: overview.averageStake || '0',
          tierDistribution: {},
          apy: null, // APY calculation requires time-series data - to be implemented with rewards tracking
          lastUpdated: new Date().toISOString(),
        },
      });
    } catch (error) {
      logger.error('Error getting staking stats:', error);
      next(createError('Failed to get staking stats', 500));
    }
  }

  /**
   * GET /api/staking/top?limit=10
   * Get top stakers leaderboard
   */
  async getTopStakers(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;

      if (limit < 1 || limit > 100) {
        return next(createError('Limit must be between 1 and 100', 400));
      }

      // Get top stakers from staking service
      // This queries real on-chain events and contract state
      const topStakers = await stakingService.getTopStakers(limit);

      res.json({
        success: true,
        data: {
          stakers: topStakers,
          total: topStakers.length,
          limit,
        },
      });
    } catch (error) {
      logger.error('Error getting top stakers:', error);
      next(createError('Failed to get top stakers', 500));
    }
  }

  /**
   * GET /api/staking/:address/reputation
   * Get effective reputation (with staking boost)
   */
  async getEffectiveReputation(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const { baseScore } = req.query;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return next(createError('Invalid Ethereum address', 400));
      }

      if (!baseScore || isNaN(Number(baseScore))) {
        return next(createError('Invalid base score', 400));
      }

      const reputationData = await stakingService.getEffectiveReputation(
        address,
        Number(baseScore)
      );

      res.json({
        success: true,
        data: reputationData,
      });
    } catch (error) {
      logger.error('Error getting effective reputation:', error);
      next(createError('Failed to get effective reputation', 500));
    }
  }

  /**
   * GET /api/staking/:address/progress
   * Get tier progress for a user
   */
  async getTierProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return next(createError('Invalid Ethereum address', 400));
      }

      const progressData = await stakingService.getTierProgress(address);

      res.json({
        success: true,
        data: progressData,
      });
    } catch (error) {
      logger.error('Error getting tier progress:', error);
      next(createError('Failed to get tier progress', 500));
    }
  }

  /**
   * GET /api/staking/:address/balances
   * Get token balances for a user
   */
  async getTokenBalances(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return next(createError('Invalid Ethereum address', 400));
      }

      const balances = await stakingService.getTokenBalances(address);

      res.json({
        success: true,
        data: balances,
      });
    } catch (error) {
      logger.error('Error getting token balances:', error);
      next(createError('Failed to get token balances', 500));
    }
  }

  /**
   * POST /api/staking/sync-reputation
   * Sync reputation score to blockchain (admin/oracle only)
   */
  async syncReputation(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, score } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return next(createError('Invalid Ethereum address', 400));
      }

      if (score === undefined || isNaN(Number(score))) {
        return next(createError('Invalid reputation score', 400));
      }

      const txHash = await stakingService.syncReputationToChain(address, Number(score));

      res.json({
        success: true,
        data: {
          transactionHash: txHash,
          address,
          score: Number(score),
        },
      });
    } catch (error) {
      logger.error('Error syncing reputation:', error);
      next(createError('Failed to sync reputation', 500));
    }
  }

  /**
   * POST /api/staking/slash
   * Slash a user's stake (admin/oracle only)
   */
  async slashUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, percentage, reason } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return next(createError('Invalid Ethereum address', 400));
      }

      if (!percentage || isNaN(Number(percentage)) || percentage < 0 || percentage > 100) {
        return next(createError('Invalid percentage (must be between 0 and 100)', 400));
      }

      if (!reason || reason.trim().length === 0) {
        return next(createError('Reason is required', 400));
      }

      const txHash = await stakingService.slashUser(address, Number(percentage), reason);

      res.json({
        success: true,
        data: {
          transactionHash: txHash,
          address,
          percentage: Number(percentage),
          reason,
        },
      });
    } catch (error) {
      logger.error('Error slashing user:', error);
      next(createError('Failed to slash user', 500));
    }
  }

  /**
   * GET /api/staking/health
   * Get contract health status
   */
  async getHealth(req: Request, res: Response, next: NextFunction) {
    try {
      const health = await stakingService.getContractHealth();

      res.json({
        success: true,
        data: health,
      });
    } catch (error) {
      logger.error('Error getting health:', error);
      next(createError('Failed to get health status', 500));
    }
  }
}

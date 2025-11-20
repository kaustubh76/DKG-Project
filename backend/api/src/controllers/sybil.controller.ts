/**
 * Sybil Controller
 * API endpoints for Sybil detection and analysis
 */

import { Request, Response, NextFunction } from 'express';
import { sybilDetectionService } from '../services/sybil-detection.service';
import { logger } from '../utils/logger';

export class SybilController {
  /**
   * Analyze address for Sybil risk
   * POST /api/v1/sybil/analyze
   * Body: { address: string }
   */
  async analyzeSybilRisk(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      const result = await sybilDetectionService.analyzeSybilRisk(address);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Error in analyzeSybilRisk:', error);
      next(error);
    }
  }

  /**
   * Get risk score for an address
   * GET /api/v1/sybil/risk/:address
   */
  async getRiskScore(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      const result = await sybilDetectionService.analyzeSybilRisk(address);

      res.json({
        success: true,
        data: {
          address,
          riskScore: result.riskScore.riskScore,
          riskLevel: result.riskScore.riskLevel,
          confidence: result.riskScore.confidence,
          shouldFlag: result.shouldFlag,
          shouldSlash: result.shouldSlash,
        },
      });
    } catch (error) {
      logger.error('Error in getRiskScore:', error);
      next(error);
    }
  }

  /**
   * Batch analyze multiple addresses
   * POST /api/v1/sybil/batch
   * Body: { addresses: string[] }
   */
  async batchAnalyze(req: Request, res: Response, next: NextFunction) {
    try {
      const { addresses } = req.body;

      if (!Array.isArray(addresses) || addresses.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'addresses must be a non-empty array',
        });
      }

      if (addresses.length > 50) {
        return res.status(400).json({
          success: false,
          error: 'Maximum 50 addresses allowed per batch',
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

      const results = await sybilDetectionService.batchAnalyzeSybilRisk(addresses);

      // Convert Map to array for JSON response
      const resultsArray = Array.from(results.entries()).map(([address, result]) => ({
        address,
        ...result,
      }));

      res.json({
        success: true,
        data: {
          count: resultsArray.length,
          results: resultsArray,
        },
      });
    } catch (error) {
      logger.error('Error in batchAnalyze:', error);
      next(error);
    }
  }

  /**
   * Report a suspected Sybil account
   * POST /api/v1/sybil/report
   * Body: { address: string, reason: string, reporter: string }
   */
  async reportSybil(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, reason, reporter } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      if (!reason || reason.length < 10) {
        return res.status(400).json({
          success: false,
          error: 'Reason must be at least 10 characters',
        });
      }

      if (!reporter || !reporter.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid reporter address',
        });
      }

      await sybilDetectionService.flagAccount(address, reason, reporter);

      // Analyze the reported account
      const analysis = await sybilDetectionService.analyzeSybilRisk(address);

      res.json({
        success: true,
        message: 'Report submitted successfully',
        data: {
          address,
          analysis,
        },
      });
    } catch (error) {
      logger.error('Error in reportSybil:', error);
      next(error);
    }
  }

  /**
   * Get list of flagged accounts
   * GET /api/v1/sybil/flagged
   */
  async getFlaggedAccounts(req: Request, res: Response, next: NextFunction) {
    try {
      const flagged = await sybilDetectionService.getFlaggedAccounts();

      // Ensure flagged is always an array
      const flaggedArray = Array.isArray(flagged) ? flagged : [];

      res.json({
        success: true,
        data: {
          count: flaggedArray.length,
          flagged: flaggedArray,
          accounts: flaggedArray, // Alias for compatibility
        },
      });
    } catch (error) {
      logger.error('Error in getFlaggedAccounts:', error);
      next(error);
    }
  }

  /**
   * Get detailed analysis with breakdown
   * GET /api/v1/sybil/analysis/:address
   */
  async getDetailedAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      const result = await sybilDetectionService.analyzeSybilRisk(address);

      res.json({
        success: true,
        data: {
          address,
          ...result,
          analysis: {
            factorsBreakdown: result.riskScore.factors.map(f => ({
              category: f.category,
              score: f.score,
              weight: f.weight,
              contribution: Math.round(f.score * f.weight),
              description: f.description,
            })),
          },
        },
      });
    } catch (error) {
      logger.error('Error in getDetailedAnalysis:', error);
      next(error);
    }
  }

  /**
   * Get Sybil detection statistics
   * GET /api/v1/sybil/stats
   */
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const flagged = await sybilDetectionService.getFlaggedAccounts();

      const stats = {
        totalAnalyzed: 0, // Would query from database
        totalFlagged: flagged.length,
        riskLevelDistribution: {
          low: 0,
          medium: 0,
          high: 0,
          critical: 0,
        },
        recentActivity: {
          last24h: 0,
          last7d: 0,
          last30d: 0,
        },
      };

      // Count by risk level
      flagged.forEach(account => {
        stats.riskLevelDistribution[account.riskLevel]++;
      });

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Error in getStats:', error);
      next(error);
    }
  }
}

// Export singleton instance
export const sybilController = new SybilController();

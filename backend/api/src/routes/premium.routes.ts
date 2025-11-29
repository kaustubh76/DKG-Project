/**
 * Premium API Routes
 * Protected by x402 micropayment protocol
 * Demonstrates hackathon objective: transactions via x402 for quality data
 */

import express, { Request, Response } from 'express';
import { x402Middleware, getX402Catalog } from '../middleware/x402.middleware';
import { comprehensiveReputationService } from '../services/comprehensive-reputation.service';
import { sybilDetectionService } from '../services/sybil-detection.service';
import { pagerankService } from '../services/pagerank.service';
import { dkgService } from '../services/dkg.service';
import { logger } from '../utils/logger';

const router = express.Router();

/**
 * GET /api/v1/premium/catalog
 * Get catalog of available premium endpoints
 * Free endpoint - shows what's available
 */
router.get('/catalog', getX402Catalog());

/**
 * GET /api/v1/premium/reputation/:address
 * Get comprehensive reputation analysis for an address
 * Price: 0.01 ETH
 */
router.get(
  '/reputation/:address',
  x402Middleware({
    resource: 'reputation:detailed',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      const { address } = req.params;

      logger.info(`📊 Premium request: Comprehensive reputation for ${address}`);

      const reputation = await comprehensiveReputationService.calculateReputation(address, {
        useGuardianData: false,  // Disabled - Guardian MCP requires configuration
        calculatePageRank: false, // Disabled - requires Guardian data
        runSybilDetection: true,
        publishToDKG: false,
        forceRefresh: true,
      });

      res.json({
        success: true,
        data: reputation,
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium reputation endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * POST /api/v1/premium/reputation/bulk
 * Get reputation for multiple addresses
 * Price: 0.05 ETH
 */
router.post(
  '/reputation/bulk',
  x402Middleware({
    resource: 'reputation:bulk',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      const { addresses } = req.body;

      if (!Array.isArray(addresses) || addresses.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'addresses must be a non-empty array',
        });
      }

      if (addresses.length > 100) {
        return res.status(400).json({
          success: false,
          error: 'Maximum 100 addresses per request',
        });
      }

      logger.info(`📊 Premium request: Bulk reputation for ${addresses.length} addresses`);

      const results = await comprehensiveReputationService.calculateBatchReputation(addresses, {
        useGuardianData: true,
        calculatePageRank: true,
        runSybilDetection: true,
        publishToDKG: false,
        forceRefresh: false,
      });

      // Convert Map to object for JSON response
      const resultsObj: Record<string, any> = {};
      results.forEach((score, address) => {
        resultsObj[address] = score;
      });

      res.json({
        success: true,
        data: resultsObj,
        count: results.size,
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium bulk reputation endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/premium/top-reputation
 * Get top 100 reputation holders with full analysis
 * Price: 0.02 ETH
 */
router.get(
  '/top-reputation',
  x402Middleware({
    resource: 'reputation:detailed',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 100, 100);

      logger.info(`📊 Premium request: Top ${limit} reputation holders`);

      const topUsers = await comprehensiveReputationService.getTopReputation(limit);

      res.json({
        success: true,
        data: topUsers,
        count: topUsers.length,
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium top reputation endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/premium/sybil-analysis/:address
 * Advanced Sybil detection with full breakdown
 * Price: 0.02 ETH
 */
router.get(
  '/sybil-analysis/:address',
  x402Middleware({
    resource: 'sybil:advanced',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      const { address } = req.params;

      logger.info(`🔍 Premium request: Advanced Sybil analysis for ${address}`);

      const sybilAnalysis = await sybilDetectionService.analyzeSybilRisk(address);

      res.json({
        success: true,
        data: sybilAnalysis,
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium Sybil analysis endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/premium/pagerank-scores
 * Get PageRank scores for all users in the graph
 * Price: 0.03 ETH
 */
router.get(
  '/pagerank-scores',
  x402Middleware({
    resource: 'historical:data',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      logger.info('📊 Premium request: All PageRank scores');

      const scores = await pagerankService.calculateAllScores();

      // Convert Map to array for JSON response
      const scoresArray = Array.from(scores.values());

      res.json({
        success: true,
        data: scoresArray,
        count: scoresArray.length,
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium PageRank scores endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * POST /api/v1/premium/publish-to-dkg
 * Publish reputation scores to DKG as Knowledge Assets
 * Price: 0.05 ETH
 */
router.post(
  '/publish-to-dkg',
  x402Middleware({
    resource: 'api:premium',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      const { addresses } = req.body;

      if (!Array.isArray(addresses) || addresses.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'addresses must be a non-empty array',
        });
      }

      logger.info(`📝 Premium request: Publish ${addresses.length} reputations to DKG`);

      const results = [];
      const errors = [];

      for (const address of addresses) {
        try {
          const reputation = await comprehensiveReputationService.calculateReputation(address, {
            useGuardianData: true,
            calculatePageRank: true,
            runSybilDetection: true,
            publishToDKG: true,
            forceRefresh: false,
          });

          results.push({
            address,
            ual: reputation.dkgAssetUAL,
            success: true,
          });
        } catch (error) {
          errors.push({
            address,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      res.json({
        success: true,
        data: {
          published: results,
          errors,
        },
        count: results.length,
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium DKG publish endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/premium/verified-content-feed
 * Get content from high-reputation sources only
 * Demonstrates quality data via micropayments
 * Price: 0.01 ETH
 */
router.get(
  '/verified-content-feed',
  x402Middleware({
    resource: 'reputation:detailed',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      const minReputation = parseInt(req.query.minReputation as string) || 700;

      logger.info(`📰 Premium request: Verified content feed (min rep: ${minReputation})`);

      // Get top reputation users
      const topUsers = await comprehensiveReputationService.getTopReputation(100);

      // Filter by minimum reputation
      const verifiedSources = topUsers.filter((user) => user.finalScore >= minReputation);

      // In production, this would fetch actual content from these sources
      // For demo, return the verified sources
      res.json({
        success: true,
        data: {
          sources: verifiedSources,
          criteria: {
            minReputation,
            requiresStaking: true,
            requiresPageRank: true,
            sybilFiltered: true,
          },
          message: 'These sources have been verified through multi-factor reputation analysis',
        },
        count: verifiedSources.length,
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium verified content feed endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/premium/trust-graph-export
 * Export full trust graph with all metrics
 * Price: 0.1 ETH (most expensive - includes everything)
 */
router.get(
  '/trust-graph-export',
  x402Middleware({
    resource: 'api:premium',
    allowTestMode: process.env.NODE_ENV === 'development',
  }),
  async (req: Request, res: Response) => {
    try {
      logger.info('📊 Premium request: Full trust graph export');

      // Get all reputation scores
      const topUsers = await comprehensiveReputationService.getTopReputation(1000);

      // Get PageRank scores
      const prScores = await pagerankService.calculateAllScores();

      // Get Sybil flags
      const flaggedAccounts = await sybilDetectionService.getFlaggedAccounts();

      res.json({
        success: true,
        data: {
          reputationScores: topUsers,
          pagerankScores: Array.from(prScores.values()),
          sybilFlags: flaggedAccounts,
          metadata: {
            totalAccounts: topUsers.length,
            averageReputation:
              topUsers.reduce((sum, u) => sum + u.finalScore, 0) / topUsers.length,
            flaggedCount: flaggedAccounts.length,
            generatedAt: new Date().toISOString(),
          },
        },
        premium: true,
        timestamp: Date.now(),
      });
    } catch (error) {
      logger.error('Error in premium trust graph export endpoint:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

export default router;

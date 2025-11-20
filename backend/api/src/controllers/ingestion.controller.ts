import { Request, Response, NextFunction } from 'express';
import { graphIngestionService } from '../services/graph-ingestion.service';
import { guardianMCPService } from '../services/guardian-mcp.service';
import { DKGService } from '../services/dkg.service';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

const dkgService = new DKGService();

export class IngestionController {
  /**
   * Ingest Guardian social graph data
   * POST /api/v1/ingestion/guardian
   * Body: { platforms?: string[], limit?: number, mapToAddresses?: boolean, storeToDKG?: boolean }
   */
  async ingestGuardianData(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        platforms = ['twitter', 'reddit', 'tiktok', 'youtube'],
        limit = 1000,
        mapToAddresses = true,
        storeToDKG = true,
      } = req.body;

      logger.info(`Starting Guardian data ingestion: ${JSON.stringify({ platforms, limit })}`);

      // Step 1: Ingest into Neo4j
      const result = await graphIngestionService.ingestGuardianData({
        platforms,
        limit,
        mapToAddresses,
      });

      // Step 2: Optionally store to DKG as Knowledge Asset
      let dkgUAL: string | undefined;

      if (storeToDKG && result.nodesCreated > 0) {
        try {
          const dataset = await guardianMCPService.fetchSocialGraph({ platforms, limit: 100 });
          const formatted = guardianMCPService.convertToNeo4jFormat(dataset);

          dkgUAL = await dkgService.createSocialGraphAsset({
            nodes: formatted.nodes,
            edges: formatted.relationships.map(r => ({
              from: r.from,
              to: r.to,
              type: r.type,
            })),
            metadata: dataset.metadata,
          });

          logger.info(`Stored social graph to DKG: ${dkgUAL}`);
        } catch (error) {
          logger.error('Failed to store to DKG:', error);
        }
      }

      res.json({
        success: true,
        data: {
          ...result,
          dkgUAL,
        },
      });
    } catch (error) {
      logger.error('Error in ingestGuardianData:', error);
      next(error);
    }
  }

  /**
   * Get ingestion statistics
   * GET /api/v1/ingestion/stats
   */
  async getIngestionStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await graphIngestionService.getIngestionStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Error in getIngestionStats:', error);
      next(error);
    }
  }

  /**
   * Clear graph database
   * DELETE /api/v1/ingestion/clear
   */
  async clearGraph(req: Request, res: Response, next: NextFunction) {
    try {
      const { confirm } = req.body;

      if (confirm !== 'YES_DELETE_ALL') {
        return res.status(400).json({
          success: false,
          error: 'Must provide confirmation: { "confirm": "YES_DELETE_ALL" }',
        });
      }

      const result = await graphIngestionService.clearGraph();

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Error in clearGraph:', error);
      next(error);
    }
  }

  /**
   * Check Guardian MCP health
   * GET /api/v1/ingestion/guardian/health
   */
  async checkGuardianHealth(req: Request, res: Response, next: NextFunction) {
    try {
      const health = await guardianMCPService.healthCheck();

      res.json({
        success: true,
        data: health,
      });
    } catch (error) {
      logger.error('Error in checkGuardianHealth:', error);
      next(error);
    }
  }
}

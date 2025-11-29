/**
 * DKG Controller
 * Handles Knowledge Asset creation, retrieval, and SPARQL queries
 */

import { Request, Response } from 'express';
import { DKGService } from '../services/dkg.service';
import { ReputationIntegrationService } from '../services/reputation-integration.service';
import { logger } from '../utils/logger';

const dkgService = new DKGService();
const reputationService = new ReputationIntegrationService();

export class DKGController {
  /**
   * POST /api/v1/dkg/publish
   * Publish reputation to DKG as Knowledge Asset
   */
  async publishReputation(req: Request, res: Response): Promise<void> {
    try {
      const { address } = req.body;

      if (!address) {
        res.status(400).json({ error: 'Address required' });
        return;
      }

      // Validate Ethereum address format
      if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
        res.status(400).json({ error: 'Invalid Ethereum address' });
        return;
      }

      logger.info(`Publishing reputation for ${address} to DKG`);

      // Calculate reputation
      const reputation = await reputationService.calculateReputation(address);

      // Store to DKG
      const ual = await dkgService.createReputationAsset({
        address: reputation.address,
        baseScore: reputation.baseScore,
        pagerankScore: 0,
        stakingTier: String(reputation.stakingTier),
        effectiveScore: reputation.effectiveScore,
        sybilProbability: 0,
        breakdown: reputation.breakdown,
      });

      res.json({
        success: true,
        ual,
        reputation,
        message: 'Reputation published to DKG successfully',
      });
    } catch (error) {
      logger.error('Error publishing to DKG:', error);
      res.status(500).json({
        error: 'Failed to publish to DKG',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/dkg/query/:address
   * Query reputation from DKG by Ethereum address
   */
  async queryByAddress(req: Request, res: Response): Promise<void> {
    try {
      const { address } = req.params;

      if (!address) {
        res.status(400).json({ error: 'Address required' });
        return;
      }

      logger.info(`Querying DKG for address ${address}`);

      const results = await dkgService.queryByAddress(address);

      res.json({
        success: true,
        address,
        results,
        count: results.length,
      });
    } catch (error) {
      logger.error('Error querying DKG:', error);
      res.status(500).json({
        error: 'Failed to query DKG',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/dkg/asset/:ual
   * Get specific asset by UAL
   */
  async getAsset(req: Request, res: Response): Promise<void> {
    try {
      const { ual } = req.params;

      if (!ual) {
        res.status(400).json({ error: 'UAL required' });
        return;
      }

      logger.info(`Fetching asset: ${ual}`);

      const asset = await dkgService.getAsset(ual);

      res.json({
        success: true,
        asset,
      });
    } catch (error) {
      logger.error('Error getting asset:', error);
      res.status(404).json({
        error: 'Asset not found',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * POST /api/v1/dkg/bulk-publish
   * Publish multiple reputations at once
   */
  async bulkPublish(req: Request, res: Response): Promise<void> {
    try {
      const { addresses } = req.body;

      if (!Array.isArray(addresses) || addresses.length === 0) {
        res.status(400).json({ error: 'Array of addresses required' });
        return;
      }

      if (addresses.length > 100) {
        res.status(400).json({ error: 'Maximum 100 addresses allowed' });
        return;
      }

      logger.info(`Bulk publishing ${addresses.length} reputations to DKG`);

      const results: Array<{ address: string; ual: string; score: number }> = [];
      const errors: Array<{ address: string; error: string }> = [];

      for (const address of addresses) {
        try {
          // Calculate reputation
          const reputation = await reputationService.calculateReputation(address);

          // Store to DKG
          const ual = await dkgService.createReputationAsset({
            address: reputation.address,
            baseScore: reputation.baseScore,
            pagerankScore: 0,
            stakingTier: String(reputation.stakingTier),
            effectiveScore: reputation.effectiveScore,
            sybilProbability: 0,
            breakdown: reputation.breakdown,
          });

          results.push({
            address,
            ual,
            score: reputation.effectiveScore,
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
        published: results.length,
        failed: errors.length,
        results,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error) {
      logger.error('Error in bulk publish:', error);
      res.status(500).json({
        error: 'Failed to bulk publish',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/dkg/assets
   * List all Knowledge Assets - returns stats since full listing requires SPARQL
   */
  async listAssets(_req: Request, res: Response): Promise<void> {
    try {
      const stats = dkgService.getStats();

      res.json({
        success: true,
        message: 'Use SPARQL queries to list assets',
        stats,
      });
    } catch (error) {
      logger.error('Error listing assets:', error);
      res.status(500).json({
        error: 'Failed to list assets',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * GET /api/v1/dkg/stats
   * Get DKG service statistics
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = dkgService.getStats();

      res.json({
        success: true,
        stats,
      });
    } catch (error) {
      logger.error('Error getting DKG stats:', error);
      res.status(500).json({
        error: 'Failed to get stats',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * POST /api/v1/dkg/update/:ual
   * Update existing Knowledge Asset
   */
  async updateAsset(req: Request, res: Response): Promise<void> {
    try {
      const { ual } = req.params;
      const updateData = req.body;

      if (!ual) {
        res.status(400).json({ error: 'UAL required' });
        return;
      }

      logger.info(`Updating asset: ${ual}`);

      const updatedUAL = await dkgService.updateAsset(ual, updateData);

      res.json({
        success: true,
        ual: updatedUAL,
        message: 'Asset updated successfully',
      });
    } catch (error) {
      logger.error('Error updating asset:', error);
      res.status(500).json({
        error: 'Failed to update asset',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

export const dkgController = new DKGController();

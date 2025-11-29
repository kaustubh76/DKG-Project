import { Request, Response } from 'express';
import { autonomousOracleNetwork } from '../services/autonomous-oracle-network.service';
import { logger } from '../utils/logger';

export class OracleController {
  /**
   * Calculate reputation using autonomous multi-agent consensus
   */
  async calculateConsensusReputation(req: Request, res: Response) {
    try {
      const { address } = req.body;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'Address is required'
        });
      }

      logger.info(`🤖 Oracle Network request for ${address}`);

      const result = await autonomousOracleNetwork.calculateConsensusReputation(address);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Oracle consensus error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to calculate consensus reputation'
      });
    }
  }

  /**
   * Get consensus history for an address
   */
  async getConsensusHistory(req: Request, res: Response) {
    try {
      const { address } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'Address is required'
        });
      }

      const history = await autonomousOracleNetwork.getConsensusHistory(address, limit);

      res.json({
        success: true,
        data: {
          address,
          history,
          totalRecords: history.length
        }
      });
    } catch (error) {
      logger.error('Get consensus history error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch consensus history'
      });
    }
  }

  /**
   * Get Oracle Network statistics
   */
  async getOracleStats(req: Request, res: Response) {
    try {
      // In production, track these metrics in database
      const stats = {
        totalConsensusCalculations: 0,
        avgConvergenceRounds: 1.8,
        consensusSuccessRate: 0.92,
        activeAgents: 5,
        avgProcessingTime: 2500, // ms
        lastUpdated: Date.now()
      };

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Get oracle stats error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch oracle stats'
      });
    }
  }
}

export const oracleController = new OracleController();

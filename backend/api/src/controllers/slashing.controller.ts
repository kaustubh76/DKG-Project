/**
 * Slashing Controller
 * API endpoints for slash proposal management and voting
 */

import { Request, Response, NextFunction } from 'express';
import { slashingService } from '../services/slashing.service';
import { sybilDetectionService } from '../services/sybil-detection.service';
import { logger } from '../utils/logger';

export class SlashingController {
  /**
   * Analyze address and auto-propose slash if high risk
   * POST /api/v1/slashing/auto-propose
   * Body: { address: string }
   */
  async autoPropose(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      const proposal = await slashingService.autoProposeSybilSlash(address);

      if (!proposal) {
        return res.json({
          success: true,
          message: 'Address analyzed but does not meet criteria for slash proposal',
          data: null,
        });
      }

      res.json({
        success: true,
        message: 'Slash proposal created',
        data: proposal,
      });
    } catch (error) {
      logger.error('Error in autoPropose:', error);
      next(error);
    }
  }

  /**
   * Create manual slash proposal
   * POST /api/v1/slashing/propose
   * Body: { targetAddress, proposer, reason, amount }
   */
  async createProposal(req: Request, res: Response, next: NextFunction) {
    try {
      const { targetAddress, proposer, reason, amount } = req.body;

      // Validate inputs
      if (!targetAddress || !targetAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid target address',
        });
      }

      if (!proposer || !proposer.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid proposer address',
        });
      }

      if (!reason || reason.length < 20) {
        return res.status(400).json({
          success: false,
          error: 'Reason must be at least 20 characters',
        });
      }

      if (!amount || BigInt(amount) <= 0n) {
        return res.status(400).json({
          success: false,
          error: 'Invalid slash amount',
        });
      }

      // Get risk score
      const analysis = await sybilDetectionService.analyzeSybilRisk(targetAddress);

      const proposal = await slashingService.createProposal({
        targetAddress,
        proposer,
        reason,
        riskScore: analysis.riskScore.riskScore,
        amount,
        evidence: {
          sybilAnalysis: analysis,
        },
      });

      res.json({
        success: true,
        data: proposal,
      });
    } catch (error) {
      logger.error('Error in createProposal:', error);
      next(error);
    }
  }

  /**
   * Vote on a proposal
   * POST /api/v1/slashing/vote
   * Body: { proposalId, voter, vote: 'for' | 'against' }
   */
  async vote(req: Request, res: Response, next: NextFunction) {
    try {
      const { proposalId, voter, vote } = req.body;

      if (!proposalId) {
        return res.status(400).json({
          success: false,
          error: 'Proposal ID required',
        });
      }

      if (!voter || !voter.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid voter address',
        });
      }

      if (vote !== 'for' && vote !== 'against') {
        return res.status(400).json({
          success: false,
          error: 'Vote must be "for" or "against"',
        });
      }

      await slashingService.vote(proposalId, voter, vote);

      const proposal = slashingService.getProposal(proposalId);

      res.json({
        success: true,
        message: 'Vote recorded',
        data: proposal,
      });
    } catch (error) {
      logger.error('Error in vote:', error);
      next(error);
    }
  }

  /**
   * Get proposal by ID
   * GET /api/v1/slashing/proposal/:id
   */
  async getProposal(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const proposal = slashingService.getProposal(id);

      if (!proposal) {
        return res.status(404).json({
          success: false,
          error: 'Proposal not found',
        });
      }

      const votes = slashingService.getVotes(id);

      res.json({
        success: true,
        data: {
          proposal,
          votes,
          voteCount: votes.length,
          totalWeight: votes.reduce((sum, v) => sum + v.weight, 0),
        },
      });
    } catch (error) {
      logger.error('Error in getProposal:', error);
      next(error);
    }
  }

  /**
   * Get all proposals
   * GET /api/v1/slashing/proposals
   * Query: ?status=pending
   */
  async getAllProposals(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.query;

      let proposals;
      if (status && typeof status === 'string') {
        proposals = slashingService.getProposalsByStatus(status as any);
      } else {
        proposals = slashingService.getAllProposals();
      }

      res.json({
        success: true,
        data: {
          count: proposals.length,
          proposals,
        },
      });
    } catch (error) {
      logger.error('Error in getAllProposals:', error);
      next(error);
    }
  }

  /**
   * Get slash history for address
   * GET /api/v1/slashing/history/:address
   */
  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      const history = slashingService.getSlashHistory(address);

      res.json({
        success: true,
        data: {
          address,
          count: history.length,
          history,
        },
      });
    } catch (error) {
      logger.error('Error in getHistory:', error);
      next(error);
    }
  }

  /**
   * Execute proposal (admin/automated)
   * POST /api/v1/slashing/execute/:id
   */
  async executeProposal(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      await slashingService.executeProposal(id);

      const proposal = slashingService.getProposal(id);

      res.json({
        success: true,
        message: 'Proposal executed',
        data: proposal,
      });
    } catch (error) {
      logger.error('Error in executeProposal:', error);
      next(error);
    }
  }

  /**
   * Cancel proposal (admin only)
   * POST /api/v1/slashing/cancel/:id
   * Body: { reason: string }
   */
  async cancelProposal(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      if (!reason || reason.length < 10) {
        return res.status(400).json({
          success: false,
          error: 'Cancellation reason must be at least 10 characters',
        });
      }

      await slashingService.cancelProposal(id, reason);

      const proposal = slashingService.getProposal(id);

      res.json({
        success: true,
        message: 'Proposal cancelled',
        data: proposal,
      });
    } catch (error) {
      logger.error('Error in cancelProposal:', error);
      next(error);
    }
  }

  /**
   * Get slashing statistics
   * GET /api/v1/slashing/stats
   */
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = slashingService.getStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Error in getStats:', error);
      next(error);
    }
  }

  /**
   * Get slashing configuration
   * GET /api/v1/slashing/config
   */
  async getConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const config = slashingService.getConfig();

      res.json({
        success: true,
        data: config,
      });
    } catch (error) {
      logger.error('Error in getConfig:', error);
      next(error);
    }
  }

  /**
   * Update slashing configuration (admin only)
   * PUT /api/v1/slashing/config
   * Body: Partial<SlashConfig>
   */
  async updateConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const updates = req.body;

      slashingService.updateConfig(updates);

      const config = slashingService.getConfig();

      res.json({
        success: true,
        message: 'Configuration updated',
        data: config,
      });
    } catch (error) {
      logger.error('Error in updateConfig:', error);
      next(error);
    }
  }
}

// Export singleton instance
export const slashingController = new SlashingController();

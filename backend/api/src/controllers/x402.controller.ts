/**
 * x402 Payment Controller
 * API endpoints for payment protocol
 */

import { Request, Response, NextFunction } from 'express';
import { x402Service } from '../services/x402.service';
import { logger } from '../utils/logger';

export class X402Controller {
  /**
   * Get available paid resources
   * GET /api/v1/x402/resources
   */
  async getResources(req: Request, res: Response, next: NextFunction) {
    try {
      const resources = x402Service.getAvailableResources();

      res.json({
        success: true,
        data: {
          count: resources.length,
          resources,
        },
      });
    } catch (error) {
      logger.error('Error in getResources:', error);
      next(error);
    }
  }

  /**
   * Create payment challenge
   * POST /api/v1/x402/challenge
   * Body: { resource: string, requester: string }
   */
  async createChallenge(req: Request, res: Response, next: NextFunction) {
    try {
      const { resource, requester } = req.body;

      if (!resource) {
        return res.status(400).json({
          success: false,
          error: 'Resource name required',
        });
      }

      if (!requester || !requester.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Valid Ethereum address required as requester',
        });
      }

      const result = await x402Service.createSignedPaymentRequest(resource, requester);

      // Return 402 Payment Required with payment details
      res.status(402).json({
        success: false,
        error: 'Payment Required',
        payment: {
          challenge: result.challenge,
          signature: result.signature,
          instructions: {
            message: result.message,
            steps: [
              `Send exactly ${result.challenge.price} wei to ${result.challenge.paymentAddress}`,
              'Wait for transaction confirmation',
              'Submit transaction hash with challenge ID to /api/v1/x402/verify',
              'Access granted upon verification',
            ],
          },
        },
      });
    } catch (error) {
      logger.error('Error in createChallenge:', error);
      next(error);
    }
  }

  /**
   * Verify payment
   * POST /api/v1/x402/verify
   * Body: { challengeId, transactionHash, from }
   */
  async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId, transactionHash, from } = req.body;

      if (!challengeId) {
        return res.status(400).json({
          success: false,
          error: 'Challenge ID required',
        });
      }

      if (!transactionHash || !transactionHash.match(/^0x[a-fA-F0-9]{64}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Valid transaction hash required',
        });
      }

      if (!from || !from.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Valid sender address required',
        });
      }

      const verified = await x402Service.verifyPayment({
        challengeId,
        transactionHash,
        from,
        amount: '0', // Will be fetched from blockchain
        timestamp: Date.now(),
      });

      if (!verified) {
        return res.status(400).json({
          success: false,
          error: 'Payment verification failed',
        });
      }

      const record = x402Service.getPaymentRecord(challengeId);

      res.json({
        success: true,
        message: 'Payment verified successfully',
        data: {
          challengeId,
          resource: record?.resource,
          accessGranted: true,
          record,
        },
      });
    } catch (error) {
      logger.error('Error in verifyPayment:', error);
      next(error);
    }
  }

  /**
   * Check payment status
   * GET /api/v1/x402/status/:challengeId
   */
  async checkStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;

      const challenge = x402Service.getChallenge(challengeId);
      const record = x402Service.getPaymentRecord(challengeId);

      if (!challenge && !record) {
        return res.status(404).json({
          success: false,
          error: 'Challenge not found',
        });
      }

      res.json({
        success: true,
        data: {
          challengeId,
          paid: !!record,
          challenge: challenge || null,
          record: record || null,
        },
      });
    } catch (error) {
      logger.error('Error in checkStatus:', error);
      next(error);
    }
  }

  /**
   * Get payment history
   * GET /api/v1/x402/history
   * Query: ?payer=0x...
   */
  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const { payer } = req.query;

      if (payer && typeof payer === 'string' && !payer.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid payer address',
        });
      }

      const history = x402Service.getPaymentHistory(payer as string | undefined);

      res.json({
        success: true,
        data: {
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
   * Get revenue statistics
   * GET /api/v1/x402/revenue
   */
  async getRevenue(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = x402Service.getRevenueStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Error in getRevenue:', error);
      next(error);
    }
  }

  /**
   * Get pricing for a resource
   * GET /api/v1/x402/price/:resource
   */
  async getPrice(req: Request, res: Response, next: NextFunction) {
    try {
      const { resource } = req.params;

      const price = x402Service.getPrice(resource);

      if (!price) {
        return res.status(404).json({
          success: false,
          error: 'Resource not found',
        });
      }

      res.json({
        success: true,
        data: {
          resource,
          priceWei: price,
          priceEth: require('ethers').ethers.formatEther(price),
        },
      });
    } catch (error) {
      logger.error('Error in getPrice:', error);
      next(error);
    }
  }
}

// Export singleton instance
export const x402Controller = new X402Controller();

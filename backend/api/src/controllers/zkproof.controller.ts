/**
 * ZK Proof Controller
 * API endpoints for zero-knowledge proof generation and verification
 */

import { Request, Response, NextFunction } from 'express';
import { zkProofService } from '../services/zkproof.service';
import { logger } from '../utils/logger';

export class ZKProofController {
  /**
   * Generate threshold proof
   * POST /api/v1/zkproof/threshold
   * Body: { address, threshold, secretKey? }
   */
  async generateThresholdProof(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, threshold, secretKey } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      if (typeof threshold !== 'number' || threshold < 0) {
        return res.status(400).json({
          success: false,
          error: 'Valid threshold required',
        });
      }

      const proof = await zkProofService.generateThresholdProof(address, threshold, secretKey);
      const metadata = zkProofService.getProofMetadata(proof.proof);

      res.json({
        success: true,
        message: 'Threshold proof generated successfully',
        data: {
          ...proof,
          metadata,
          usage: 'Share this proof to prove your score is above the threshold without revealing the actual score',
        },
      });
    } catch (error) {
      logger.error('Error in generateThresholdProof:', error);
      next(error);
    }
  }

  /**
   * Generate range proof
   * POST /api/v1/zkproof/range
   * Body: { address, minThreshold, maxThreshold, secretKey? }
   */
  async generateRangeProof(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, minThreshold, maxThreshold, secretKey } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      if (typeof minThreshold !== 'number' || typeof maxThreshold !== 'number') {
        return res.status(400).json({
          success: false,
          error: 'Valid min and max thresholds required',
        });
      }

      if (minThreshold >= maxThreshold) {
        return res.status(400).json({
          success: false,
          error: 'minThreshold must be less than maxThreshold',
        });
      }

      const proof = await zkProofService.generateRangeProof(address, minThreshold, maxThreshold, secretKey);
      const metadata = zkProofService.getProofMetadata(proof.proof);

      res.json({
        success: true,
        message: 'Range proof generated successfully',
        data: {
          ...proof,
          metadata,
        },
      });
    } catch (error) {
      logger.error('Error in generateRangeProof:', error);
      next(error);
    }
  }

  /**
   * Generate tier proof
   * POST /api/v1/zkproof/tier
   * Body: { address, tier, secretKey? }
   */
  async generateTierProof(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, tier, secretKey } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      if (typeof tier !== 'number' || tier < 0 || tier > 4) {
        return res.status(400).json({
          success: false,
          error: 'Valid tier (0-4) required',
        });
      }

      const proof = await zkProofService.generateTierProof(address, tier, secretKey);
      const metadata = zkProofService.getProofMetadata(proof.proof);

      res.json({
        success: true,
        message: 'Tier proof generated successfully',
        data: {
          ...proof,
          metadata,
          usage: 'Share this proof to prove your tier membership without revealing your stake amount',
        },
      });
    } catch (error) {
      logger.error('Error in generateTierProof:', error);
      next(error);
    }
  }

  /**
   * Generate stake proof
   * POST /api/v1/zkproof/stake
   * Body: { address, minStake, secretKey? }
   */
  async generateStakeProof(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, minStake, secretKey } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      if (!minStake) {
        return res.status(400).json({
          success: false,
          error: 'minStake required',
        });
      }

      const proof = await zkProofService.generateStakeProof(address, minStake, secretKey);
      const metadata = zkProofService.getProofMetadata(proof.proof);

      res.json({
        success: true,
        message: 'Stake proof generated successfully',
        data: {
          ...proof,
          metadata,
        },
      });
    } catch (error) {
      logger.error('Error in generateStakeProof:', error);
      next(error);
    }
  }

  /**
   * Generate stake range proof
   * POST /api/v1/zkproof/stake-range
   * Body: { address, minStake, maxStake, secretKey? }
   */
  async generateStakeRangeProof(req: Request, res: Response, next: NextFunction) {
    try {
      const { address, minStake, maxStake, secretKey } = req.body;

      if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Ethereum address',
        });
      }

      if (!minStake || !maxStake) {
        return res.status(400).json({
          success: false,
          error: 'minStake and maxStake required',
        });
      }

      if (BigInt(minStake) >= BigInt(maxStake)) {
        return res.status(400).json({
          success: false,
          error: 'minStake must be less than maxStake',
        });
      }

      const proof = await zkProofService.generateStakeRangeProof(address, minStake, maxStake, secretKey);
      const metadata = zkProofService.getProofMetadata(proof.proof);

      res.json({
        success: true,
        message: 'Stake range proof generated successfully',
        data: {
          ...proof,
          metadata,
        },
      });
    } catch (error) {
      logger.error('Error in generateStakeRangeProof:', error);
      next(error);
    }
  }

  /**
   * Verify a ZK proof
   * POST /api/v1/zkproof/verify
   * Body: { proof, expectedClaim }
   */
  async verifyProof(req: Request, res: Response, next: NextFunction) {
    try {
      const { proof, expectedClaim } = req.body;

      if (!proof || !proof.proof || !proof.publicSignals || !proof.verificationKey) {
        return res.status(400).json({
          success: false,
          error: 'Valid proof object required',
        });
      }

      const isValid = await zkProofService.verifyProof(proof, expectedClaim);

      res.json({
        success: true,
        data: {
          valid: isValid,
          proof: {
            publicSignals: proof.publicSignals,
            timestamp: proof.publicSignals[proof.publicSignals.length - 1],
          },
        },
      });
    } catch (error) {
      logger.error('Error in verifyProof:', error);
      next(error);
    }
  }
}

// Export singleton instance
export const zkProofController = new ZKProofController();

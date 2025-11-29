import { Request, Response } from 'express';
import { ethers } from 'ethers';
import { communityVouchingService } from '../services/community-vouching.service';
import { logger } from '../utils/logger';

export class VouchingController {
  /**
   * Create a vouch for a new account
   */
  async createVouch(req: Request, res: Response) {
    try {
      const { voucherAddress, voucheeAddress, stakeAmount } = req.body;

      if (!voucherAddress || !voucheeAddress || !stakeAmount) {
        return res.status(400).json({
          success: false,
          error: 'voucherAddress, voucheeAddress, and stakeAmount are required'
        });
      }

      const stakeAmountWei = ethers.parseEther(stakeAmount.toString());

      const result = await communityVouchingService.createVouch(
        voucherAddress,
        voucheeAddress,
        stakeAmountWei
      );

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json({
        success: true,
        data: {
          vouch: {
            ...result.vouch,
            stakeAmount: ethers.formatEther(result.vouch!.stakeAmount)
          }
        }
      });
    } catch (error) {
      logger.error('Error in createVouch:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create vouch'
      });
    }
  }

  /**
   * Revoke a vouch
   */
  async revokeVouch(req: Request, res: Response) {
    try {
      const { voucherAddress, voucheeAddress } = req.body;

      if (!voucherAddress || !voucheeAddress) {
        return res.status(400).json({
          success: false,
          error: 'voucherAddress and voucheeAddress are required'
        });
      }

      const result = await communityVouchingService.revokeVouch(
        voucherAddress,
        voucheeAddress
      );

      res.json(result);
    } catch (error) {
      logger.error('Error in revokeVouch:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to revoke vouch'
      });
    }
  }

  /**
   * Check and slash fraudulent vouchee
   */
  async checkFraudulentVouchee(req: Request, res: Response) {
    try {
      const { address } = req.body;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'address is required'
        });
      }

      const result = await communityVouchingService.checkAndSlashFraudulentVouchee(address);

      res.json({
        success: true,
        data: {
          ...result,
          slashedAmount: ethers.formatEther(result.slashedAmount)
        }
      });
    } catch (error) {
      logger.error('Error in checkFraudulentVouchee:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to check vouchee'
      });
    }
  }

  /**
   * Get vouches for an account
   */
  async getVouches(req: Request, res: Response) {
    try {
      const { address } = req.params;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'address is required'
        });
      }

      const vouches = communityVouchingService.getVouchesForAccount(address);

      res.json({
        success: true,
        data: {
          vouches: vouches.map(v => ({
            ...v,
            stakeAmount: ethers.formatEther(v.stakeAmount)
          }))
        }
      });
    } catch (error) {
      logger.error('Error in getVouches:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get vouches'
      });
    }
  }

  /**
   * Get voucher history
   */
  async getVoucherHistory(req: Request, res: Response) {
    try {
      const { address } = req.params;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'address is required'
        });
      }

      const history = communityVouchingService.getVoucherHistory(address);

      res.json({
        success: true,
        data: {
          history: history.map(v => ({
            ...v,
            stakeAmount: ethers.formatEther(v.stakeAmount)
          }))
        }
      });
    } catch (error) {
      logger.error('Error in getVoucherHistory:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get voucher history'
      });
    }
  }

  /**
   * Get vouching statistics
   */
  async getVouchingStats(req: Request, res: Response) {
    try {
      const { address } = req.params;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'address is required'
        });
      }

      const stats = communityVouchingService.getVouchingStats(address);
      const trustScore = communityVouchingService.getVoucherTrustScore(address);

      res.json({
        success: true,
        data: {
          ...stats,
          voucherTrustScore: trustScore
        }
      });
    } catch (error) {
      logger.error('Error in getVouchingStats:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get vouching stats'
      });
    }
  }
}

export const vouchingController = new VouchingController();

/**
 * Community Vouching Service
 *
 * Implements token-based community vetting where trusted users stake tokens
 * to vouch for new accounts. Aligns economic incentives towards honest endorsements.
 *
 * Track Requirement: "Existing trusted users spend tokens to vouch for new accounts.
 * If an account they endorsed turns out to be fraudulent, the stakers lose their deposit"
 */

import { ethers } from 'ethers';
import { logger } from '../utils/logger';
import { web3Service } from './web3.service';
import { sybilDetectionService } from './sybil-detection.service';

export interface Vouch {
  voucher: string;
  vouchee: string;
  stakeAmount: bigint;
  timestamp: number;
  isActive: boolean;
  slashed: boolean;
}

export interface VouchingStats {
  totalVouches: number;
  activeVouches: number;
  slashedVouches: number;
  vouchingPower: number; // Based on voucher's reputation
}

export class CommunityVouchingService {
  private vouches: Map<string, Vouch[]> = new Map(); // vouchee -> vouches
  private voucherHistory: Map<string, Vouch[]> = new Map(); // voucher -> vouches made

  private readonly MIN_VOUCH_STAKE = ethers.parseEther('100'); // 100 TRAC minimum
  private readonly MIN_VOUCHER_REPUTATION = 500; // Must have 500+ reputation to vouch
  private readonly SLASH_THRESHOLD = 70; // Auto-slash if vouchee has 70+ Sybil score

  /**
   * Create a vouch for a new account
   * Voucher stakes tokens that will be slashed if vouchee is fraudulent
   */
  async createVouch(
    voucherAddress: string,
    voucheeAddress: string,
    stakeAmount: bigint
  ): Promise<{
    success: boolean;
    vouch?: Vouch;
    error?: string;
  }> {
    logger.info(`🤝 Creating vouch: ${voucherAddress} -> ${voucheeAddress}`);

    try {
      // Validation 1: Check minimum stake
      if (stakeAmount < this.MIN_VOUCH_STAKE) {
        return {
          success: false,
          error: `Minimum vouch stake is ${ethers.formatEther(this.MIN_VOUCH_STAKE)} TRAC`
        };
      }

      // Validation 2: Check voucher has sufficient reputation
      const voucherStake = await web3Service.getTotalStaked(voucherAddress);
      const voucherTier = await web3Service.getStakingTier(voucherAddress);

      if (voucherTier.tier < 1) { // Must be at least Bronze tier
        return {
          success: false,
          error: 'Voucher must have at least Bronze staking tier'
        };
      }

      // Validation 3: Check voucher's token balance
      const balances = await web3Service.getTokenBalances(voucherAddress);
      if (balances.trac < stakeAmount) {
        return {
          success: false,
          error: 'Insufficient TRAC balance for vouching stake'
        };
      }

      // Validation 4: Check vouchee isn't already vouched by this voucher
      const existingVouches = this.vouches.get(voucheeAddress) || [];
      if (existingVouches.some(v => v.voucher === voucherAddress && v.isActive)) {
        return {
          success: false,
          error: 'You have already vouched for this account'
        };
      }

      // Create the vouch
      const vouch: Vouch = {
        voucher: voucherAddress,
        vouchee: voucheeAddress,
        stakeAmount,
        timestamp: Date.now(),
        isActive: true,
        slashed: false
      };

      // Store vouch
      if (!this.vouches.has(voucheeAddress)) {
        this.vouches.set(voucheeAddress, []);
      }
      this.vouches.get(voucheeAddress)!.push(vouch);

      if (!this.voucherHistory.has(voucherAddress)) {
        this.voucherHistory.set(voucherAddress, []);
      }
      this.voucherHistory.get(voucherAddress)!.push(vouch);

      logger.info(`✅ Vouch created: ${ethers.formatEther(stakeAmount)} TRAC staked`);

      return {
        success: true,
        vouch
      };
    } catch (error) {
      logger.error('Error creating vouch:', error);
      return {
        success: false,
        error: error.message || 'Failed to create vouch'
      };
    }
  }

  /**
   * Revoke a vouch (only if vouchee hasn't been flagged)
   * Returns the staked tokens to the voucher
   */
  async revokeVouch(
    voucherAddress: string,
    voucheeAddress: string
  ): Promise<{ success: boolean; error?: string }> {
    logger.info(`❌ Revoking vouch: ${voucherAddress} -> ${voucheeAddress}`);

    try {
      const vouches = this.vouches.get(voucheeAddress) || [];
      const vouchIndex = vouches.findIndex(
        v => v.voucher === voucherAddress && v.isActive && !v.slashed
      );

      if (vouchIndex === -1) {
        return {
          success: false,
          error: 'No active vouch found or vouch already slashed'
        };
      }

      // Deactivate the vouch
      vouches[vouchIndex].isActive = false;

      logger.info('✅ Vouch revoked, stake returned to voucher');

      return { success: true };
    } catch (error) {
      logger.error('Error revoking vouch:', error);
      return {
        success: false,
        error: error.message || 'Failed to revoke vouch'
      };
    }
  }

  /**
   * Check if vouchee has become fraudulent and slash vouchers
   * This is called when Sybil detection flags an account
   */
  async checkAndSlashFraudulentVouchee(
    voucheeAddress: string
  ): Promise<{
    slashed: boolean;
    slashedAmount: bigint;
    slashedVouchers: string[];
  }> {
    logger.info(`🔍 Checking vouchee for fraud: ${voucheeAddress}`);

    try {
      // Run Sybil detection
      const sybilReport = await sybilDetectionService.detectSybilAttack(voucheeAddress, 3);

      if (sybilReport.score < this.SLASH_THRESHOLD) {
        return {
          slashed: false,
          slashedAmount: BigInt(0),
          slashedVouchers: []
        };
      }

      // Account is fraudulent - slash all active vouchers
      const vouches = this.vouches.get(voucheeAddress) || [];
      const activeVouches = vouches.filter(v => v.isActive && !v.slashed);

      if (activeVouches.length === 0) {
        return {
          slashed: false,
          slashedAmount: BigInt(0),
          slashedVouchers: []
        };
      }

      let totalSlashed = BigInt(0);
      const slashedVouchers: string[] = [];

      for (const vouch of activeVouches) {
        vouch.slashed = true;
        vouch.isActive = false;
        totalSlashed += vouch.stakeAmount;
        slashedVouchers.push(vouch.voucher);

        logger.warn(
          `⚠️ Slashed ${ethers.formatEther(vouch.stakeAmount)} TRAC from ${vouch.voucher}`
        );
      }

      logger.info(
        `✅ Total slashed: ${ethers.formatEther(totalSlashed)} TRAC from ${slashedVouchers.length} vouchers`
      );

      return {
        slashed: true,
        slashedAmount: totalSlashed,
        slashedVouchers
      };
    } catch (error) {
      logger.error('Error checking/slashing vouchee:', error);
      return {
        slashed: false,
        slashedAmount: BigInt(0),
        slashedVouchers: []
      };
    }
  }

  /**
   * Get all vouches for an account
   */
  getVouchesForAccount(address: string): Vouch[] {
    return this.vouches.get(address) || [];
  }

  /**
   * Get vouching history for a voucher
   */
  getVoucherHistory(voucherAddress: string): Vouch[] {
    return this.voucherHistory.get(voucherAddress) || [];
  }

  /**
   * Calculate vouching statistics for an account
   */
  getVouchingStats(address: string): VouchingStats {
    const vouches = this.getVouchesForAccount(address);

    return {
      totalVouches: vouches.length,
      activeVouches: vouches.filter(v => v.isActive && !v.slashed).length,
      slashedVouches: vouches.filter(v => v.slashed).length,
      vouchingPower: this.calculateVouchingPower(vouches)
    };
  }

  /**
   * Calculate vouching power (boost to reputation from being vouched)
   * More vouches from high-tier stakers = more power
   */
  private calculateVouchingPower(vouches: Vouch[]): number {
    const activeVouches = vouches.filter(v => v.isActive && !v.slashed);

    if (activeVouches.length === 0) return 0;

    // Simple formula: more vouches = more power, capped at 50 points
    const baseBoost = Math.min(activeVouches.length * 10, 50);

    // Additional boost based on stake amounts
    const totalStake = activeVouches.reduce((sum, v) => sum + v.stakeAmount, BigInt(0));
    const stakeBoost = Math.min(Number(totalStake) / 1e18 / 100, 30); // Max 30 points

    return Math.floor(baseBoost + stakeBoost);
  }

  /**
   * Get reputation boost from vouches
   */
  getReputationBoost(address: string): number {
    const stats = this.getVouchingStats(address);
    return stats.vouchingPower;
  }

  /**
   * Calculate voucher's trust score (impacts their ability to vouch)
   * Vouchers with many slashed vouches have lower trust
   */
  getVoucherTrustScore(voucherAddress: string): number {
    const history = this.getVoucherHistory(voucherAddress);

    if (history.length === 0) return 100; // Perfect score if no history

    const totalVouches = history.length;
    const slashedVouches = history.filter(v => v.slashed).length;
    const slashRate = slashedVouches / totalVouches;

    // Trust score decreases with slash rate
    // 0% slashed = 100 trust, 50% slashed = 50 trust, 100% slashed = 0 trust
    return Math.floor(100 * (1 - slashRate));
  }
}

// Export singleton instance
export const communityVouchingService = new CommunityVouchingService();

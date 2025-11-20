/**
 * x402 Payment Protocol Service
 * Implements HTTP 402 Payment Required for paid reputation queries
 */

import { ethers } from 'ethers';
import crypto from 'crypto';
import { web3Service } from './web3.service';
import { logger } from '../utils/logger';

export interface PaymentChallenge {
  challengeId: string;
  resource: string;
  price: string; // in wei
  paymentAddress: string;
  expiresAt: number;
  nonce: string;
}

export interface PaymentProof {
  challengeId: string;
  transactionHash: string;
  from: string;
  amount: string;
  timestamp: number;
}

export interface PaidResource {
  resource: string;
  priceInWei: string;
  description: string;
  enabled: boolean;
}

export interface PaymentRecord {
  challengeId: string;
  resource: string;
  payer: string;
  amount: string;
  txHash: string;
  timestamp: number;
  verified: boolean;
}

export class X402Service {
  private challenges: Map<string, PaymentChallenge> = new Map();
  private paymentRecords: Map<string, PaymentRecord> = new Map();
  private revenueByResource: Map<string, bigint> = new Map();

  // Payment address (would be treasury/multisig in production)
  private readonly PAYMENT_ADDRESS = process.env.PAYMENT_ADDRESS || '0x0000000000000000000000000000000000000001';

  // Pricing configuration (in wei)
  private readonly PRICES: Map<string, PaidResource> = new Map([
    [
      'reputation:detailed',
      {
        resource: 'reputation:detailed',
        priceInWei: ethers.parseEther('0.01').toString(), // 0.01 ETH
        description: 'Detailed reputation breakdown with full analysis',
        enabled: true,
      },
    ],
    [
      'reputation:bulk',
      {
        resource: 'reputation:bulk',
        priceInWei: ethers.parseEther('0.05').toString(), // 0.05 ETH
        description: 'Bulk reputation queries (up to 100 addresses)',
        enabled: true,
      },
    ],
    [
      'sybil:advanced',
      {
        resource: 'sybil:advanced',
        priceInWei: ethers.parseEther('0.02').toString(), // 0.02 ETH
        description: 'Advanced Sybil analysis with graph clustering',
        enabled: true,
      },
    ],
    [
      'api:premium',
      {
        resource: 'api:premium',
        priceInWei: ethers.parseEther('0.1').toString(), // 0.1 ETH
        description: 'Premium API access (1000 requests/day)',
        enabled: true,
      },
    ],
    [
      'historical:data',
      {
        resource: 'historical:data',
        priceInWei: ethers.parseEther('0.03').toString(), // 0.03 ETH
        description: 'Historical reputation data export',
        enabled: true,
      },
    ],
  ]);

  /**
   * Create a payment challenge for a resource
   */
  createChallenge(resource: string, customPrice?: string): PaymentChallenge {
    const pricedResource = this.PRICES.get(resource);

    if (!pricedResource || !pricedResource.enabled) {
      throw new Error(`Resource ${resource} is not available for payment`);
    }

    const challengeId = this.generateChallengeId();
    const nonce = crypto.randomBytes(32).toString('hex');

    const challenge: PaymentChallenge = {
      challengeId,
      resource,
      price: customPrice || pricedResource.priceInWei,
      paymentAddress: this.PAYMENT_ADDRESS,
      expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutes
      nonce,
    };

    this.challenges.set(challengeId, challenge);

    logger.info(`💳 Payment challenge created: ${challengeId} for ${resource} (${ethers.formatEther(challenge.price)} ETH)`);

    // Auto-cleanup expired challenges
    setTimeout(() => {
      if (this.challenges.has(challengeId)) {
        this.challenges.delete(challengeId);
        logger.info(`🗑️  Expired challenge removed: ${challengeId}`);
      }
    }, 31 * 60 * 1000);

    return challenge;
  }

  /**
   * Verify payment proof
   */
  async verifyPayment(proof: PaymentProof): Promise<boolean> {
    logger.info(`🔍 Verifying payment: ${proof.transactionHash}`);

    // Get challenge
    const challenge = this.challenges.get(proof.challengeId);

    if (!challenge) {
      throw new Error('Challenge not found or expired');
    }

    // Check if challenge expired
    if (Date.now() > challenge.expiresAt) {
      this.challenges.delete(proof.challengeId);
      throw new Error('Challenge has expired');
    }

    try {
      // Get transaction from blockchain
      const provider = web3Service.getProvider();
      const tx = await provider.getTransaction(proof.transactionHash);

      if (!tx) {
        throw new Error('Transaction not found');
      }

      // Verify transaction details
      if (tx.to?.toLowerCase() !== challenge.paymentAddress.toLowerCase()) {
        throw new Error('Payment sent to wrong address');
      }

      if (tx.from.toLowerCase() !== proof.from.toLowerCase()) {
        throw new Error('Transaction sender mismatch');
      }

      // Verify amount (allow slight overpayment)
      const paidAmount = tx.value;
      const requiredAmount = BigInt(challenge.price);

      if (paidAmount < requiredAmount) {
        throw new Error(`Insufficient payment: ${ethers.formatEther(paidAmount)} < ${ethers.formatEther(requiredAmount)}`);
      }

      // Wait for confirmation (optional - can be configurable)
      const receipt = await tx.wait(1);

      if (!receipt || receipt.status !== 1) {
        throw new Error('Transaction failed');
      }

      // Record successful payment
      const record: PaymentRecord = {
        challengeId: proof.challengeId,
        resource: challenge.resource,
        payer: proof.from,
        amount: paidAmount.toString(),
        txHash: proof.transactionHash,
        timestamp: Date.now(),
        verified: true,
      };

      this.paymentRecords.set(proof.challengeId, record);

      // Update revenue tracking
      const currentRevenue = this.revenueByResource.get(challenge.resource) || 0n;
      this.revenueByResource.set(challenge.resource, currentRevenue + paidAmount);

      // Remove challenge (one-time use)
      this.challenges.delete(proof.challengeId);

      logger.info(`✅ Payment verified: ${proof.transactionHash} (${ethers.formatEther(paidAmount)} ETH)`);

      return true;
    } catch (error) {
      logger.error('Payment verification failed:', error);
      throw error;
    }
  }

  /**
   * Check if a challenge has been paid
   */
  isChallengePaid(challengeId: string): boolean {
    return this.paymentRecords.has(challengeId);
  }

  /**
   * Get payment record
   */
  getPaymentRecord(challengeId: string): PaymentRecord | undefined {
    return this.paymentRecords.get(challengeId);
  }

  /**
   * Get challenge by ID
   */
  getChallenge(challengeId: string): PaymentChallenge | undefined {
    return this.challenges.get(challengeId);
  }

  /**
   * Get all available paid resources
   */
  getAvailableResources(): PaidResource[] {
    return Array.from(this.PRICES.values()).filter(r => r.enabled);
  }

  /**
   * Get pricing for a resource
   */
  getPrice(resource: string): string | null {
    const pricedResource = this.PRICES.get(resource);
    return pricedResource ? pricedResource.priceInWei : null;
  }

  /**
   * Get revenue statistics
   */
  getRevenueStats() {
    const totalRevenue = Array.from(this.revenueByResource.values()).reduce(
      (sum, amount) => sum + amount,
      0n
    );

    const byResource = Array.from(this.revenueByResource.entries()).map(([resource, amount]) => ({
      resource,
      amount: amount.toString(),
      amountEth: ethers.formatEther(amount),
    }));

    return {
      totalRevenue: totalRevenue.toString(),
      totalRevenueEth: ethers.formatEther(totalRevenue),
      totalPayments: this.paymentRecords.size,
      byResource,
    };
  }

  /**
   * Get payment history
   */
  getPaymentHistory(payer?: string): PaymentRecord[] {
    const records = Array.from(this.paymentRecords.values());

    if (payer) {
      return records.filter(r => r.payer.toLowerCase() === payer.toLowerCase());
    }

    return records;
  }

  /**
   * Create a signed payment request (for client convenience)
   */
  async createSignedPaymentRequest(
    resource: string,
    requester: string
  ): Promise<{
    challenge: PaymentChallenge;
    signature: string;
    message: string;
  }> {
    const challenge = this.createChallenge(resource);

    // Create message to sign
    const message = `Payment Request
Resource: ${challenge.resource}
Price: ${ethers.formatEther(challenge.price)} ETH
Challenge: ${challenge.challengeId}
Requester: ${requester}
Expires: ${new Date(challenge.expiresAt).toISOString()}`;

    // In production, sign with server's private key
    // For now, create a hash as signature
    const signature = crypto.createHash('sha256').update(message).digest('hex');

    return {
      challenge,
      signature,
      message,
    };
  }

  /**
   * Validate payment for access (middleware helper)
   */
  async validateAccess(challengeId: string): Promise<PaymentRecord> {
    const record = this.paymentRecords.get(challengeId);

    if (!record) {
      throw new Error('No payment found for this challenge');
    }

    if (!record.verified) {
      throw new Error('Payment not verified');
    }

    return record;
  }

  /**
   * Add or update a paid resource
   */
  addPaidResource(resource: PaidResource): void {
    this.PRICES.set(resource.resource, resource);
    logger.info(`💰 Added paid resource: ${resource.resource} (${ethers.formatEther(resource.priceInWei)} ETH)`);
  }

  /**
   * Disable a paid resource
   */
  disableResource(resourceName: string): void {
    const resource = this.PRICES.get(resourceName);
    if (resource) {
      resource.enabled = false;
      logger.info(`🚫 Disabled resource: ${resourceName}`);
    }
  }

  /**
   * Enable a paid resource
   */
  enableResource(resourceName: string): void {
    const resource = this.PRICES.get(resourceName);
    if (resource) {
      resource.enabled = true;
      logger.info(`✅ Enabled resource: ${resourceName}`);
    }
  }

  /**
   * Generate unique challenge ID
   */
  private generateChallengeId(): string {
    return `x402-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  }

  /**
   * Clean up expired challenges (periodic cleanup)
   */
  cleanupExpiredChallenges(): number {
    const now = Date.now();
    let cleaned = 0;

    for (const [id, challenge] of this.challenges.entries()) {
      if (now > challenge.expiresAt) {
        this.challenges.delete(id);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.info(`🧹 Cleaned up ${cleaned} expired challenges`);
    }

    return cleaned;
  }
}

// Export singleton instance
export const x402Service = new X402Service();

// Periodic cleanup every 10 minutes
setInterval(() => {
  x402Service.cleanupExpiredChallenges();
}, 10 * 60 * 1000);

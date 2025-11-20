/**
 * x402 Payment Middleware
 * HTTP 402 Payment Required middleware for premium API endpoints
 * Implements the x402 protocol standard for micropayments
 */

import { Request, Response, NextFunction } from 'express';
import { x402Service } from '../services/x402.service';
import { logger } from '../utils/logger';

export interface X402MiddlewareOptions {
  resource: string;
  price?: string; // In wei, optional override
  requireConfirmations?: number;
  allowTestMode?: boolean;
}

/**
 * x402 Payment Required Middleware
 * Protects endpoints behind micropayment requirement
 *
 * Usage:
 * router.get('/premium/data',
 *   x402Middleware({ resource: 'reputation:detailed' }),
 *   controller.getData
 * );
 */
export function x402Middleware(options: X402MiddlewareOptions) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { resource, price, allowTestMode = false } = options;

      // Check if payment is provided in headers
      const challengeId = req.headers['x-payment-challenge'] as string;
      const paymentProof = req.headers['x-payment-proof'] as string;

      // Test mode bypass (for development only)
      if (allowTestMode && req.headers['x-test-mode'] === 'true') {
        logger.warn(`⚠️  Test mode bypass for ${resource} from ${req.ip}`);
        return next();
      }

      // If no payment attempt, return 402 with payment challenge
      if (!challengeId && !paymentProof) {
        return respondWithPaymentRequired(res, resource, price);
      }

      // If challenge ID provided, check if it's already paid
      if (challengeId) {
        if (x402Service.isChallengePaid(challengeId)) {
          logger.info(`✅ Valid payment for ${resource}: ${challengeId}`);
          return next();
        }

        // Challenge not paid yet
        return respondWithPaymentRequired(res, resource, price, challengeId);
      }

      // If payment proof provided, verify it
      if (paymentProof) {
        try {
          const proof = JSON.parse(paymentProof);
          const isValid = await x402Service.verifyPayment(proof);

          if (isValid) {
            logger.info(`✅ Payment verified for ${resource}: ${proof.transactionHash}`);
            return next();
          } else {
            return res.status(402).json({
              error: 'Payment verification failed',
              message: 'Invalid payment proof',
            });
          }
        } catch (error) {
          logger.error('Payment verification error:', error);
          return res.status(402).json({
            error: 'Payment verification failed',
            message: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      // Should not reach here
      return respondWithPaymentRequired(res, resource, price);
    } catch (error) {
      logger.error('x402 middleware error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: 'Payment processing failed',
      });
    }
  };
}

/**
 * Respond with HTTP 402 Payment Required
 * Includes payment challenge and instructions
 */
function respondWithPaymentRequired(
  res: Response,
  resource: string,
  customPrice?: string,
  existingChallengeId?: string
): Response {
  let challenge;

  if (existingChallengeId) {
    challenge = x402Service.getChallenge(existingChallengeId);
    if (!challenge) {
      // Challenge expired, create new one
      challenge = x402Service.createChallenge(resource, customPrice);
    }
  } else {
    challenge = x402Service.createChallenge(resource, customPrice);
  }

  logger.info(`💳 Sending payment challenge for ${resource}: ${challenge.challengeId}`);

  return res.status(402).json({
    error: 'Payment Required',
    message: `This endpoint requires payment to access`,
    protocol: 'x402',
    version: '1.0',
    payment: {
      challengeId: challenge.challengeId,
      resource: challenge.resource,
      price: challenge.price,
      priceFormatted: `${Number(challenge.price) / 1e18} ETH`,
      paymentAddress: challenge.paymentAddress,
      expiresAt: challenge.expiresAt,
      expiresIn: Math.round((challenge.expiresAt - Date.now()) / 1000),
    },
    instructions: {
      step1: 'Send payment to the paymentAddress with the exact amount',
      step2: 'Include the challenge ID in your transaction data (optional)',
      step3: 'Retry request with transaction hash in X-Payment-Proof header',
      format: {
        'X-Payment-Proof': JSON.stringify({
          challengeId: challenge.challengeId,
          transactionHash: '0x...',
          from: '0x...',
          amount: challenge.price,
          timestamp: Date.now(),
        }),
      },
    },
    alternativeFlow: {
      step1: 'Retry request with X-Payment-Challenge header set to challengeId',
      step2: 'Make payment as instructed',
      step3: 'Retry request again with payment proof',
    },
  });
}

/**
 * Optional: x402 pricing decorator
 * Add pricing info to response headers for discovery
 */
export function x402PricingHeader(resource: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const price = x402Service.getPrice(resource);

    if (price) {
      res.setHeader('X-Payment-Resource', resource);
      res.setHeader('X-Payment-Price', price);
      res.setHeader('X-Payment-Price-Formatted', `${Number(price) / 1e18} ETH`);
    }

    next();
  };
}

/**
 * x402 catalog endpoint helper
 * Returns all available paid resources
 */
export function getX402Catalog() {
  return (req: Request, res: Response) => {
    const resources = x402Service.getAvailableResources();

    res.json({
      protocol: 'x402',
      version: '1.0',
      resources: resources.map((r) => ({
        resource: r.resource,
        price: r.priceInWei,
        priceFormatted: `${Number(r.priceInWei) / 1e18} ETH`,
        description: r.description,
        enabled: r.enabled,
      })),
      howToPay: {
        step1: 'Call any premium endpoint',
        step2: 'Receive 402 response with payment challenge',
        step3: 'Send payment to provided address',
        step4: 'Retry request with payment proof',
      },
    });
  };
}

/**
 * Validate payment for manual checks
 */
export async function validatePaymentManual(
  challengeId: string
): Promise<{ valid: boolean; record?: any; error?: string }> {
  try {
    const record = await x402Service.validateAccess(challengeId);
    return { valid: true, record };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

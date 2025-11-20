/**
 * x402 Payment Routes
 * Routes for payment protocol
 */

import express from 'express';
import { x402Controller } from '../controllers/x402.controller';

const router = express.Router();

// Get available paid resources
router.get('/resources', x402Controller.getResources.bind(x402Controller));

// Create payment challenge
router.post('/challenge', x402Controller.createChallenge.bind(x402Controller));

// Verify payment
router.post('/verify', x402Controller.verifyPayment.bind(x402Controller));

// Check payment status
router.get('/status/:challengeId', x402Controller.checkStatus.bind(x402Controller));

// Get payment history
router.get('/history', x402Controller.getHistory.bind(x402Controller));

// Get revenue statistics
router.get('/revenue', x402Controller.getRevenue.bind(x402Controller));

// Get pricing
router.get('/price/:resource', x402Controller.getPrice.bind(x402Controller));

export default router;

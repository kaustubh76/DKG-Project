/**
 * ZK Proof Routes
 * Routes for zero-knowledge proof generation and verification
 */

import express from 'express';
import { zkProofController } from '../controllers/zkproof.controller';

const router = express.Router();

// Generate threshold proof
router.post('/threshold', zkProofController.generateThresholdProof.bind(zkProofController));

// Generate range proof
router.post('/range', zkProofController.generateRangeProof.bind(zkProofController));

// Generate tier proof
router.post('/tier', zkProofController.generateTierProof.bind(zkProofController));

// Generate stake proof
router.post('/stake', zkProofController.generateStakeProof.bind(zkProofController));

// Generate stake range proof
router.post('/stake-range', zkProofController.generateStakeRangeProof.bind(zkProofController));

// Verify proof
router.post('/verify', zkProofController.verifyProof.bind(zkProofController));

export default router;

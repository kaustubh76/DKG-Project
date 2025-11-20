/**
 * Slashing Routes
 * Routes for slash proposal management and voting
 */

import express from 'express';
import { slashingController } from '../controllers/slashing.controller';

const router = express.Router();

// Auto-propose slash based on Sybil analysis
router.post('/auto-propose', slashingController.autoPropose.bind(slashingController));

// Manual proposal creation
router.post('/propose', slashingController.createProposal.bind(slashingController));

// Vote on proposal
router.post('/vote', slashingController.vote.bind(slashingController));

// Execute proposal
router.post('/execute/:id', slashingController.executeProposal.bind(slashingController));

// Cancel proposal
router.post('/cancel/:id', slashingController.cancelProposal.bind(slashingController));

// Get proposal by ID
router.get('/proposal/:id', slashingController.getProposal.bind(slashingController));

// Get all proposals (with optional status filter)
router.get('/proposals', slashingController.getAllProposals.bind(slashingController));

// Get slash history for address
router.get('/history/:address', slashingController.getHistory.bind(slashingController));

// Get statistics
router.get('/stats', slashingController.getStats.bind(slashingController));

// Get/update configuration
router.get('/config', slashingController.getConfig.bind(slashingController));
router.put('/config', slashingController.updateConfig.bind(slashingController));

export default router;

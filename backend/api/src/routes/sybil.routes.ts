/**
 * Sybil Routes
 * Routes for Sybil detection and analysis
 */

import express from 'express';
import { sybilController } from '../controllers/sybil.controller';

const router = express.Router();

// Analyze single address
router.post('/analyze', sybilController.analyzeSybilRisk.bind(sybilController));

// Get risk score
router.get('/risk/:address', sybilController.getRiskScore.bind(sybilController));

// Batch analyze
router.post('/batch', sybilController.batchAnalyze.bind(sybilController));

// Report Sybil account
router.post('/report', sybilController.reportSybil.bind(sybilController));

// Get flagged accounts
router.get('/flagged', sybilController.getFlaggedAccounts.bind(sybilController));

// Get detailed analysis
router.get('/analysis/:address', sybilController.getDetailedAnalysis.bind(sybilController));

// Get statistics
router.get('/stats', sybilController.getStats.bind(sybilController));

export default router;

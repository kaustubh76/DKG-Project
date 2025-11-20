import express from 'express';
import { ReputationController } from '../controllers/reputation.controller';

const router = express.Router();
const reputationController = new ReputationController();

// Get reputation score for a DID
router.get('/score/:did', reputationController.getScore.bind(reputationController));

// Get detailed reputation breakdown
router.get('/details/:did', reputationController.getDetails.bind(reputationController));

// Get reputation leaderboard
router.get('/leaderboard', reputationController.getLeaderboard.bind(reputationController));

// Update reputation (internal use)
router.post('/update/:did', reputationController.updateReputation.bind(reputationController));

// Get reputation history
router.get('/history/:did', reputationController.getHistory.bind(reputationController));

// x402 protected endpoints
router.post('/verify/:did', reputationController.verifyReputation.bind(reputationController));

// ===== New Reputation Integration Endpoints =====

// Calculate reputation with staking boost
router.post('/calculate', reputationController.calculateReputation.bind(reputationController));

// Batch calculate reputation for multiple users
router.post('/batch', reputationController.batchCalculateReputation.bind(reputationController));

// Get reputation statistics
router.get('/stats', reputationController.getReputationStats.bind(reputationController));

// Simulate reputation calculation
router.post('/simulate', reputationController.simulateReputation.bind(reputationController));

// Schedule periodic reputation updates
router.post('/schedule', reputationController.schedulePeriodicUpdates.bind(reputationController));

// Check if reputation needs update (must come before /:address routes)
router.get('/:address/needs-update', reputationController.checkNeedsUpdate.bind(reputationController));

export default router;

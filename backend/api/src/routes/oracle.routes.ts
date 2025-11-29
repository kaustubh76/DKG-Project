import { Router } from 'express';
import { oracleController } from '../controllers/oracle.controller';

const router = Router();

/**
 * AUTONOMOUS ORACLE NETWORK ROUTES
 *
 * Multi-agent Byzantine Fault Tolerant consensus system
 */

// Calculate consensus reputation
router.post('/consensus', (req, res) =>
  oracleController.calculateConsensusReputation(req, res)
);

// Get consensus history
router.get('/history/:address', (req, res) =>
  oracleController.getConsensusHistory(req, res)
);

// Get oracle statistics
router.get('/stats', (req, res) =>
  oracleController.getOracleStats(req, res)
);

export default router;

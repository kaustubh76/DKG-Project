import { Router } from 'express';
import { vouchingController } from '../controllers/vouching.controller';

const router = Router();

/**
 * COMMUNITY VOUCHING ROUTES
 *
 * Token-based community vetting system where trusted users stake
 * tokens to vouch for new accounts. Vouchers lose their stake if
 * the vouchee turns out to be fraudulent.
 */

// Create a vouch
router.post('/create', (req, res) =>
  vouchingController.createVouch(req, res)
);

// Revoke a vouch
router.post('/revoke', (req, res) =>
  vouchingController.revokeVouch(req, res)
);

// Check and slash fraudulent vouchee
router.post('/check-fraud', (req, res) =>
  vouchingController.checkFraudulentVouchee(req, res)
);

// Get vouches for an account
router.get('/:address', (req, res) =>
  vouchingController.getVouches(req, res)
);

// Get voucher history
router.get('/:address/history', (req, res) =>
  vouchingController.getVoucherHistory(req, res)
);

// Get vouching statistics
router.get('/:address/stats', (req, res) =>
  vouchingController.getVouchingStats(req, res)
);

export default router;

import express from 'express';
import { StakingController } from '../controllers/staking.controller';

const router = express.Router();
const stakingController = new StakingController();

// ==================== Read Operations ====================

// IMPORTANT: Specific routes must come before parameterized routes
// Otherwise Express will treat 'total' and 'health' as address parameters

// Get global staking statistics
router.get('/total', stakingController.getTotalStaked.bind(stakingController));

// Get contract health status
router.get('/health', stakingController.getHealth.bind(stakingController));

// Get staking stats (aggregate statistics)
router.get('/stats', stakingController.getStakingStats.bind(stakingController));

// Get top stakers leaderboard
router.get('/top', stakingController.getTopStakers.bind(stakingController));

// Get comprehensive staking info for an address (with /info prefix for clarity)
router.get('/info/:address', stakingController.getStakingInfo.bind(stakingController));

// Get staking tier for an address (with /tier prefix for clarity)
router.get('/tier/:address', stakingController.getTier.bind(stakingController));

// Get comprehensive staking info for an address (original route)
router.get('/:address', stakingController.getStakingInfo.bind(stakingController));

// Get staking tier for an address (nested route)
router.get('/:address/tier', stakingController.getTier.bind(stakingController));

// Get effective reputation (base score + staking boost)
router.get('/:address/reputation', stakingController.getEffectiveReputation.bind(stakingController));

// Get tier progress for an address
router.get('/:address/progress', stakingController.getTierProgress.bind(stakingController));

// Get token balances for an address
router.get('/:address/balances', stakingController.getTokenBalances.bind(stakingController));

// ==================== Write Operations (Admin/Oracle) ====================

// Sync reputation score to blockchain
router.post('/sync-reputation', stakingController.syncReputation.bind(stakingController));

// Slash a user's stake
router.post('/slash', stakingController.slashUser.bind(stakingController));

export default router;

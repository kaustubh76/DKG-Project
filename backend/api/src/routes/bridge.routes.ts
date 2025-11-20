import express from 'express';
import { BridgeController } from '../controllers/bridge.controller';

const router = express.Router();
const bridgeController = new BridgeController();

// Initiate cross-chain bridge
router.post('/initiate', bridgeController.initiateBridge.bind(bridgeController));

// Get bridge status
router.get('/status/:bridgeId', bridgeController.getBridgeStatus.bind(bridgeController));

// Get bridge history for a user
router.get('/history/:did', bridgeController.getBridgeHistory.bind(bridgeController));

// Get supported chains
router.get('/chains', bridgeController.getSupportedChains.bind(bridgeController));

export default router;

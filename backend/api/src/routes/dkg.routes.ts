/**
 * DKG Routes
 * Knowledge Asset creation and querying endpoints
 */

import { Router } from 'express';
import { dkgController } from '../controllers/dkg.controller';

const router = Router();

/**
 * @route   POST /api/v1/dkg/publish
 * @desc    Publish reputation to DKG as Knowledge Asset
 * @access  Public
 * @body    { address: string }
 * @returns { success: boolean, ual: string, reputation: object }
 */
router.post('/publish', dkgController.publishReputation.bind(dkgController));

/**
 * @route   POST /api/v1/dkg/bulk-publish
 * @desc    Publish multiple reputations to DKG
 * @access  Public
 * @body    { addresses: string[] }
 * @returns { success: boolean, results: array, errors: array }
 */
router.post('/bulk-publish', dkgController.bulkPublish.bind(dkgController));

/**
 * @route   GET /api/v1/dkg/query/:address
 * @desc    Query reputation from DKG by Ethereum address
 * @access  Public
 * @param   address - Ethereum address
 * @returns { success: boolean, results: array }
 */
router.get('/query/:address', dkgController.queryByAddress.bind(dkgController));

/**
 * @route   GET /api/v1/dkg/asset/:ual
 * @desc    Get specific Knowledge Asset by UAL
 * @access  Public
 * @param   ual - Universal Asset Locator
 * @returns { success: boolean, asset: object }
 */
router.get('/asset/:ual', dkgController.getAsset.bind(dkgController));

/**
 * @route   POST /api/v1/dkg/update/:ual
 * @desc    Update existing Knowledge Asset
 * @access  Public
 * @param   ual - Universal Asset Locator
 * @body    { effectiveScore?: number, sybilProbability?: number }
 * @returns { success: boolean, ual: string }
 */
router.post('/update/:ual', dkgController.updateAsset.bind(dkgController));

/**
 * @route   GET /api/v1/dkg/assets
 * @desc    List all Knowledge Assets (mock mode only)
 * @access  Public
 * @returns { success: boolean, assets: array, count: number }
 */
router.get('/assets', dkgController.listAssets.bind(dkgController));

/**
 * @route   GET /api/v1/dkg/stats
 * @desc    Get DKG service statistics
 * @access  Public
 * @returns { success: boolean, stats: object }
 */
router.get('/stats', dkgController.getStats.bind(dkgController));

export default router;

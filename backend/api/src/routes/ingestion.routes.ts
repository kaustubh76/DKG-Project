import { Router } from 'express';
import { IngestionController } from '../controllers/ingestion.controller';

const router = Router();
const controller = new IngestionController();

/**
 * @route POST /api/v1/ingestion/guardian
 * @desc Ingest Guardian social graph data into Neo4j and DKG
 * @access Public (should be protected in production)
 */
router.post('/guardian', controller.ingestGuardianData.bind(controller));

/**
 * @route GET /api/v1/ingestion/stats
 * @desc Get ingestion statistics
 * @access Public
 */
router.get('/stats', controller.getIngestionStats.bind(controller));

/**
 * @route DELETE /api/v1/ingestion/clear
 * @desc Clear all graph data (use with caution!)
 * @access Public (should be protected in production)
 */
router.delete('/clear', controller.clearGraph.bind(controller));

/**
 * @route GET /api/v1/ingestion/guardian/health
 * @desc Check Guardian MCP connection health
 * @access Public
 */
router.get('/guardian/health', controller.checkGuardianHealth.bind(controller));

export default router;

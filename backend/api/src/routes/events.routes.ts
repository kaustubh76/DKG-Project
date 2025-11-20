/**
 * Events Routes
 * Routes for blockchain event monitoring and management
 */

import express from 'express';
import { eventsController } from '../controllers/events.controller';

const router = express.Router();

// Start event listening
router.post('/start', eventsController.startListening.bind(eventsController));

// Stop event listening
router.post('/stop', eventsController.stopListening.bind(eventsController));

// Get event listener status
router.get('/status', eventsController.getStatus.bind(eventsController));

// Get event statistics
router.get('/stats', eventsController.getStats.bind(eventsController));

// Get recent events
router.get('/recent', eventsController.getRecentEvents.bind(eventsController));

// Register custom event handler
router.post('/handler', eventsController.registerHandler.bind(eventsController));

// Clear event history
router.delete('/history', eventsController.clearHistory.bind(eventsController));

// Get registered handlers
router.get('/handlers', eventsController.getHandlers.bind(eventsController));

export default router;

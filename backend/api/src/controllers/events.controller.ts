/**
 * Events Controller
 * Handles blockchain event monitoring and management endpoints
 */

import { Request, Response, NextFunction } from 'express';
import { eventsService } from '../services/events.service';
import { logger } from '../utils/logger';

export class EventsController {
  /**
   * Start event listening
   * POST /api/v1/events/start
   */
  async startListening(req: Request, res: Response, next: NextFunction) {
    try {
      if (eventsService.isListening()) {
        return res.json({
          success: true,
          message: 'Event listener is already running',
          data: {
            isListening: true,
          },
        });
      }

      await eventsService.startListening();

      res.json({
        success: true,
        message: 'Event listener started successfully',
        data: {
          isListening: true,
        },
      });
    } catch (error) {
      logger.error('Error starting event listener:', error);
      next(error);
    }
  }

  /**
   * Stop event listening
   * POST /api/v1/events/stop
   */
  async stopListening(req: Request, res: Response, next: NextFunction) {
    try {
      if (!eventsService.isListening()) {
        return res.json({
          success: true,
          message: 'Event listener is not running',
          data: {
            isListening: false,
          },
        });
      }

      await eventsService.stopListening();

      res.json({
        success: true,
        message: 'Event listener stopped successfully',
        data: {
          isListening: false,
        },
      });
    } catch (error) {
      logger.error('Error stopping event listener:', error);
      next(error);
    }
  }

  /**
   * Get event listener status
   * GET /api/v1/events/status
   */
  async getStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const isListening = eventsService.isListening();
      const stats = eventsService.getEventStats();

      res.json({
        success: true,
        data: {
          isListening,
          stats,
        },
      });
    } catch (error) {
      logger.error('Error getting event listener status:', error);
      next(error);
    }
  }

  /**
   * Get event statistics
   * GET /api/v1/events/stats
   */
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = eventsService.getEventStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Error getting event stats:', error);
      next(error);
    }
  }

  /**
   * Get recent events
   * GET /api/v1/events/recent?limit=100&type=Staked
   */
  async getRecentEvents(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const type = req.query.type as string | undefined;

      if (limit < 1 || limit > 1000) {
        return res.status(400).json({
          success: false,
          error: 'limit must be between 1 and 1000',
        });
      }

      if (type && !['Staked', 'Unstaked', 'Slashed', 'ReputationUpdated'].includes(type)) {
        return res.status(400).json({
          success: false,
          error: 'type must be one of: Staked, Unstaked, Slashed, ReputationUpdated',
        });
      }

      const events = eventsService.getRecentEvents(limit, type);

      res.json({
        success: true,
        data: {
          count: events.length,
          events,
        },
      });
    } catch (error) {
      logger.error('Error getting recent events:', error);
      next(error);
    }
  }

  /**
   * Register custom event handler
   * POST /api/v1/events/handler
   * Body: { eventType: string, handlerName: string }
   */
  async registerHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { eventType, handlerName } = req.body;

      if (!eventType || !['Staked', 'Unstaked', 'Slashed', 'ReputationUpdated'].includes(eventType)) {
        return res.status(400).json({
          success: false,
          error: 'eventType must be one of: Staked, Unstaked, Slashed, ReputationUpdated',
        });
      }

      if (!handlerName || typeof handlerName !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'handlerName must be a string',
        });
      }

      // Register a simple logger handler for now
      // In production, this would load a custom handler from a registry
      eventsService.registerEventHandler(eventType, async (event) => {
        logger.info(`📋 Custom handler [${handlerName}] processing ${eventType} event:`, event);
      });

      res.json({
        success: true,
        message: `Handler '${handlerName}' registered for ${eventType} events`,
        data: {
          eventType,
          handlerName,
        },
      });
    } catch (error) {
      logger.error('Error registering event handler:', error);
      next(error);
    }
  }

  /**
   * Clear event history
   * DELETE /api/v1/events/history
   */
  async clearHistory(req: Request, res: Response, next: NextFunction) {
    try {
      eventsService.clearEventHistory();

      res.json({
        success: true,
        message: 'Event history cleared successfully',
      });
    } catch (error) {
      logger.error('Error clearing event history:', error);
      next(error);
    }
  }

  /**
   * Get event handler information
   * GET /api/v1/events/handlers
   */
  async getHandlers(req: Request, res: Response, next: NextFunction) {
    try {
      const handlers = eventsService.getRegisteredHandlers();

      res.json({
        success: true,
        data: {
          handlers,
        },
      });
    } catch (error) {
      logger.error('Error getting event handlers:', error);
      next(error);
    }
  }
}

// Export singleton instance
export const eventsController = new EventsController();

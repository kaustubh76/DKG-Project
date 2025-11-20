/**
 * Events Service
 * Listens to blockchain events and processes them in real-time
 */

import { web3Service } from './web3.service';
import { stakingService } from './staking.service';
import { logger } from '../utils/logger';
// Import websocket service (will be used for broadcasting)
let websocketService: any = null;

// Lazy load to avoid circular dependency
const getWebSocketService = () => {
  if (!websocketService) {
    websocketService = require('./websocket.service').websocketService;
  }
  return websocketService;
};

export interface BlockchainEvent {
  eventName: string;
  user: string;
  data: any;
  transactionHash: string;
  blockNumber: number;
  timestamp: number;
}

export class EventsService {
  private listening: boolean = false;
  private eventHandlers: Map<string, ((event: BlockchainEvent) => Promise<void>)[]> = new Map();
  private eventHistory: BlockchainEvent[] = [];
  private readonly MAX_HISTORY_SIZE = 1000;

  /**
   * Start listening to blockchain events
   */
  async startListening(): Promise<void> {
    if (this.listening) {
      logger.warn('Event listener already running');
      return;
    }

    logger.info('🎧 Starting blockchain event listener...');

    try {
      await web3Service.listenToStakingEvents(async (eventName, eventData) => {
        const blockchainEvent: BlockchainEvent = {
          eventName,
          user: eventData.user,
          data: eventData,
          transactionHash: eventData.transactionHash,
          blockNumber: eventData.blockNumber || 0,
          timestamp: eventData.timestamp || Math.floor(Date.now() / 1000),
        };

        // Add to history
        this.eventHistory.unshift(blockchainEvent);
        if (this.eventHistory.length > this.MAX_HISTORY_SIZE) {
          this.eventHistory.pop();
        }

        await this.processEvent(blockchainEvent);
      });

      this.listening = true;
      logger.info('✅ Blockchain event listener started successfully');
    } catch (error) {
      logger.error('Failed to start event listener:', error);
      throw error;
    }
  }

  /**
   * Stop listening to blockchain events
   */
  async stopListening(): Promise<void> {
    if (!this.listening) {
      logger.warn('Event listener is not running');
      return;
    }

    logger.info('🛑 Stopping blockchain event listener...');
    this.listening = false;
    logger.info('✅ Blockchain event listener stopped');
  }

  /**
   * Register a handler for a specific event type
   */
  on(eventName: string, handler: (event: BlockchainEvent) => Promise<void>): void {
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, []);
    }
    this.eventHandlers.get(eventName)!.push(handler);
  }

  /**
   * Alias for on() method - register event handler
   */
  registerEventHandler(eventName: string, handler: (event: BlockchainEvent) => Promise<void>): void {
    this.on(eventName, handler);
    logger.info(`Registered handler for event: ${eventName}`);
  }

  /**
   * Process an incoming blockchain event
   */
  private async processEvent(event: BlockchainEvent): Promise<void> {
    logger.info(`📥 Received event: ${event.eventName} for user ${event.user}`);

    try {
      // Broadcast event via WebSocket
      const ws = getWebSocketService();
      if (ws && ws.isInitialized()) {
        ws.broadcastEvent(event);
      }

      // Call registered handlers
      const handlers = this.eventHandlers.get(event.eventName) || [];
      await Promise.all(handlers.map(handler => handler(event)));

      // Default handling based on event type
      switch (event.eventName) {
        case 'Staked':
          await this.handleStakedEvent(event);
          break;
        case 'Unstaked':
          await this.handleUnstakedEvent(event);
          break;
        case 'Slashed':
          await this.handleSlashedEvent(event);
          break;
        case 'ReputationUpdated':
          await this.handleReputationUpdatedEvent(event);
          break;
        default:
          logger.warn(`Unknown event type: ${event.eventName}`);
      }
    } catch (error) {
      logger.error(`Error processing event ${event.eventName}:`, error);
    }
  }

  /**
   * Handle Staked event
   */
  private async handleStakedEvent(event: BlockchainEvent): Promise<void> {
    const { user, data } = event;
    const { tracAmount, neuroAmount, tier } = data;

    logger.info(`💰 User ${user} staked ${web3Service.formatEther(tracAmount)} TRAC (Tier: ${tier})`);

    // Invalidate cache for this user
    // The next API call will fetch fresh data
    // TODO: Update database if you're storing historical data

    // Log to analytics
    await this.logToAnalytics({
      event: 'user_staked',
      user,
      tracAmount: web3Service.formatEther(tracAmount),
      neuroAmount: web3Service.formatEther(neuroAmount),
      tier,
      timestamp: event.timestamp,
    });
  }

  /**
   * Handle Unstaked event
   */
  private async handleUnstakedEvent(event: BlockchainEvent): Promise<void> {
    const { user, data } = event;
    const { tracAmount, neuroAmount } = data;

    logger.info(`💸 User ${user} unstaked ${web3Service.formatEther(tracAmount)} TRAC`);

    // Log to analytics
    await this.logToAnalytics({
      event: 'user_unstaked',
      user,
      tracAmount: web3Service.formatEther(tracAmount),
      neuroAmount: web3Service.formatEther(neuroAmount),
      timestamp: event.timestamp,
    });
  }

  /**
   * Handle Slashed event
   */
  private async handleSlashedEvent(event: BlockchainEvent): Promise<void> {
    const { user, data } = event;
    const { amount, reason } = data;

    logger.warn(`⚠️  User ${user} was slashed ${web3Service.formatEther(amount)} TRAC - Reason: ${reason}`);

    // Send notification (email, webhook, etc.)
    await this.sendSlashNotification(user, amount, reason);

    // Log to analytics
    await this.logToAnalytics({
      event: 'user_slashed',
      user,
      amount: web3Service.formatEther(amount),
      reason,
      timestamp: event.timestamp,
    });
  }

  /**
   * Handle ReputationUpdated event
   */
  private async handleReputationUpdatedEvent(event: BlockchainEvent): Promise<void> {
    const { user, data } = event;
    const { newScore } = data;

    logger.info(`⭐ User ${user} reputation updated to ${newScore}`);

    // Log to analytics
    await this.logToAnalytics({
      event: 'reputation_updated',
      user,
      score: newScore,
      timestamp: event.timestamp,
    });
  }

  /**
   * Send notification about slashing
   */
  private async sendSlashNotification(user: string, amount: bigint, reason: string): Promise<void> {
    // TODO: Implement notification system (email, webhook, etc.)
    logger.info(`📧 Sending slash notification to ${user}`);

    // For now, just log
    // In production, you would:
    // - Send email to user
    // - Post to webhook
    // - Send push notification
    // - Update UI in real-time via WebSocket
  }

  /**
   * Log event to analytics system
   */
  private async logToAnalytics(data: any): Promise<void> {
    // TODO: Integrate with analytics service (Mixpanel, Amplitude, etc.)
    logger.debug('📊 Analytics:', JSON.stringify(data, null, 2));

    // In production, you would:
    // - Send to analytics platform
    // - Store in time-series database
    // - Update dashboards
    // - Trigger alerts if needed
  }

  /**
   * Stop listening to blockchain events
   */
  async stopListening(): Promise<void> {
    if (!this.listening) {
      logger.warn('Event listener is not running');
      return;
    }

    logger.info('🛑 Stopping blockchain event listener...');
    this.listening = false;
    logger.info('✅ Blockchain event listener stopped');
  }

  /**
   * Check if currently listening
   */
  isListening(): boolean {
    return this.listening;
  }

  /**
   * Get event statistics
   */
  getEventStats(): {
    isListening: boolean;
    handlersCount: number;
    eventTypes: string[];
    totalEventsProcessed: number;
  } {
    return {
      isListening: this.listening,
      handlersCount: Array.from(this.eventHandlers.values()).reduce(
        (sum, handlers) => sum + handlers.length,
        0
      ),
      eventTypes: Array.from(this.eventHandlers.keys()),
      totalEventsProcessed: this.eventHistory.length,
    };
  }

  /**
   * Get recent events
   */
  getRecentEvents(limit: number = 100, type?: string): BlockchainEvent[] {
    let events = this.eventHistory;

    if (type) {
      events = events.filter(e => e.eventName === type);
    }

    return events.slice(0, limit);
  }

  /**
   * Clear event history
   */
  clearEventHistory(): void {
    this.eventHistory = [];
    logger.info('Event history cleared');
  }

  /**
   * Get registered handlers
   */
  getRegisteredHandlers(): Record<string, number> {
    const result: Record<string, number> = {};

    for (const [eventType, handlers] of this.eventHandlers.entries()) {
      result[eventType] = handlers.length;
    }

    return result;
  }
}

// Export singleton instance
export const eventsService = new EventsService();

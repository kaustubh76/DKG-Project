/**
 * WebSocket Service
 * Real-time communication service using Socket.IO
 */

import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { logger } from '../utils/logger';
import { BlockchainEvent } from './events.service';

export interface ReputationUpdate {
  address: string;
  oldScore: number;
  newScore: number;
  oldTier: string;
  newTier: string;
  timestamp: number;
}

export interface LeaderboardUpdate {
  topUsers: Array<{
    address: string;
    score: number;
    tier: string;
    rank: number;
  }>;
  timestamp: number;
}

export class WebSocketService {
  private io: SocketIOServer | null = null;
  private connectedClients: Map<string, Socket> = new Map();

  /**
   * Initialize WebSocket server
   */
  initialize(httpServer: HTTPServer): void {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*', // In production, restrict to your frontend domain
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket: Socket) => {
      this.handleConnection(socket);
    });

    logger.info('🔌 WebSocket server initialized');
  }

  /**
   * Handle new client connection
   */
  private handleConnection(socket: Socket): void {
    const clientId = socket.id;
    this.connectedClients.set(clientId, socket);

    logger.info(`👤 Client connected: ${clientId} (Total: ${this.connectedClients.size})`);

    // Send welcome message
    socket.emit('connected', {
      clientId,
      timestamp: Date.now(),
      message: 'Connected to DKG Reputation System',
    });

    // Handle client subscriptions
    socket.on('subscribe:reputation', (data: { address: string }) => {
      this.handleReputationSubscription(socket, data.address);
    });

    socket.on('subscribe:events', () => {
      this.handleEventsSubscription(socket);
    });

    socket.on('subscribe:leaderboard', () => {
      this.handleLeaderboardSubscription(socket);
    });

    socket.on('subscribe:user', (data: { address: string }) => {
      this.handleUserSubscription(socket, data.address);
    });

    // Handle unsubscriptions
    socket.on('unsubscribe:reputation', (data: { address: string }) => {
      socket.leave(`reputation:${data.address}`);
      logger.info(`Client ${clientId} unsubscribed from reputation:${data.address}`);
    });

    socket.on('unsubscribe:events', () => {
      socket.leave('blockchain-events');
      logger.info(`Client ${clientId} unsubscribed from events`);
    });

    socket.on('unsubscribe:leaderboard', () => {
      socket.leave('leaderboard');
      logger.info(`Client ${clientId} unsubscribed from leaderboard`);
    });

    socket.on('unsubscribe:user', (data: { address: string }) => {
      socket.leave(`user:${data.address}`);
      logger.info(`Client ${clientId} unsubscribed from user:${data.address}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      this.handleDisconnection(clientId);
    });

    // Handle ping/pong for keepalive
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: Date.now() });
    });
  }

  /**
   * Handle reputation subscription
   */
  private handleReputationSubscription(socket: Socket, address: string): void {
    const room = `reputation:${address}`;
    socket.join(room);
    logger.info(`Client ${socket.id} subscribed to ${room}`);

    // Emit both formats for compatibility
    socket.emit('subscription:confirmed', {
      type: 'reputation',
      address,
      message: `Subscribed to reputation updates for ${address}`,
    });

    socket.emit('subscribed:reputation', {
      success: true,
      address,
      room,
      message: `Subscribed to reputation updates for ${address}`,
    });
  }

  /**
   * Handle events subscription
   */
  private handleEventsSubscription(socket: Socket): void {
    socket.join('blockchain-events');
    logger.info(`Client ${socket.id} subscribed to blockchain events`);

    // Emit both formats for compatibility
    socket.emit('subscription:confirmed', {
      type: 'events',
      message: 'Subscribed to blockchain events',
    });

    socket.emit('subscribed:events', {
      success: true,
      room: 'blockchain-events',
      message: 'Subscribed to blockchain events',
    });
  }

  /**
   * Handle leaderboard subscription
   */
  private handleLeaderboardSubscription(socket: Socket): void {
    socket.join('leaderboard');
    logger.info(`Client ${socket.id} subscribed to leaderboard`);

    socket.emit('subscription:confirmed', {
      type: 'leaderboard',
      message: 'Subscribed to leaderboard updates',
    });
  }

  /**
   * Handle user-specific subscription
   */
  private handleUserSubscription(socket: Socket, address: string): void {
    const room = `user:${address}`;
    socket.join(room);
    logger.info(`Client ${socket.id} subscribed to ${room}`);

    socket.emit('subscription:confirmed', {
      type: 'user',
      address,
      message: `Subscribed to updates for ${address}`,
    });
  }

  /**
   * Handle client disconnection
   */
  private handleDisconnection(clientId: string): void {
    this.connectedClients.delete(clientId);
    logger.info(`👋 Client disconnected: ${clientId} (Total: ${this.connectedClients.size})`);
  }

  /**
   * Broadcast reputation update
   */
  broadcastReputationUpdate(update: ReputationUpdate): void {
    if (!this.io) return;

    const room = `reputation:${update.address}`;
    this.io.to(room).emit('reputation:updated', update);

    // Also send to user-specific room
    this.io.to(`user:${update.address}`).emit('reputation:updated', update);

    logger.info(`📡 Broadcasted reputation update for ${update.address}: ${update.oldScore} → ${update.newScore}`);
  }

  /**
   * Broadcast blockchain event
   */
  broadcastEvent(event: BlockchainEvent): void {
    if (!this.io) return;

    this.io.to('blockchain-events').emit(`event:${event.eventName.toLowerCase()}`, event);

    // Also send to user-specific room
    this.io.to(`user:${event.user}`).emit(`event:${event.eventName.toLowerCase()}`, event);

    logger.info(`📡 Broadcasted event: ${event.eventName} for ${event.user}`);
  }

  /**
   * Broadcast leaderboard update
   */
  broadcastLeaderboardUpdate(update: LeaderboardUpdate): void {
    if (!this.io) return;

    this.io.to('leaderboard').emit('leaderboard:updated', update);

    logger.info(`📡 Broadcasted leaderboard update (${update.topUsers.length} users)`);
  }

  /**
   * Broadcast staking update to user
   */
  broadcastStakingUpdate(address: string, data: any): void {
    if (!this.io) return;

    this.io.to(`user:${address}`).emit('staking:updated', data);

    logger.info(`📡 Broadcasted staking update for ${address}`);
  }

  /**
   * Broadcast slash event
   */
  broadcastSlashEvent(address: string, data: any): void {
    if (!this.io) return;

    // Send to specific user
    this.io.to(`user:${address}`).emit('slash:executed', data);

    // Send to all subscribers (for transparency)
    this.io.to('blockchain-events').emit('slash:executed', data);

    logger.warn(`📡 Broadcasted slash event for ${address}`);
  }

  /**
   * Broadcast system notification
   */
  broadcastSystemNotification(message: string, level: 'info' | 'warning' | 'error' = 'info'): void {
    if (!this.io) return;

    this.io.emit('system:notification', {
      message,
      level,
      timestamp: Date.now(),
    });

    logger.info(`📡 Broadcasted system notification: ${message}`);
  }

  /**
   * Send private message to specific client
   */
  sendToClient(clientId: string, event: string, data: any): void {
    const socket = this.connectedClients.get(clientId);
    if (socket) {
      socket.emit(event, data);
      logger.info(`📨 Sent ${event} to client ${clientId}`);
    }
  }

  /**
   * Get connection statistics
   */
  getStats(): {
    connectedClients: number;
    rooms: string[];
  } {
    const rooms: string[] = [];
    if (this.io) {
      // Get all rooms
      this.io.sockets.adapter.rooms.forEach((_, room) => {
        // Filter out socket IDs (which are also rooms)
        if (!this.connectedClients.has(room)) {
          rooms.push(room);
        }
      });
    }

    return {
      connectedClients: this.connectedClients.size,
      rooms,
    };
  }

  /**
   * Check if WebSocket server is initialized
   */
  isInitialized(): boolean {
    return this.io !== null;
  }
}

// Export singleton instance
export const websocketService = new WebSocketService();

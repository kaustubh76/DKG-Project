import express, { Application } from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';

// Load environment variables - try both locations
dotenv.config(); // Load from current directory first
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') }); // Try parent directory

// Fix BigInt JSON serialization issue
// This allows BigInt values to be serialized as strings in JSON responses
(BigInt.prototype as any).toJSON = function() {
  return this.toString();
};

// Global error handlers to prevent crashes from unhandled promises
process.on('unhandledRejection', (reason: any, promise) => {
  // Check if it's the ENS error from NeuroWeb testnet (which doesn't support ENS)
  if (reason?.code === 'UNSUPPORTED_OPERATION' && reason?.operation === 'getEnsAddress') {
    logger.warn('⚠️  ENS resolution attempted on network that doesn\'t support it (this is expected on NeuroWeb testnet)');
    // Don't crash - this is expected behavior on NeuroWeb
    return;
  }
  logger.error('Unhandled Promise Rejection:', reason);
  // For other errors, you might want to crash in production
  // process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  // Graceful shutdown
  process.exit(1);
});

// Import routes
import reputationRoutes from './routes/reputation.routes';
import stakingRoutes from './routes/staking.routes';
import healthRoutes from './routes/health.routes';
import eventsRoutes from './routes/events.routes';
import sybilRoutes from './routes/sybil.routes';
import slashingRoutes from './routes/slashing.routes';
import x402Routes from './routes/x402.routes';
import zkproofRoutes from './routes/zkproof.routes';
import ingestionRoutes from './routes/ingestion.routes';
import dkgRoutes from './routes/dkg.routes';
import premiumRoutes from './routes/premium.routes';
import mcpRoutes from './routes/mcp.routes';
import oracleRoutes from './routes/oracle.routes';
import vouchingRoutes from './routes/vouching.routes';

// Import services
import { eventsService } from './services/events.service';
import { websocketService } from './services/websocket.service';

const app: Application = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

// Routes
app.use('/api/v1/reputation', reputationRoutes);
app.use('/api/v1/staking', stakingRoutes);
app.use('/api/v1/events', eventsRoutes);
app.use('/api/v1/sybil', sybilRoutes);
app.use('/api/v1/slashing', slashingRoutes);
app.use('/api/v1/x402', x402Routes);
app.use('/api/v1/zkproof', zkproofRoutes);
app.use('/api/v1/ingestion', ingestionRoutes);
app.use('/api/v1/dkg', dkgRoutes);
app.use('/api/v1/premium', premiumRoutes);
app.use('/api/v1/mcp', mcpRoutes);
app.use('/api/v1/oracle', oracleRoutes);
app.use('/api/v1/vouching', vouchingRoutes);
app.use('/health', healthRoutes);

// Error handling
app.use(errorHandler);

// Initialize WebSocket server
websocketService.initialize(httpServer);

// Start server
httpServer.listen(PORT, async () => {
  logger.info(`🚀 Reputation API server running on port ${PORT}`);
  logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🔗 DKG Node: ${process.env.DKG_NODE_URL || 'Not configured'}`);
  logger.info(`⛓️  Testnet RPC: ${process.env.TESTNET_RPC_URL ? 'Configured ✅' : 'Missing ❌'}`);
  logger.info(`📝 Staking Contract: ${process.env.REPUTATION_STAKING_ADDRESS || 'Not configured'}`);
  logger.info(`🔌 WebSocket: ${websocketService.isInitialized() ? 'Enabled ✅' : 'Disabled ❌'}`);

  // Optionally start event listener on startup
  if (process.env.AUTO_START_EVENT_LISTENER === 'true') {
    try {
      await eventsService.startListening();
      logger.info('🎧 Event listener auto-started');
    } catch (error) {
      logger.error('Failed to auto-start event listener:', error);
    }
  } else {
    logger.info('💤 Event listener not auto-started (set AUTO_START_EVENT_LISTENER=true to enable)');
  }
});

export default app;
export { httpServer };

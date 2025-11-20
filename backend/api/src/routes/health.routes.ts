import express, { Request, Response } from 'express';

const router = express.Router();

// Basic health check
router.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Detailed readiness check
router.get('/ready', async (req: Request, res: Response) => {
  // TODO: Check database connections, DKG node, etc.
  const checks = {
    api: 'ok',
    database: 'ok', // TODO: Actual check
    dkg: 'ok', // TODO: Actual check
    neo4j: 'ok', // TODO: Actual check
    redis: 'ok', // TODO: Actual check
  };

  const allHealthy = Object.values(checks).every(status => status === 'ok');

  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'ready' : 'not ready',
    checks,
    timestamp: new Date().toISOString(),
  });
});

// Detailed health check (comprehensive system status)
router.get('/detailed', async (req: Request, res: Response) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();

  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: {
        seconds: uptime,
        formatted: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`,
      },
      memory: {
        heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
        rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
      },
      services: {
        api: 'operational',
        web3: process.env.TESTNET_RPC_URL ? 'configured' : 'not configured',
        neo4j: process.env.NEO4J_URI ? 'configured' : 'not configured',
        redis: process.env.REDIS_HOST ? 'configured' : 'not configured',
      },
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

export default router;

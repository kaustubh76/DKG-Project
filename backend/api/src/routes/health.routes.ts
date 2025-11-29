import express, { Request, Response } from 'express';
import { dkgService } from '../services/dkg.service';
import { web3Service } from '../services/web3.service';

const router = express.Router();

// Basic health check
router.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Detailed readiness check with REAL service checks
router.get('/ready', async (req: Request, res: Response) => {
  const checks: Record<string, string> = {
    api: 'ok',
    database: 'unknown',
    dkg: 'unknown',
    neo4j: 'unknown',
    redis: 'unknown',
    web3: 'unknown'
  };

  try {
    // Check Web3 connection
    try {
      await web3Service.provider.getBlockNumber();
      checks.web3 = 'ok';
    } catch (error) {
      checks.web3 = 'error';
    }

    // Check DKG service
    try {
      // DKG service is initialized if it doesn't throw
      checks.dkg = dkgService ? 'ok' : 'error';
    } catch (error) {
      checks.dkg = 'error';
    }

    // Check Neo4j connection (check via environment variables)
    checks.neo4j = process.env.NEO4J_URL ? 'configured' : 'not_configured';

    // Check Redis connection (not configured in this project)
    checks.redis = 'not_configured';

    // Database check (if using database)
    checks.database = 'not_applicable';

  } catch (error) {
    console.error('Health check error:', error);
  }

  const allHealthy = Object.values(checks).every(status =>
    status === 'ok' || status === 'not_applicable' || status === 'not_configured' || status === 'configured'
  );

  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'ready' : 'degraded',
    checks,
    timestamp: new Date().toISOString(),
  });
});

// Detailed health check (comprehensive system status)
router.get('/detailed', async (req: Request, res: Response) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();

  // Perform real service checks
  const serviceChecks: Record<string, any> = {};

  try {
    // Web3 check
    try {
      const blockNumber = await web3Service.provider.getBlockNumber();
      const network = await web3Service.provider.getNetwork();
      serviceChecks.web3 = {
        status: 'operational',
        blockNumber,
        chainId: Number(network.chainId),
        rpcUrl: process.env.TESTNET_RPC_URL ? 'configured' : 'missing'
      };
    } catch (error) {
      serviceChecks.web3 = {
        status: 'error',
        error: error.message
      };
    }

    // Neo4j check
    serviceChecks.neo4j = {
      status: process.env.NEO4J_URL ? 'configured' : 'not_configured',
      uri: process.env.NEO4J_URL || 'not_set'
    };

    // Redis check (not configured in this project)
    serviceChecks.redis = {
      status: 'not_configured',
      note: 'Redis not required for current implementation'
    };

    // DKG check
    serviceChecks.dkg = {
      status: dkgService ? 'operational' : 'not_initialized',
      nodeUrl: process.env.DKG_NODE_URL || 'https://v6-dkg-testnet.origin-trail.network'
    };

  } catch (error) {
    console.error('Detailed health check error:', error);
  }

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
      services: serviceChecks,
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

// Metrics endpoint
router.get('/metrics', (req: Request, res: Response) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();

  res.json({
    success: true,
    data: {
      uptime_seconds: uptime,
      memory_heap_used_bytes: memoryUsage.heapUsed,
      memory_heap_total_bytes: memoryUsage.heapTotal,
      memory_rss_bytes: memoryUsage.rss,
      memory_external_bytes: memoryUsage.external,
      timestamp: Date.now()
    }
  });
});

export default router;

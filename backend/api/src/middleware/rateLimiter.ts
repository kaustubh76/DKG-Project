import rateLimit from 'express-rate-limit';
import { Request } from 'express';

export const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  // Custom key generator based on IP or API key
  keyGenerator: (req: Request) => {
    return req.headers['x-api-key'] as string || req.ip || 'unknown';
  },
  // Skip rate limiting for certain routes
  skip: (req: Request) => {
    return req.path === '/health' || req.path === '/health/ready';
  },
});

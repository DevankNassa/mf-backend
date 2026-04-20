import prisma from '../db/prisma.js';
import { navQueue } from '../queue/queue.js';
import logger from '../config/logger.js';

export default async function (fastify) {
  /**
   * GET /api/v1/health
   * Health check endpoint
   */
  fastify.get('/', async (req, reply) => {
    const health = {
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks: {}
    };

    try {
      // Check database
      await prisma.$queryRaw`SELECT 1`;
      health.checks.database = { status: 'ok' };
    } catch (error) {
      health.success = false;
      health.status = 'unhealthy';
      health.checks.database = { status: 'error', message: error.message };
      logger.error('Health check: database failed', { error: error.message });
    }

    try {
      // Check Redis queue
      const count = await navQueue.count();
      health.checks.redis = { status: 'ok', queueDepth: count };
    } catch (error) {
      health.success = false;
      health.status = 'degraded';
      health.checks.redis = { status: 'error', message: error.message };
      logger.error('Health check: redis failed', { error: error.message });
    }

    const statusCode = health.success ? 200 : 503;
    return reply.status(statusCode).send(health);
  });
}

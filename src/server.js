import app from './app.js';
import { config } from './config/env.js';
import logger from './config/logger.js';
import { initializeWorker } from './queue/worker.js';
import { initializeScheduler, stopScheduler } from './scheduler/navScheduler.js';
import prisma from './db/prisma.js';

let server;
let worker;

/**
 * Health check: verify database and Redis connectivity
 */
async function healthCheck() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.debug('Database health check: OK');
    return { database: 'ok' };
  } catch (error) {
    logger.error('Database health check failed', { error: error.message });
    return { database: 'error', message: error.message };
  }
}

/**
 * Initialize server and worker
 */
async function start() {
  try {
    logger.info('Starting MF Backend Server', {
      environment: config.server.nodeEnv,
      port: config.server.port
    });

    // Health check before starting
    const health = await healthCheck();
    if (health.database !== 'ok') {
      throw new Error('Database connection failed on startup');
    }
    logger.info('Health check passed');

    // Initialize BullMQ worker
    logger.info('Initializing BullMQ worker...');
    worker = await initializeWorker();
    logger.info('BullMQ worker initialized successfully');

    // Initialize cron scheduler
    logger.info('Initializing cron scheduler...');
    initializeScheduler();
    logger.info('Cron scheduler initialized successfully');

    // Start Fastify server
    server = await app.listen({ 
      port: config.server.port, 
      host: config.server.host 
    });
    
    logger.info(`Server listening on ${config.server.host}:${config.server.port}`);
  } catch (error) {
    logger.error('Failed to start server', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

/**
 * Graceful shutdown handler
 */
async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down gracefully...`);

  try {
    if (server) {
      await server.close();
      logger.info('Fastify server closed');
    }

    stopScheduler();

    if (worker) {
      await worker.close();
      logger.info('BullMQ worker closed');
    }

    await prisma.$disconnect();
    logger.info('Database connection closed');

    logger.info('Shutdown complete');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown', { error: error.message });
    process.exit(1);
  }
}

// Handle shutdown signals
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Uncaught exception handler
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
  shutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', { reason, promise: promise.toString() });
  shutdown('UNHANDLED_REJECTION');
});

start();


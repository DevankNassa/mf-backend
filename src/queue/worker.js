import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { updateNav } from '../jobs/updateNav.js';
import { config } from '../config/env.js';
import logger from '../config/logger.js';

/**
 * Initialize the BullMQ worker for processing NAV update jobs
 */
export async function initializeWorker() {
  const connection = new IORedis(config.redis.url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false
  });

  const worker = new Worker('nav', async job => {
    logger.info(`Processing job ${job.id}`, {
      schemeCode: job.data.schemeCode,
      attempt: job.attemptsMade + 1
    });
    
    try {
      await updateNav(job.data.schemeCode);
      logger.info(`Job ${job.id} completed successfully`, { schemeCode: job.data.schemeCode });
    } catch (error) {
      logger.error(`Job ${job.id} failed`, {
        schemeCode: job.data.schemeCode,
        error: error.message,
        stack: error.stack
      });
      throw error; // Re-throw for BullMQ to handle retries
    }
  }, { 
    connection,
    concurrency: 5,
    settings: {
      maxStalledCount: 2,
      stalledInterval: 5000,
      removeOnComplete: { age: 3600 }, // Keep completed jobs for 1 hour
      removeOnFail: { age: 86400 } // Keep failed jobs for 24 hours
    }
  });

  // Event listeners
  worker.on('completed', (job) => {
    logger.debug(`Worker: Job ${job.id} completed`);
  });

  worker.on('failed', (job, error) => {
    logger.warn(`Worker: Job ${job.id} failed after ${job.attemptsMade} attempts`, {
      error: error.message
    });
  });

  worker.on('error', (error) => {
    logger.error('Worker error', { error: error.message, stack: error.stack });
  });

  worker.on('ready', () => {
    logger.info('Worker ready and listening for jobs');
  });

  return worker;
}


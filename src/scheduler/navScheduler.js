import cron from 'node-cron';
import { navQueue } from '../queue/queue.js';
import prisma from '../db/prisma.js';
import logger from '../config/logger.js';
import { config } from '../config/env.js';

let scheduledJob = null;

/**
 * Initialize the cron scheduler for daily NAV updates
 */
export function initializeScheduler() {
  const cronTime = config.scheduler.cronTime;

  logger.info(`Initializing cron scheduler: ${cronTime}`);

  scheduledJob = cron.schedule(cronTime, async () => {
    await runScheduledUpdate();
  });

  logger.info('Cron scheduler initialized successfully');
}

/**
 * Run scheduled NAV update for all schemes
 */
async function runScheduledUpdate() {
  logger.info('Running scheduled NAV update for all schemes');

  try {
    // Fetch all schemes
    const schemes = await prisma.scheme.findMany({
      select: { schemeCode: true }
    });

    if (schemes.length === 0) {
      logger.warn('No schemes found for scheduled update. Run seed first.');
      return;
    }

    logger.info(`Queuing updates for ${schemes.length} schemes`);

    let queuedCount = 0;
    const errors = [];

    // Queue update for each scheme
    for (const scheme of schemes) {
      try {
        await navQueue.add('update', { schemeCode: scheme.schemeCode }, {
          priority: 1,
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 }
        });
        queuedCount++;
      } catch (error) {
        logger.error(`Failed to queue update for scheme ${scheme.schemeCode}`, {
          error: error.message
        });
        errors.push(scheme.schemeCode);
      }
    }

    logger.info(`Scheduled update complete: ${queuedCount} queued, ${errors.length} failed`);

    if (errors.length > 0) {
      logger.warn('Some schemes failed to queue:', { schemes: errors });
    }
  } catch (error) {
    logger.error('Scheduled update failed', { error: error.message, stack: error.stack });
  }
}

/**
 * Manually trigger an update (for testing)
 */
export async function triggerManualUpdate() {
  logger.info('Manual update triggered');
  await runScheduledUpdate();
}

/**
 * Stop the scheduler
 */
export function stopScheduler() {
  if (scheduledJob) {
    scheduledJob.stop();
    logger.info('Cron scheduler stopped');
  }
}

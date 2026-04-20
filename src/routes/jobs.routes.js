import { navQueue } from '../queue/queue.js';
import logger from '../config/logger.js';

export default async function (fastify) {
  /**
   * POST /api/v1/jobs/update/:schemeCode
   * Queue a manual NAV update for a scheme
   */
  fastify.post('/update/:schemeCode', async (req, reply) => {
    try {
      const code = parseInt(req.params.schemeCode);

      // Validate input
      if (isNaN(code) || code <= 0) {
        return reply.status(400).send({
          success: false,
          error: 'Invalid schemeCode. Must be a positive number.'
        });
      }

      logger.info(`Queuing manual NAV update for scheme ${code}`);

      const job = await navQueue.add('update', { schemeCode: code }, {
        priority: 1,
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 }
      });

      logger.info(`Job queued successfully for scheme ${code}`, { jobId: job.id });

      return reply.status(202).send({
        success: true,
        message: 'NAV update queued successfully',
        jobId: job.id,
        schemeCode: code
      });
    } catch (error) {
      logger.error('Error queuing NAV update', {
        schemeCode: req.params.schemeCode,
        error: error.message
      });

      return reply.status(500).send({
        success: false,
        error: 'Failed to queue NAV update'
      });
    }
  });

  /**
   * POST /api/v1/jobs/update-all
   * Queue NAV updates for all schemes
   */
  fastify.post('/update-all', async (req, reply) => {
    try {
      logger.info('Queuing NAV updates for all schemes');

      const schemes = await navQueue.client.smembers('schemes');
      
      if (schemes.length === 0) {
        return reply.status(400).send({
          success: false,
          error: 'No schemes found. Run seed first.'
        });
      }

      const jobs = [];
      for (const schemeCode of schemes) {
        const code = parseInt(schemeCode);
        const job = await navQueue.add('update', { schemeCode: code }, {
          priority: 1,
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 }
        });
        jobs.push(job.id);
      }

      logger.info(`Queued ${jobs.length} jobs for all schemes`);

      return reply.status(202).send({
        success: true,
        message: 'NAV updates queued for all schemes',
        jobCount: jobs.length,
        jobIds: jobs
      });
    } catch (error) {
      logger.error('Error queuing all NAV updates', { error: error.message });

      return reply.status(500).send({
        success: false,
        error: 'Failed to queue NAV updates for all schemes'
      });
    }
  });

  /**
   * GET /api/v1/jobs/status/:jobId
   * Get job status
   */
  fastify.get('/status/:jobId', async (req, reply) => {
    try {
      const job = await navQueue.getJob(req.params.jobId);

      if (!job) {
        return reply.status(404).send({
          success: false,
          error: 'Job not found',
          jobId: req.params.jobId
        });
      }

      const state = await job.getState();
      const progress = job.progress();

      return reply.status(200).send({
        success: true,
        jobId: job.id,
        state,
        progress,
        data: job.data,
        attemptsMade: job.attemptsMade,
        attempts: job.opts.attempts,
        failedReason: job.failedReason,
        stacktrace: job.stacktrace,
        createdAt: job.createdAt,
        finishedOn: job.finishedOn
      });
    } catch (error) {
      logger.error('Error fetching job status', {
        jobId: req.params.jobId,
        error: error.message
      });

      return reply.status(500).send({
        success: false,
        error: 'Failed to fetch job status'
      });
    }
  });

  /**
   * GET /api/v1/jobs/queue-stats
   * Get queue statistics
   */
  fastify.get('/queue-stats', async (req, reply) => {
    try {
      const counts = await navQueue.getCountsData();

      return reply.status(200).send({
        success: true,
        stats: {
          active: counts.active,
          completed: counts.completed,
          failed: counts.failed,
          delayed: counts.delayed,
          waiting: counts.waiting,
          paused: counts.paused
        }
      });
    } catch (error) {
      logger.error('Error fetching queue stats', { error: error.message });

      return reply.status(500).send({
        success: false,
        error: 'Failed to fetch queue statistics'
      });
    }
  });
}

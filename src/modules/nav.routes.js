import prisma from '../db/prisma.js';
import logger from '../config/logger.js';

export default async function (fastify) {
  /**
   * GET /api/v1/nav/:schemeCode
   * Get NAV history for a scheme
   */
  fastify.get('/:schemeCode', async (req, reply) => {
    try {
      const code = parseInt(req.params.schemeCode);

      // Validate input
      if (isNaN(code) || code <= 0) {
        return reply.status(400).send({
          success: false,
          error: 'Invalid schemeCode. Must be a positive number.'
        });
      }

      logger.debug(`Fetching NAV history for scheme ${code}`);

      const records = await prisma.navHistory.findMany({
        where: { schemeCode: code },
        orderBy: { date: 'asc' },
        select: {
          date: true,
          nav: true,
          schemeCode: true
        }
      });

      if (records.length === 0) {
        logger.info(`No NAV records found for scheme ${code}`);
        return reply.status(404).send({
          success: false,
          error: 'No NAV history found for this scheme.',
          schemeCode: code
        });
      }

      logger.debug(`Found ${records.length} records for scheme ${code}`);

      return reply.status(200).send({
        success: true,
        schemeCode: code,
        records,
        count: records.length
      });
    } catch (error) {
      logger.error('Error fetching NAV history', {
        schemeCode: req.params.schemeCode,
        error: error.message
      });

      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching NAV history'
      });
    }
  });

  /**
   * GET /api/v1/nav/:schemeCode/latest
   * Get latest NAV for a scheme
   */
  fastify.get('/:schemeCode/latest', async (req, reply) => {
    try {
      const code = parseInt(req.params.schemeCode);

      // Validate input
      if (isNaN(code) || code <= 0) {
        return reply.status(400).send({
          success: false,
          error: 'Invalid schemeCode. Must be a positive number.'
        });
      }

      logger.debug(`Fetching latest NAV for scheme ${code}`);

      const latestNav = await prisma.latestNav.findUnique({
        where: { schemeCode: code },
        select: {
          schemeCode: true,
          date: true,
          nav: true
        }
      });

      if (!latestNav) {
        logger.info(`No latest NAV found for scheme ${code}`);
        return reply.status(404).send({
          success: false,
          error: 'No NAV data found for this scheme.',
          schemeCode: code
        });
      }

      logger.debug(`Found latest NAV for scheme ${code}: ${latestNav.nav}`);

      return reply.status(200).send({
        success: true,
        data: latestNav
      });
    } catch (error) {
      logger.error('Error fetching latest NAV', {
        schemeCode: req.params.schemeCode,
        error: error.message
      });

      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching latest NAV'
      });
    }
  });
};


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

  /**
   * GET /api/v1/nav/bulk
   * Get NAV history for multiple schemes
   */
  fastify.get('/bulk', async (req, reply) => {
    try {
      const { schemeCodes, limit = 365 } = req.query;

      if (!schemeCodes) {
        return reply.status(400).send({
          success: false,
          error: 'schemeCodes query parameter is required (comma-separated)'
        });
      }

      // Parse and validate scheme codes
      const codes = schemeCodes.split(',').map(code => {
        const parsed = parseInt(code.trim());
        if (isNaN(parsed) || parsed <= 0) {
          throw new Error(`Invalid scheme code: ${code}`);
        }
        return parsed;
      });

      if (codes.length === 0 || codes.length > 10) {
        return reply.status(400).send({
          success: false,
          error: 'Must provide 1-10 scheme codes'
        });
      }

      logger.debug(`Fetching bulk NAV data for schemes: ${codes.join(', ')}`);

      // Fetch NAV data for all schemes
      const results = {};
      const errors = [];

      for (const code of codes) {
        try {
          const records = await prisma.navHistory.findMany({
            where: { schemeCode: code },
            orderBy: { date: 'desc' },
            take: parseInt(limit),
            select: {
              date: true,
              nav: true,
              schemeCode: true
            }
          });

          if (records.length > 0) {
            // Reverse to get chronological order
            results[code] = records.reverse();
          } else {
            results[code] = [];
          }
        } catch (error) {
          logger.warn(`Error fetching NAV for scheme ${code}`, { error: error.message });
          errors.push({ schemeCode: code, error: error.message });
          results[code] = [];
        }
      }

      return reply.status(200).send({
        success: true,
        data: results,
        requestedSchemes: codes,
        errors: errors.length > 0 ? errors : undefined
      });
    } catch (error) {
      logger.error('Error fetching bulk NAV data', {
        schemeCodes: req.query.schemeCodes,
        error: error.message
      });

      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching bulk NAV data'
      });
    }
  });

  /**
   * GET /api/v1/nav/chart-data
   * Get NAV history formatted for chart display
   * Returns data aligned by dates across all schemes
   */
  fastify.get('/chart-data', async (req, reply) => {
    try {
      const { schemeCodes, limit = 365 } = req.query;

      if (!schemeCodes) {
        return reply.status(400).send({
          success: false,
          error: 'schemeCodes query parameter is required (comma-separated)'
        });
      }

      // Parse and validate scheme codes
      const codes = schemeCodes.split(',').map(code => {
        const parsed = parseInt(code.trim());
        if (isNaN(parsed) || parsed <= 0) {
          throw new Error(`Invalid scheme code: ${code}`);
        }
        return parsed;
      });

      if (codes.length === 0 || codes.length > 10) {
        return reply.status(400).send({
          success: false,
          error: 'Must provide 1-10 scheme codes'
        });
      }

      logger.debug(`Fetching chart data for schemes: ${codes.join(', ')}`);

      // Fetch NAV data for all schemes
      const schemeData = {};
      const allDates = new Set();

      for (const code of codes) {
        try {
          const records = await prisma.navHistory.findMany({
            where: { schemeCode: code },
            orderBy: { date: 'asc' },
            take: parseInt(limit),
            select: {
              date: true,
              nav: true,
              schemeCode: true
            }
          });

          schemeData[code] = records;
          records.forEach(r => allDates.add(r.date.toISOString().split('T')[0]));
        } catch (error) {
          logger.warn(`Error fetching chart data for scheme ${code}`, { error: error.message });
          schemeData[code] = [];
        }
      }

      // Create aligned data structure for charting
      const sortedDates = Array.from(allDates).sort();
      
      // Create a map for quick lookup
      const dateMap = {};
      for (const code of codes) {
        dateMap[code] = {};
        schemeData[code].forEach(record => {
          const dateStr = record.date.toISOString().split('T')[0];
          dateMap[code][dateStr] = record.nav;
        });
      }

      // Build aligned data
      const chartData = {
        dates: sortedDates,
        schemes: {}
      };

      for (const code of codes) {
        chartData.schemes[code] = sortedDates.map(date => dateMap[code][date] || null);
      }

      return reply.status(200).send({
        success: true,
        data: chartData,
        requestedSchemes: codes,
        totalDates: sortedDates.length
      });
    } catch (error) {
      logger.error('Error fetching chart data', {
        schemeCodes: req.query.schemeCodes,
        error: error.message
      });

      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching chart data'
      });
    }
  });

  /**
   * GET /api/v1/nav/bulk-latest
   * Get latest NAV for multiple schemes
   */
  fastify.get('/bulk-latest', async (req, reply) => {
    try {
      const { schemeCodes } = req.query;

      if (!schemeCodes) {
        return reply.status(400).send({
          success: false,
          error: 'schemeCodes query parameter is required (comma-separated)'
        });
      }

      // Parse and validate scheme codes
      const codes = schemeCodes.split(',').map(code => {
        const parsed = parseInt(code.trim());
        if (isNaN(parsed) || parsed <= 0) {
          throw new Error(`Invalid scheme code: ${code}`);
        }
        return parsed;
      });

      if (codes.length === 0 || codes.length > 20) {
        return reply.status(400).send({
          success: false,
          error: 'Must provide 1-20 scheme codes'
        });
      }

      logger.debug(`Fetching bulk latest NAV for schemes: ${codes.join(', ')}`);

      // Fetch latest NAV for all schemes
      const results = {};
      const errors = [];

      for (const code of codes) {
        try {
          const latestNav = await prisma.latestNav.findUnique({
            where: { schemeCode: code },
            select: {
              schemeCode: true,
              date: true,
              nav: true
            }
          });

          if (latestNav) {
            results[code] = latestNav;
          } else {
            results[code] = null;
          }
        } catch (error) {
          logger.warn(`Error fetching latest NAV for scheme ${code}`, { error: error.message });
          errors.push({ schemeCode: code, error: error.message });
          results[code] = null;
        }
      }

      return reply.status(200).send({
        success: true,
        data: results,
        requestedSchemes: codes,
        errors: errors.length > 0 ? errors : undefined
      });
    } catch (error) {
      logger.error('Error fetching bulk latest NAV', {
        schemeCodes: req.query.schemeCodes,
        error: error.message
      });

      return reply.status(500).send({
        success: false,
        error: 'Internal server error while fetching bulk latest NAV'
      });
    }
  });
}


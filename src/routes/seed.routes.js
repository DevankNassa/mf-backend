import prisma from '../db/prisma.js';
import axios from 'axios';
import logger from '../config/logger.js';

const SCHEMES_API = 'https://api.mfapi.in/mf';

export default async function (fastify) {
  /**
   * GET /api/v1/seed/schemes
   * Fetch and seed all schemes from the API
   */
  fastify.get('/schemes', async (req, reply) => {
    try {
      logger.info('Starting scheme discovery from API');

      const res = await axios.get(`${SCHEMES_API}/`, { timeout: 30000 });

      if (!res.data || res.data.length === 0) {
        return reply.status(400).send({
          success: false,
          error: 'No schemes found in API response'
        });
      }

      logger.info(`Fetched ${res.data.length} schemes from API`);

      const schemes = res.data.map(scheme => ({
        schemeCode: parseInt(scheme.schemeCode),
        name: scheme.schemeName
      }));

      let createdCount = 0;
      let updatedCount = 0;

      // Upsert all schemes
      for (const scheme of schemes) {
        try {
          const result = await prisma.scheme.upsert({
            where: { schemeCode: scheme.schemeCode },
            update: { name: scheme.name },
            create: {
              schemeCode: scheme.schemeCode,
              name: scheme.name
            }
          });

          if (result.id) {
            createdCount++;
          } else {
            updatedCount++;
          }
        } catch (error) {
          logger.warn(`Failed to upsert scheme ${scheme.schemeCode}`, { error: error.message });
        }
      }

      logger.info(`Scheme seeding complete: ${createdCount} created, ${updatedCount} updated`);

      return reply.status(200).send({
        success: true,
        message: 'Schemes seeded successfully',
        stats: {
          total: schemes.length,
          created: createdCount,
          updated: updatedCount
        }
      });
    } catch (error) {
      logger.error('Error fetching schemes from API', { error: error.message });

      return reply.status(500).send({
        success: false,
        error: 'Failed to fetch schemes from API'
      });
    }
  });

  /**
   * GET /api/v1/seed/schemes/count
   * Get count of seeded schemes
   */
  fastify.get('/schemes/count', async (req, reply) => {
    try {
      const count = await prisma.scheme.count();

      return reply.status(200).send({
        success: true,
        schemeCount: count
      });
    } catch (error) {
      logger.error('Error counting schemes', { error: error.message });

      return reply.status(500).send({
        success: false,
        error: 'Failed to count schemes'
      });
    }
  });

  /**
   * GET /api/v1/seed/schemes/list
   * List all seeded schemes
   */
  fastify.get('/schemes/list', async (req, reply) => {
    try {
      // Support pagination and search
      const { page = 1, limit = 50, search } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { schemeCode: { equals: parseInt(search) || 0 } }
        ]
      } : {};

      const schemes = await prisma.scheme.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { schemeCode: 'asc' },
        select: {
          schemeCode: true,
          name: true
        }
      });

      const totalCount = await prisma.scheme.count({ where });

      return reply.status(200).send({
        success: true,
        schemes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalCount,
          pages: Math.ceil(totalCount / parseInt(limit))
        }
      });
    } catch (error) {
      logger.error('Error listing schemes', { error: error.message });

      return reply.status(500).send({
        success: false,
        error: 'Failed to list schemes'
      });
    }
  });

}

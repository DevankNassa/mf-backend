import { navQueue } from '../queue/queue.js';
import prisma from '../db/prisma.js';
import logger from '../config/logger.js';
import axios from 'axios';

const SCHEMES_API = 'https://api.mfapi.in/mf';

/**
 * Fetch available schemes from the API
 * Falls back to hardcoded list if API fails
 */
async function fetchSchemes() {
  try {
    logger.info('Fetching schemes from mfapi.in...');
    const res = await axios.get(`${SCHEMES_API}/`, { timeout: 10000 });
    if (res.data && res.data.length > 0) {
      logger.info(`Fetched ${res.data.length} schemes from API`);
      return res.data.map(scheme => ({
        schemeCode: parseInt(scheme.schemeCode),
        name: scheme.schemeName
      }));
    }
  } catch (error) {
    logger.warn('Failed to fetch schemes from API, using fallback list', { error: error.message });
  }

  // Fallback: hardcoded list of popular schemes
  logger.info('Using fallback scheme list');
  return [
    { schemeCode: 119528, name: 'SBI Bluechip Fund - Direct Plan' },
    { schemeCode: 120503, name: 'Mirae Asset Large Cap Fund - Direct Plan' }
  ];
}

/**
 * Seed database with schemes and queue initial updates
 */
async function main() {
  try {
    logger.info('Starting database seed...');

    // Fetch schemes
    const schemes = await fetchSchemes();
    logger.info(`Processing ${schemes.length} schemes`);

    // Create or update schemes in database
    let createdCount = 0;
    let updatedCount = 0;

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
          logger.debug(`Created scheme: ${scheme.schemeCode} - ${scheme.name}`);
        } else {
          updatedCount++;
        }
      } catch (error) {
        logger.error(`Failed to upsert scheme ${scheme.schemeCode}`, { error: error.message });
      }
    }

    logger.info(`Seed complete: ${createdCount} created, ${updatedCount} updated`);

    // Queue initial updates for all schemes
    logger.info('Queuing initial NAV updates...');
    let queuedCount = 0;

    for (const scheme of schemes) {
      try {
        await navQueue.add('update', { schemeCode: scheme.schemeCode }, {
          priority: 1,
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 }
        });
        queuedCount++;
      } catch (error) {
        logger.error(`Failed to queue update for ${scheme.schemeCode}`, { error: error.message });
      }
    }

    logger.info(`Queued ${queuedCount} initial updates`);
  } catch (error) {
    logger.error('Seed script failed', { error: error.message, stack: error.stack });
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();


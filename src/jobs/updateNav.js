import { fetchNav } from '../services/mfapi.js';
import prisma from '../db/prisma.js';
import logger from '../config/logger.js';

/**
 * Parse date from API format (DD-MM-YYYY) to ISO format
 * @param {string} dateStr - Date string in DD-MM-YYYY format
 * @returns {Date} - Parsed Date object
 */
function parseNavDate(dateStr) {
  if (typeof dateStr !== 'string' || !dateStr.match(/^\d{2}-\d{2}-\d{4}$/)) {
    throw new Error(`Invalid date format: ${dateStr}. Expected DD-MM-YYYY`);
  }

  const [day, month, year] = dateStr.split('-');
  const date = new Date(`${year}-${month}-${day}`);

  if (isNaN(date.getTime())) {
    throw new Error(`Failed to parse date: ${dateStr}`);
  }

  return date;
}

/**
 * Update NAV history and latest NAV for a given scheme
 * @param {number} schemeCode - The scheme code
 */
export async function updateNav(schemeCode) {
  // Input validation
  if (!schemeCode || typeof schemeCode !== 'number' || schemeCode <= 0) {
    throw new Error(`Invalid schemeCode: ${schemeCode}. Must be a positive number`);
  }

  logger.info(`Starting NAV update for scheme ${schemeCode}`);

  try {
    // Verify scheme exists in database
    const scheme = await prisma.scheme.findUnique({
      where: { schemeCode }
    });

    if (!scheme) {
      logger.warn(`Scheme ${schemeCode} not found in database. Skipping update.`);
      return; // Silently return - scheme not registered yet
    }

    // Fetch NAV data from API
    const data = await fetchNav(schemeCode);

    if (!data || data.length === 0) {
      logger.warn(`No NAV data returned for scheme ${schemeCode}`);
      return;
    }

    logger.debug(`Processing ${data.length} NAV records for scheme ${schemeCode}`);

    let createdCount = 0;
    let updatedCount = 0;
    const errors = [];

    // Process each NAV record
    for (const record of data) {
      try {
        // Validate record structure
        if (!record.date || !record.nav) {
          throw new Error('Missing required fields: date or nav');
        }

        // Parse and validate date
        let date;
        try {
          date = parseNavDate(record.date);
        } catch (dateError) {
          logger.warn(`Invalid date in NAV record for scheme ${schemeCode}`, {
            dateString: record.date,
            error: dateError.message
          });
          errors.push(`Invalid date: ${record.date}`);
          continue;
        }

        // Parse NAV value
        const navValue = parseFloat(record.nav);
        if (isNaN(navValue) || navValue <= 0) {
          throw new Error(`Invalid NAV value: ${record.nav}`);
        }

        // Upsert into NavHistory
        const historyResult = await prisma.navHistory.upsert({
          where: {
            schemeCode_date: { schemeCode, date }
          },
          update: {}, // Don't update, just skip if exists
          create: {
            schemeCode,
            date,
            nav: navValue
          }
        });

        if (historyResult.id) {
          createdCount++;
        } else {
          updatedCount++;
        }

        // Upsert into LatestNav (always update with latest date)
        await prisma.latestNav.upsert({
          where: { schemeCode },
          update: { date, nav: navValue },
          create: { schemeCode, date, nav: navValue }
        });
      } catch (recordError) {
        logger.error(`Error processing NAV record for scheme ${schemeCode}`, {
          record,
          error: recordError.message
        });
        errors.push(`Record error: ${recordError.message}`);
      }
    }

    logger.info(`NAV update complete for scheme ${schemeCode}`, {
      created: createdCount,
      updated: updatedCount,
      errors: errors.length > 0 ? errors : undefined
    });

    if (errors.length > 0 && createdCount === 0 && updatedCount === 0) {
      throw new Error(`Failed to process any NAV records: ${errors.join(', ')}`);
    }
  } catch (error) {
    logger.error(`NAV update failed for scheme ${schemeCode}`, {
      error: error.message,
      stack: error.stack
    });
    throw error; // Re-throw for job retry logic
  }
}

import axios from 'axios';
import axiosRetry from 'axios-retry';
import logger from '../config/logger.js';

// Configure axios with retry logic
const axiosInstance = axios.create({
  timeout: 10000 // 10 second timeout
});

axiosRetry(axiosInstance, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    // Retry on network errors or 5xx status codes
    return axiosRetry.isNetworkOrIdempotentRequestError(error) ||
           (error.response && error.response.status >= 500);
  }
});

export async function fetchNav(schemeCode) {
  try {
    logger.debug(`Fetching NAV data for scheme ${schemeCode}`);
    
    const res = await axiosInstance.get(`https://api.mfapi.in/mf/${schemeCode}`);
    
    // Validate response structure
    if (!res.data || !res.data.data || !Array.isArray(res.data.data)) {
      throw new Error('Invalid response structure from mfapi: missing data array');
    }

    if (res.data.data.length === 0) {
      logger.warn(`No NAV data returned for scheme ${schemeCode}`);
      return [];
    }

    logger.debug(`Fetched ${res.data.data.length} NAV records for scheme ${schemeCode}`);
    return res.data.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    const statusCode = error.response?.status;

    if (statusCode === 404) {
      logger.warn(`Scheme ${schemeCode} not found in API (404)`, { statusCode });
      return []; // Not an error, scheme might not exist
    }

    if (error.code === 'ECONNABORTED') {
      throw new Error(`API request timeout for scheme ${schemeCode}`);
    }

    logger.error(`Failed to fetch NAV for scheme ${schemeCode}`, {
      statusCode,
      errorMessage,
      retries: error.config?.retryCount || 0
    });

    throw new Error(`Failed to fetch NAV data for scheme ${schemeCode}: ${errorMessage}`);
  }
}

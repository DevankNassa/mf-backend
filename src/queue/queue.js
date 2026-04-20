import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { config } from '../config/env.js';

const connection = new IORedis(config.redis.url, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false
});

export const navQueue = new Queue('nav', { connection });


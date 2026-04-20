import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis();
export const navQueue = new Queue('nav', { connection });

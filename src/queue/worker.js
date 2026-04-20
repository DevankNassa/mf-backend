import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { updateNav } from '../jobs/updateNav.js';

const connection = new IORedis();

new Worker('nav', async job => {
  await updateNav(job.data.schemeCode);
}, { connection, concurrency: 5 });

import dotenv from 'dotenv';

dotenv.config();

export const config = {
  database: {
    url: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/mf_db'
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },
  server: {
    port: parseInt(process.env.PORT || '3000'),
    host: process.env.HOST || '0.0.0.0',
    nodeEnv: process.env.NODE_ENV || 'development'
  },
  scheduler: {
    cronTime: process.env.CRON_TIME || '0 9 * * *' // 9 AM daily
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info'
  }
};

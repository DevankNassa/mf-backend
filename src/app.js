import Fastify from 'fastify';
import navRoutes from './modules/nav.routes.js';
import healthRoutes from './routes/health.routes.js';
import jobsRoutes from './routes/jobs.routes.js';
import seedRoutes from './routes/seed.routes.js';

const app = Fastify({ logger: true });

// Register routes
app.register(healthRoutes, { prefix: '/api/v1/health' });
app.register(navRoutes, { prefix: '/api/v1/nav' });
app.register(jobsRoutes, { prefix: '/api/v1/jobs' });
app.register(seedRoutes, { prefix: '/api/v1/seed' });

// Root route
app.get('/', async (req, reply) => {
  return {
    message: 'MF Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/api/v1/health',
      nav: '/api/v1/nav',
      jobs: '/api/v1/jobs',
      seed: '/api/v1/seed'
    }
  };
});

export default app;

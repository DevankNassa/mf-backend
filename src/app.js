import Fastify from 'fastify';
import navRoutes from './modules/nav.routes.js';

const app = Fastify({ logger: true });
app.register(navRoutes, { prefix: '/api/v1/nav' });

export default app;
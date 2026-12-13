import { Router } from 'express';
import { requireDatabase } from '../middleware/database.middleware.js';
import { createAiRouter } from './ai.routes.js';
import applicationRouter from './application.routes.js';
import { createAuthRouter } from './auth.routes.js';
import dashboardRouter from './dashboard.routes.js';
import healthRouter from './health.routes.js';
import interviewRouter from './interview.routes.js';
import { createProfileRouter } from './profile.routes.js';
import { createApiLimiter } from '../middleware/rateLimit.middleware.js';

// Route order matters: health is first so it still works when the database is down.
// Every route after requireDatabase needs MongoDB.
export function createApiRouter(config) {
  const api = Router();
  api.use(createApiLimiter(config.apiRateLimitMax ?? 1000));
  api.use(healthRouter);
  api.use(requireDatabase);
  api.use('/auth', createAuthRouter(config));
  api.use(createAiRouter(config));
  api.use('/applications', applicationRouter);
  api.use('/interviews', interviewRouter);
  api.use('/dashboard', dashboardRouter);
  api.use('/profile', createProfileRouter(config));
  return api;
}

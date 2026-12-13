import { Router } from 'express';
import * as ai from '../controllers/ai.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { createAiLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { aiGenerateRules, copilotRules, importJobRules } from '../validators/ai.validator.js';
import { mongoIdParam } from '../validators/common.validator.js';

// Mounted at /api. Status lives at /api/ai/status; insights hang off an application.
export function createAiRouter(config) {
  const router = Router();
  const limiter = createAiLimiter(config.aiRateLimitMax ?? 20);

  router.get('/ai/status', requireAuth, ai.getAiStatus);
  router.get('/applications/:id/ai', requireAuth, mongoIdParam('id'), validate, ai.listInsights);
  router.post(
    '/applications/:id/ai/:tool',
    requireAuth,
    mongoIdParam('id'),
    aiGenerateRules,
    validate,
    limiter,
    ai.generateInsight
  );
  // Agents. They share the same hourly AI limit as the insights above.
  router.post('/ai/import-job', requireAuth, importJobRules, validate, limiter, ai.importJob);
  router.post('/ai/copilot', requireAuth, copilotRules, validate, limiter, ai.copilot);
  return router;
}

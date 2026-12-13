import { Router } from 'express';
import { login, logout, me, register } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { createLoginLimiter, createRegisterLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { loginRules, registerRules } from '../validators/auth.validator.js';

// The limiter is built from the config of this app, so each app instance has its own counters.
export function createAuthRouter(config) {
  const router = Router();
  const loginLimiter = createLoginLimiter(config.loginRateLimitMax);
  const registerLimiter = createRegisterLimiter(config.registerRateLimitMax ?? 20);

  router.post('/register', registerLimiter, registerRules, validate, register);
  router.post('/login', loginLimiter, loginRules, validate, login);
  router.post('/logout', logout);
  router.get('/me', requireAuth, me);

  return router;
}

import { Router } from 'express';
import * as profile from '../controllers/profile.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { createPasswordCheckLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  changePasswordRules,
  deleteAccountRules,
  profileUpdatePasswordField,
  profileUpdateRules,
} from '../validators/profile.validator.js';

// Every route that checks the current password shares one limiter, so it cannot be used to guess passwords.
export function createProfileRouter(config) {
  const router = Router();
  const passwordLimiter = createPasswordCheckLimiter(config.loginRateLimitMax ?? 10);

  router.use(requireAuth);

  router.get('/', profile.getProfile);
  router.patch('/', passwordLimiter, profileUpdateRules, profileUpdatePasswordField, validate, profile.updateProfile);
  router.patch('/password', passwordLimiter, changePasswordRules, validate, profile.changePassword);
  router.post('/sessions/revoke', profile.signOutOtherDevices);
  router.get('/export', profile.exportData);
  router.delete('/', passwordLimiter, deleteAccountRules, validate, profile.deleteAccount);

  return router;
}

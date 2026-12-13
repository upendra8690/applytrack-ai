import { Router } from 'express';
import * as dashboard from '../controllers/dashboard.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { trendsQuery } from '../validators/dashboard.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/summary', dashboard.getSummary);
router.get('/trends', trendsQuery, validate, dashboard.getTrends);

export default router;

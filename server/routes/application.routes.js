import { Router } from 'express';
import * as applications from '../controllers/application.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { mongoIdParam } from '../validators/common.validator.js';
import {
  applicationCreateRules,
  applicationUpdateRules,
  listApplicationsQuery,
} from '../validators/application.validator.js';

const router = Router();

// Every application route needs a signed-in user.
router.use(requireAuth);

router.get('/', listApplicationsQuery, validate, applications.listApplications);
router.get('/export.csv', applications.exportApplications);
router.post('/', applicationCreateRules, validate, applications.createApplication);
router.get('/:id/match', mongoIdParam('id'), validate, applications.getApplicationMatch);
router.get('/:id', mongoIdParam('id'), validate, applications.getApplication);
router.patch('/:id', mongoIdParam('id'), applicationUpdateRules, validate, applications.updateApplication);
router.delete('/:id', mongoIdParam('id'), validate, applications.deleteApplication);

export default router;

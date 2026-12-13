import { Router } from 'express';
import * as interviews from '../controllers/interview.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { mongoIdParam } from '../validators/common.validator.js';
import {
  interviewCreateRules,
  interviewUpdateRules,
  listInterviewsQuery,
} from '../validators/interview.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', listInterviewsQuery, validate, interviews.listInterviews);
router.get('/calendar.ics', interviews.exportCalendar);
router.post('/', interviewCreateRules, validate, interviews.createInterview);
router.patch('/:id', mongoIdParam('id'), interviewUpdateRules, validate, interviews.updateInterview);
router.delete('/:id', mongoIdParam('id'), validate, interviews.deleteInterview);

export default router;

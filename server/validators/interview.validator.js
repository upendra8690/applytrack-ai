import { body, query } from 'express-validator';
import { INTERVIEW_OUTCOMES, INTERVIEW_TYPES } from '../utils/constants.js';
import { optionalEnum, optionalText, optionalUrl } from './common.validator.js';

function interviewRules(partial) {
  const required = (chain) => (partial ? chain.optional() : chain);
  return [
    required(body('application').isMongoId().withMessage('Select a valid application')),
    required(body('scheduledAt').isISO8601().withMessage('Enter a valid interview date and time')),
    optionalEnum('interviewType', INTERVIEW_TYPES, 'Interview type'),
    optionalEnum('outcome', INTERVIEW_OUTCOMES, 'Outcome'),
    optionalText('prepNotes', 'Preparation notes', 5000),
    optionalUrl('meetingLink', 'Meeting link'),
  ];
}

export const interviewCreateRules = interviewRules(false);
export const interviewUpdateRules = interviewRules(true);

export const listInterviewsQuery = [
  query('upcoming').optional({ values: 'falsy' }).isIn(['true', 'false']).withMessage('upcoming must be true or false'),
];

import { body, query } from 'express-validator';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  MAX_PAGE_SIZE,
  SALARY_CURRENCIES,
  SORT_OPTIONS,
} from '../utils/constants.js';
import { optionalEnum, optionalObject, optionalText, optionalUrl, requiredText } from './common.validator.js';

// "partial" is true for PATCH, where every field is optional.
function applicationRules(partial) {
  return [
    requiredText('companyName', 'Company name', 120, partial),
    requiredText('jobTitle', 'Job title', 120, partial),
    optionalText('jobDescription', 'Job description', 5000),
    optionalText('location', 'Location', 120),
    optionalEnum('employmentType', EMPLOYMENT_TYPES, 'Employment type'),
    optionalEnum('status', APPLICATION_STATUSES, 'Status'),
    body('appliedDate').optional({ values: 'null' }).isISO8601().withMessage('Applied date must be a valid date'),
    optionalObject('salary', 'Salary'),
    body('salary.min')
      .optional({ values: 'null' })
      .isFloat({ min: 0 }).withMessage('Minimum salary must be 0 or more')
      .toFloat(),
    body('salary.max')
      .optional({ values: 'null' })
      .isFloat({ min: 0 }).withMessage('Maximum salary must be 0 or more')
      .toFloat()
      .custom((max, { req }) => {
        const min = req.body.salary?.min;
        if (min != null && max != null && Number(max) < Number(min)) {
          throw new Error('Maximum salary must be at least the minimum salary');
        }
        return true;
      }),
    optionalEnum('salary.currency', SALARY_CURRENCIES, 'Salary currency'),
    optionalObject('recruiter', 'Recruiter details'),
    optionalText('recruiter.name', 'Recruiter name', 120),
    body('recruiter.email')
      .optional({ values: 'falsy' })
      .isEmail().withMessage('Recruiter email is not valid').bail()
      .isLength({ max: 254 }).withMessage('Recruiter email must be 254 characters or fewer'),
    optionalText('recruiter.phone', 'Recruiter phone', 30),
    optionalUrl('jobUrl', 'Job posting URL'),
  ];
}

export const applicationCreateRules = applicationRules(false);
export const applicationUpdateRules = applicationRules(true);

// Query-string rules. The controller reads these values, so they are checked here and never trimmed.
export const listApplicationsQuery = [
  query('page').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('page must be a whole number of 1 or more'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: MAX_PAGE_SIZE })
    .withMessage(`limit must be between 1 and ${MAX_PAGE_SIZE}`),
  query('status').optional({ values: 'falsy' }).isIn(APPLICATION_STATUSES).withMessage('status must be one of the six application statuses'),
  query('sort').optional({ values: 'falsy' }).isIn(SORT_OPTIONS).withMessage('sort must be newest or oldest'),
  query('search').optional({ values: 'falsy' }).isLength({ max: 100 }).withMessage('search must be 100 characters or fewer'),
  query('location').optional({ values: 'falsy' }).isLength({ max: 100 }).withMessage('location must be 100 characters or fewer'),
];

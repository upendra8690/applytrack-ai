import { query } from 'express-validator';
import { TREND_PERIODS } from '../utils/constants.js';
import { isValidTimeZone } from './common.validator.js';

export const trendsQuery = [
  query('period').optional({ values: 'falsy' }).isIn(TREND_PERIODS).withMessage('period must be weekly or monthly'),
  query('tz')
    .optional({ values: 'falsy' })
    .custom((value) => {
      if (!isValidTimeZone(value)) throw new Error('tz must be a valid time zone, such as Asia/Kolkata');
      return true;
    }),
];

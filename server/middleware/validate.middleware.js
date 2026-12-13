import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

// Runs after the validator rules. If any rule failed, it stops the request with a 400
// that lists each problem by field name.
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array({ onlyFirstError: true }).map((issue) => ({
    field: issue.path,
    message: issue.msg,
  }));
  return next(new AppError(400, 'Validation failed', details));
}

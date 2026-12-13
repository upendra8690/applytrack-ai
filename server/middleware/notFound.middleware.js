import { AppError } from '../utils/AppError.js';

// Runs when no route matched, so unknown URLs get the same JSON error shape as everything else.
export function notFound(req, res, next) {
  next(new AppError(404, 'Route not found'));
}

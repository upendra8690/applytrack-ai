import { isDatabaseConnected } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

// Stops data requests with a clear 503 while MongoDB is unavailable. Without this check,
// Mongoose would queue each request and the user would wait for a timeout.
export function requireDatabase(req, res, next) {
  if (isDatabaseConnected()) return next();
  return next(new AppError(503, 'The database is unavailable right now. Please try again shortly.'));
}

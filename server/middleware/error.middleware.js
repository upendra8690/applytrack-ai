import { AppError } from '../utils/AppError.js';

// The one place that turns errors into responses. Every response has the same shape:
// { error: { message, details? } }. Internal details are logged on the server and never sent to the client.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: { message: err.message, ...(err.details ? { details: err.details } : {}) },
    });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body must be valid JSON' } });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'Request body is too large. The limit is 100 kB.' } });
  }
  if (err.expose && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: { message: 'The request could not be processed' } });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: { message: 'A record with this value already exists' } });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: { message: 'Invalid identifier' } });
  }
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((item) => ({ field: item.path, message: item.message }));
    return res.status(400).json({ error: { message: 'Validation failed', details } });
  }

  console.error('[unhandled error]', err);
  return res.status(500).json({ error: { message: 'Something went wrong on the server. Please try again.' } });
}

import { rateLimit } from 'express-rate-limit';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

// Slows down password guessing. Only failed attempts are counted (skipSuccessfulRequests),
// so a person who logs in correctly is never blocked.
export function createLoginLimiter(maxFailedAttempts) {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: maxFailedAttempts,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { error: { message: 'Too many failed login attempts. Please wait 15 minutes and try again.' } },
  });
}

const ONE_HOUR_MS = 60 * 60 * 1000;

// AI requests cost money, so each signed-in user gets a fixed number per hour.
// It runs after requireAuth, so the key is the user id rather than the IP address.
export function createAiLimiter(maxPerHour) {
  return rateLimit({
    windowMs: ONE_HOUR_MS,
    limit: maxPerHour,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => `user:${req.user.id}`,
    message: { error: { message: `You have used all ${maxPerHour} AI requests for this hour. Please try again later.` } },
  });
}

// Re-entering the current password (change password, change email, delete account). Only failed
// checks (4xx answers) count, per signed-in user, so guessing a stolen session's password is slow.
export function createPasswordCheckLimiter(maxFailedAttempts) {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: maxFailedAttempts,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `user:${req.user.id}`,
    message: { error: { message: 'Too many incorrect password attempts. Please wait 15 minutes and try again.' } },
  });
}

// New accounts per IP address per hour. Each registration hashes a password, which is deliberately slow,
// so unlimited sign-ups could be used to overload the server or fill the database.
export function createRegisterLimiter(maxPerHour) {
  return rateLimit({
    windowMs: ONE_HOUR_MS,
    limit: maxPerHour,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: { message: 'Too many accounts have been created from this network. Please try again later.' } },
  });
}

// A broad ceiling on all API requests per IP address, as a guard against floods and scraping.
// The default is far above what one person uses.
export function createApiLimiter(maxPer15Minutes) {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: maxPer15Minutes,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: { message: 'Too many requests. Please slow down and try again in a few minutes.' } },
  });
}

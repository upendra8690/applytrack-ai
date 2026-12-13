import mongoose from 'mongoose';
import RevokedToken from '../models/RevokedToken.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { bearerToken, verifyToken } from '../utils/jwt.js';

const SESSION_ENDED = 'Your session is invalid or has expired. Please log in again.';

// Checks the "Authorization: Bearer <token>" header. A token passes only when:
//  - its signature and expiry are valid,
//  - its user still exists (a deleted account's tokens stop working at once),
//  - its session version matches the user's (a password change signs out older tokens),
//  - it has not been signed out (revoked).
// On success it sets req.user.id, which controllers use to limit every query to that user's records,
// and req.auth with the token's id and expiry, which sign-out uses.
export async function requireAuth(req, res, next) {
  const token = bearerToken(req);
  if (!token) return next(new AppError(401, 'Authentication required. Please log in.'));

  let payload;
  try {
    payload = verifyToken(token, req.app.locals.config.jwtSecret);
  } catch {
    return next(new AppError(401, SESSION_ENDED));
  }
  if (!mongoose.isValidObjectId(payload.sub)) return next(new AppError(401, SESSION_ENDED));

  const [user, revoked] = await Promise.all([
    User.findById(payload.sub).select('+tokenVersion').lean(),
    payload.jti ? RevokedToken.exists({ jti: payload.jti }) : null,
  ]);
  if (!user || revoked || (user.tokenVersion ?? 0) !== (payload.ver ?? 0)) {
    return next(new AppError(401, SESSION_ENDED));
  }

  req.user = { id: payload.sub };
  req.auth = { jti: payload.jti, exp: payload.exp };
  return next();
}

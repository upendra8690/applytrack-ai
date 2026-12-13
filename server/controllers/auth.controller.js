import RevokedToken from '../models/RevokedToken.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { bearerToken, signToken, verifyToken } from '../utils/jwt.js';
import { comparePassword, hashPassword } from '../utils/password.js';

// Used when the email is unknown. Comparing against this hash makes the response take the same
// time as a real check, so timing cannot reveal which emails have accounts.
let timingHashPromise;
const timingHash = () => (timingHashPromise ??= hashPassword('timing-equaliser-password'));

export function sessionFor(user, config) {
  return {
    token: signToken(user.id, config.jwtSecret, config.jwtExpiresIn, user.tokenVersion ?? 0),
    user: user.toJSON(),
  };
}

// The validators already allow only a plain email string. "$eq" makes the query safe on its own too:
// even an object such as {"$ne": null} would be compared literally, never run as an operator.
const byEmail = (email) => ({ email: { $eq: String(email) } });

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await User.exists(byEmail(email))) {
    throw new AppError(409, 'An account with this email already exists');
  }
  const user = await User.create({ name, email, password: await hashPassword(password) });
  res.status(201).json(sessionFor(user, req.app.locals.config));
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne(byEmail(email)).select('+password +tokenVersion');
  const matches = await comparePassword(password, user ? user.password : await timingHash());
  if (!user || !matches) {
    throw new AppError(401, 'Invalid email or password');
  }
  res.json(sessionFor(user, req.app.locals.config));
}

// Signs out the token that made this request. The token's id is stored until the token would have
// expired, and the auth check refuses it from now on, so a copied token stops working too.
// It answers 204 even without a valid token, because the result for the browser is the same.
export async function logout(req, res) {
  const token = bearerToken(req);
  if (token) {
    try {
      const { jti, exp } = verifyToken(token, req.app.locals.config.jwtSecret);
      if (jti && exp) {
        await RevokedToken.updateOne(
          { jti },
          { $setOnInsert: { jti, expiresAt: new Date(exp * 1000) } },
          { upsert: true }
        );
      }
    } catch {
      // An invalid or expired token is already unusable, so there is nothing to revoke.
    }
  }
  res.status(204).end();
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new AppError(401, 'Your session is no longer valid. Please log in again.');
  }
  res.json({ user });
}

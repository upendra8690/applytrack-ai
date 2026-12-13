import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';

const ALGORITHM = 'HS256';

// The token carries the user id ("sub"), the user's session version ("ver") and a unique id ("jti").
// - jti lets one token be signed out on its own (see RevokedToken).
// - ver lets every older token be cancelled at once: changing the password or choosing
//   "sign out other devices" raises the user's version, and tokens with the old version stop working.
export function signToken(userId, secret, expiresIn, version = 0) {
  return jwt.sign({ sub: String(userId), ver: version }, secret, {
    algorithm: ALGORITHM,
    expiresIn,
    jwtid: randomUUID(),
  });
}

// Pinning the algorithm stops a forged token that claims the "none" algorithm from passing.
export function verifyToken(token, secret) {
  const payload = jwt.verify(token, secret, { algorithms: [ALGORITHM] });
  if (typeof payload !== 'object' || !payload.sub) {
    throw new Error('Token payload has no subject');
  }
  return payload;
}

// Reads "Authorization: Bearer <token>". Returns the token text, or null.
export function bearerToken(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

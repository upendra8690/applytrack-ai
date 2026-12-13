import bcrypt from 'bcrypt';

// 10 salt rounds is a common, sensible cost for this kind of app. Each extra round doubles the work.
const SALT_ROUNDS = 10;

export function hashPassword(plainText) {
  return bcrypt.hash(plainText, SALT_ROUNDS);
}

export function comparePassword(plainText, hash) {
  return bcrypt.compare(plainText, hash);
}

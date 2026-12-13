import { body } from 'express-validator';

const nameRule = () =>
  body('name')
    .isString().withMessage('Name is required').bail()
    .trim()
    .isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters');

const emailRule = () =>
  body('email')
    .isString().withMessage('Email is required').bail()
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Enter a valid email address').bail()
    .isLength({ max: 254 }).withMessage('Email must be 254 characters or fewer');

// Passwords that attackers try first. Each meets the letter-and-number rule, so it needs its own check.
const COMMON_PASSWORDS = new Set([
  'password1', 'password12', 'password123', 'passw0rd', 'passw0rd1', 'p4ssw0rd', 'qwerty123', 'qwerty12',
  'abc12345', 'abcd1234', 'a1b2c3d4', '1q2w3e4r', '1qaz2wsx', 'zaq12wsx', 'letmein1', 'welcome1',
  'welcome123', 'iloveyou1', 'admin123', 'admin1234', 'test1234', '12345678a', '123456789a', 'monkey123',
  'dragon123', 'sunshine1', 'football1', 'baseball1', 'princess1', 'trustno1', 'changeme1', 'india123',
]);

// bcrypt only reads the first 72 bytes. Letters such as "é" or emoji take more than one byte,
// so the limit is checked in bytes, not characters, or the end of a long password would be ignored.
const MAX_PASSWORD_BYTES = 72;

// Passwords are not trimmed, because spaces can be part of a password.
export function passwordRule(field = 'password', label = 'Password') {
  return body(field)
    .isString().withMessage(`${label} is required`).bail()
    .isLength({ min: 8 }).withMessage(`${label} must be at least 8 characters`).bail()
    .custom((value) => {
      if (Buffer.byteLength(value, 'utf8') > MAX_PASSWORD_BYTES) {
        throw new Error(`${label} is too long. Use at most 72 characters (fewer if it has accents or emoji)`);
      }
      return true;
    }).bail()
    .matches(/[A-Za-z]/).withMessage(`${label} must include at least one letter`)
    .matches(/\d/).withMessage(`${label} must include at least one number`)
    .custom((value) => {
      if (COMMON_PASSWORDS.has(value.toLowerCase())) {
        throw new Error(`${label} is too common and easy to guess. Choose a less predictable one`);
      }
      return true;
    });
}

export const registerRules = [nameRule(), emailRule(), passwordRule()];

// The login check does not explain which part was wrong, so an attacker cannot learn which emails have accounts.
export const loginRules = [
  emailRule(),
  body('password').isString().withMessage('Password is required').bail().notEmpty().withMessage('Password is required'),
];

import { body, param } from 'express-validator';

export const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

export function isValidTimeZone(zone) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

export const mongoIdParam = (name) => param(name).isMongoId().withMessage('Invalid identifier');

// A required string. When "partial" is true (PATCH), the field may be left out, but if it is sent it must not be blank.
export function requiredText(field, label, max, partial = false) {
  const chain = partial ? body(field).optional() : body(field);
  return chain
    .isString().withMessage(`${label} is required`).bail()
    .trim()
    .notEmpty().withMessage(`${label} is required`).bail()
    .isLength({ max }).withMessage(`${label} must be ${max} characters or fewer`);
}

// An optional string. An empty value or null is allowed.
export function optionalText(field, label, max) {
  return body(field)
    .optional({ values: 'null' })
    .isString().withMessage(`${label} must be text`).bail()
    .trim()
    .isLength({ max }).withMessage(`${label} must be ${max} characters or fewer`);
}

// An optional web link. Only http and https are accepted, so "javascript:" links are refused.
export function optionalUrl(field, label) {
  return body(field)
    .optional({ values: 'falsy' })
    .isString().withMessage(`${label} must be text`).bail()
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
    .withMessage(`${label} must be a full http or https link`).bail()
    .isLength({ max: 500 }).withMessage(`${label} must be 500 characters or fewer`);
}

export function optionalEnum(field, allowed, label) {
  return body(field)
    .optional({ values: 'null' })
    .isIn(allowed).withMessage(`${label} must be one of: ${allowed.join(', ')}`);
}

export function optionalObject(field, label) {
  return body(field)
    .optional({ values: 'null' })
    .custom((value) => {
      if (!isPlainObject(value)) throw new Error(`${label} must be an object`);
      return true;
    });
}

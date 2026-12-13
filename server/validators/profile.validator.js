import { body } from 'express-validator';
import { passwordRule } from './auth.validator.js';
import { optionalText, optionalUrl } from './common.validator.js';

export const profileUpdateRules = [
  body('name')
    .optional()
    .isString().withMessage('Name must be text').bail()
    .trim()
    .isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .optional()
    .isString().withMessage('Email must be text').bail()
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Enter a valid email address').bail()
    .isLength({ max: 254 }).withMessage('Email must be 254 characters or fewer'),
  optionalText('education', 'Education', 200),
  body('skills').optional().isArray({ max: 30 }).withMessage('Skills must be a list of up to 30 items'),
  body('skills.*')
    .isString().withMessage('Each skill must be text').bail()
    .trim()
    .isLength({ min: 1, max: 40 }).withMessage('Each skill must be between 1 and 40 characters'),
  optionalUrl('resumeUrl', 'Resume URL'),
  body('preferredRoles').optional().isArray({ max: 10 }).withMessage('Preferred roles must be a list of up to 10 items'),
  body('preferredRoles.*')
    .isString().withMessage('Each preferred role must be text').bail()
    .trim()
    .isLength({ min: 1, max: 80 }).withMessage('Each preferred role must be between 1 and 80 characters'),
];

// Only checked for type and length here; the controller compares it with the stored hash.
const currentPasswordRule = (field, required) => {
  const chain = required ? body(field) : body(field).optional();
  return chain
    .isString().withMessage('Enter your current password').bail()
    .isLength({ min: 1, max: 200 }).withMessage('Enter your current password');
};

export const profileUpdatePasswordField = currentPasswordRule('currentPassword', false);
export const changePasswordRules = [currentPasswordRule('currentPassword', true), passwordRule('newPassword', 'New password')];
export const deleteAccountRules = [currentPasswordRule('password', true)];

import { body, param } from 'express-validator';
import { AI_TOOLS } from '../utils/constants.js';
import { isValidTimeZone, optionalText } from './common.validator.js';

export const aiToolParam = param('tool').isIn(AI_TOOLS).withMessage(`tool must be one of: ${AI_TOOLS.join(', ')}`);
export const aiGenerateRules = [aiToolParam, optionalText('instructions', 'Instructions', 500)];

// Exactly one of "url" (an http or https link) or "text" (a pasted posting).
export const importJobRules = [
  body('url')
    .optional({ values: 'falsy' })
    .isString().withMessage('Link must be text').bail()
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Enter a full http or https link to the job posting').bail()
    .isLength({ max: 1000 }).withMessage('Link must be 1000 characters or fewer'),
  body('text')
    .optional({ values: 'falsy' })
    .isString().withMessage('Text must be text').bail()
    .trim()
    .isLength({ min: 40, max: 20000 }).withMessage('Paste between 40 and 20,000 characters of the job posting'),
  body().custom((value) => {
    const hasUrl = Boolean(value?.url?.trim?.());
    const hasText = Boolean(value?.text?.trim?.());
    if (hasUrl === hasText) throw new Error('Send either a link or the posting text, not both');
    return true;
  }),
];

const MAX_TURNS = 20;
const MAX_CHARS = 4000;
const MAX_TOTAL = 24000;

export const copilotRules = [
  body('messages')
    .isArray({ min: 1, max: MAX_TURNS }).withMessage(`messages must be a list of 1 to ${MAX_TURNS} turns`).bail()
    .custom((messages) => {
      let total = 0;
      for (const message of messages) {
        if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
          throw new Error('Each message needs a role of user or assistant and text content');
        }
        const length = message.content.trim().length;
        if (length === 0 || length > MAX_CHARS) throw new Error(`Each message must be 1 to ${MAX_CHARS} characters`);
        total += length;
      }
      if (total > MAX_TOTAL) throw new Error('This conversation is too long. Start a new chat.');
      if (messages[0].role !== 'user' || messages.at(-1).role !== 'user') {
        throw new Error('The conversation must start and end with a message from you');
      }
      return true;
    }),
  body('timeZone')
    .optional({ values: 'falsy' })
    .custom((zone) => {
      if (typeof zone !== 'string' || !isValidTimeZone(zone)) throw new Error('timeZone must be a valid time zone');
      return true;
    }),
];

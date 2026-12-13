import { param } from 'express-validator';
import { AI_TOOLS } from '../utils/constants.js';
import { optionalText } from './common.validator.js';

export const aiToolParam = param('tool').isIn(AI_TOOLS).withMessage(`tool must be one of: ${AI_TOOLS.join(', ')}`);
export const aiGenerateRules = [aiToolParam, optionalText('instructions', 'Instructions', 500)];

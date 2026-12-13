import Anthropic from '@anthropic-ai/sdk';
import { AppError } from './AppError.js';

// Settings and helpers shared by every AI feature (insights, job import, copilot).

export const DEFAULT_AI_MODEL = 'claude-opus-5-5';

// If a safety classifier declines, the API retries on a suitable fallback model in the same call.
export const FALLBACK_PARAMS = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };

export const NOT_CONFIGURED = 'AI features are not set up on this server. Add ANTHROPIC_API_KEY to enable them.';

// Most specific first. Details are logged on the server; the client gets a short, safe message.
export function toAppError(error) {
  if (error instanceof AppError) return error;
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    console.error('[ai] the Anthropic API key was rejected:', error.message);
    return new AppError(503, 'AI features are misconfigured on this server. Please tell the administrator.');
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new AppError(429, 'The AI service is busy. Please wait a minute and try again.');
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new AppError(502, 'The AI service could not be reached. Please try again.');
  }
  if (error instanceof Anthropic.APIError) {
    console.error(`[ai] API error ${error.status}:`, error.message);
    return new AppError(502, 'The AI service returned an error. Please try again.');
  }
  return error;
}

// All text blocks of a final message, joined.
export function textOf(message) {
  return (message?.content ?? [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim();
}

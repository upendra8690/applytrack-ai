import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadConfig } from '../../config/env.js';

const GOOD_ENV = { MONGODB_URI: 'mongodb://localhost:27017/applytrack', JWT_SECRET: 'x'.repeat(40) };

describe('loadConfig (configuration checks)', () => {
  it('names every missing required variable', () => {
    assert.throws(() => loadConfig({}), /MONGODB_URI, JWT_SECRET/);
  });

  it('rejects a JWT secret shorter than 32 characters', () => {
    assert.throws(() => loadConfig({ ...GOOD_ENV, JWT_SECRET: 'short' }), /at least 32 characters/);
  });

  it('applies defaults and removes the trailing slash from CLIENT_URL', () => {
    const config = loadConfig({ ...GOOD_ENV, CLIENT_URL: 'https://example.vercel.app/' });
    assert.equal(config.port, 5000);
    assert.equal(config.jwtExpiresIn, '1d');
    assert.equal(config.clientUrl, 'https://example.vercel.app');
    assert.equal(config.loginRateLimitMax, 10);
  });

  it('rejects a port that is not a number', () => {
    assert.throws(() => loadConfig({ ...GOOD_ENV, PORT: 'abc' }), /PORT must be/);
  });

  it('returns a frozen object so no code can change settings at runtime', () => {
    assert.equal(Object.isFrozen(loadConfig(GOOD_ENV)), true);
  });
});

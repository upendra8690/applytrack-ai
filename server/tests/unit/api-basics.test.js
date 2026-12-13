import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../app.js';
import { testConfig } from '../helpers/fixtures.js';

// These tests use the full application stack (security headers, CORS, body parsing, error handling),
// but they never need a database.
const app = createApp(testConfig);

describe('HTTP basics (no database needed)', () => {
  it('returns a JSON 404 for an unknown path', async () => {
    const response = await request(app).get('/no-such-page');
    assert.equal(response.status, 404);
    assert.equal(response.body.error.message, 'Route not found');
  });

  it('rejects malformed JSON with a 400 and a clear message', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    assert.equal(response.status, 400);
    assert.equal(response.body.error.message, 'Request body must be valid JSON');
  });

  it('rejects a body larger than 100 kB with a 413', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ email: 'a'.repeat(200 * 1024) }));
    assert.equal(response.status, 413);
  });

  it('allows only the configured frontend origin (CORS)', async () => {
    // The server always names the one allowed origin. The browser then refuses any other origin,
    // because that origin does not match the header. The server never echoes an unknown origin back.
    const allowed = await request(app).get('/api/health').set('Origin', testConfig.clientUrl);
    assert.equal(allowed.headers['access-control-allow-origin'], testConfig.clientUrl);

    const blocked = await request(app).get('/api/health').set('Origin', 'https://unknown.example');
    assert.notEqual(blocked.headers['access-control-allow-origin'], 'https://unknown.example');
    assert.equal(blocked.headers['access-control-allow-origin'], testConfig.clientUrl);
  });

  it('sends security headers and hides the framework name', async () => {
    const response = await request(app).get('/api/health');
    assert.equal(response.headers['x-content-type-options'], 'nosniff');
    assert.equal(response.headers['x-powered-by'], undefined);
  });
});

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../app.js';
import { signToken } from '../../utils/jwt.js';
import { authHeader, registerUser, testConfig } from '../helpers/fixtures.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
  hasTestDatabase,
  SKIP_REASON,
} from '../helpers/database.js';

describe('Invalid API requests (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
  let app;
  let user;

  before(async () => {
    await connectTestDatabase();
    app = createApp(testConfig);
  });
  beforeEach(async () => {
    await clearDatabase();
    user = await registerUser(app);
  });
  after(disconnectTestDatabase);

  it('area 11: rejects malformed JSON with 400', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name": ');
    assert.equal(response.status, 400);
    assert.equal(response.body.error.message, 'Request body must be valid JSON');
  });

  it('area 11: rejects an invalid record id with 400', async () => {
    const response = await request(app).get('/api/applications/not-an-id').set(authHeader(user.token));
    assert.equal(response.status, 400);
    assert.equal(response.body.error.message, 'Validation failed');
    assert.equal(response.body.error.details[0].field, 'id');
  });

  it('area 11: returns field-level errors for a bad registration', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: 'short' });
    assert.equal(response.status, 400);
    const fields = response.body.error.details.map((detail) => detail.field);
    assert.deepEqual(fields.sort(), ['email', 'name', 'password']);
  });

  it('area 11: rejects a value of the wrong type', async () => {
    const response = await request(app)
      .post('/api/applications')
      .set(authHeader(user.token))
      .send({ companyName: 123, jobTitle: 'Engineer' });
    assert.equal(response.status, 400);
    assert.equal(response.body.error.details[0].field, 'companyName');
  });

  it('area 11: rejects invalid query parameters', async () => {
    const list = (query) => request(app).get('/api/applications').query(query).set(authHeader(user.token));
    assert.equal((await list({ limit: '500' })).status, 400);
    assert.equal((await list({ status: 'Ghosted' })).status, 400);
    assert.equal((await request(app).get('/api/dashboard/trends?tz=Mars/Olympus').set(authHeader(user.token))).status, 400);
  });

  it('area 11: returns 401 with no token, and with a token signed by a different secret', async () => {
    const noToken = await request(app).get('/api/applications');
    assert.equal(noToken.status, 401);

    const forged = signToken(user.user.id, 'a-different-secret-that-is-also-long-enough', '1h');
    const wrongSecret = await request(app).get('/api/applications').set(authHeader(forged));
    assert.equal(wrongSecret.status, 401);
  });

  it('area 11: returns a JSON 404 for an unknown API route', async () => {
    const response = await request(app).get('/api/no-such-resource').set(authHeader(user.token));
    assert.equal(response.status, 404);
    assert.equal(response.body.error.message, 'Route not found');
  });

  it('area 11: refuses a javascript: job link', async () => {
    const response = await request(app)
      .post('/api/applications')
      .set(authHeader(user.token))
      .send({ companyName: 'Acme', jobTitle: 'Engineer', jobUrl: 'javascript:alert(1)' });
    assert.equal(response.status, 400);
    assert.equal(response.body.error.details[0].field, 'jobUrl');
  });
});

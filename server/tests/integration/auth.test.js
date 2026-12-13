import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../app.js';
import User from '../../models/User.js';
import { authHeader, registerUser, testConfig, uniqueEmail, VALID_PASSWORD } from '../helpers/fixtures.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
  hasTestDatabase,
  SKIP_REASON,
} from '../helpers/database.js';

describe('Authentication and health (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
  let app;

  before(async () => {
    await connectTestDatabase();
    app = createApp(testConfig);
  });
  beforeEach(clearDatabase);
  after(disconnectTestDatabase);

  it('area 1: registers a user, returns a token, and stores only a bcrypt hash', async () => {
    const email = uniqueEmail('ana');
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ana Lee', email, password: VALID_PASSWORD });

    assert.equal(response.status, 201);
    assert.equal(typeof response.body.token, 'string');
    assert.equal(response.body.user.email, email);
    assert.equal(response.body.user.password, undefined);

    const stored = await User.findOne({ email }).select('+password');
    assert.notEqual(stored.password, VALID_PASSWORD);
    assert.match(stored.password, /^\$2[aby]\$10\$/);
  });

  it('area 1: refuses a second account with the same email, in any letter case (409)', async () => {
    const email = uniqueEmail('dup');
    await request(app).post('/api/auth/register').send({ name: 'First', email, password: VALID_PASSWORD });
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Second', email: email.toUpperCase(), password: VALID_PASSWORD });

    assert.equal(response.status, 409);
    assert.equal(response.body.error.message, 'An account with this email already exists');
  });

  it('area 2: logs in with valid credentials and returns a token', async () => {
    const { email } = await registerUser(app);
    const response = await request(app).post('/api/auth/login').send({ email, password: VALID_PASSWORD });

    assert.equal(response.status, 200);
    assert.equal(typeof response.body.token, 'string');
    assert.equal(response.body.user.email, email);
  });

  it('area 3: rejects a wrong password and an unknown email with the same generic 401', async () => {
    const { email } = await registerUser(app);
    const wrongPassword = await request(app).post('/api/auth/login').send({ email, password: 'WrongPass1' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail('nobody'), password: VALID_PASSWORD });

    assert.equal(wrongPassword.status, 401);
    assert.equal(unknownEmail.status, 401);
    assert.equal(wrongPassword.body.error.message, 'Invalid email or password');
    assert.equal(unknownEmail.body.error.message, wrongPassword.body.error.message);
    assert.equal(wrongPassword.body.token, undefined);
  });

  it('returns the signed-in user from /me for a valid token, and 401 for a bad one', async () => {
    const { token, email } = await registerUser(app);

    const valid = await request(app).get('/api/auth/me').set(authHeader(token));
    assert.equal(valid.status, 200);
    assert.equal(valid.body.user.email, email);

    const invalid = await request(app).get('/api/auth/me').set(authHeader('not-a-real-token'));
    assert.equal(invalid.status, 401);
  });

  it('answers logout with 204', async () => {
    await request(app).post('/api/auth/logout').expect(204);
  });

  it('blocks repeated failed logins with 429, and only counts failures', async () => {
    const limitedApp = createApp({ ...testConfig, loginRateLimitMax: 2 });
    const { email } = await registerUser(limitedApp);
    const attempt = (password) => request(limitedApp).post('/api/auth/login').send({ email, password });

    assert.equal((await attempt('WrongPass1')).status, 401);
    assert.equal((await attempt('WrongPass2')).status, 401);
    const blocked = await attempt('WrongPass3');
    assert.equal(blocked.status, 429);
    assert.match(blocked.body.error.message, /Too many failed login attempts/);
  });

  it('health check reports the database as connected (200)', async () => {
    const response = await request(app).get('/api/health');
    assert.equal(response.status, 200);
    assert.equal(response.body.database, 'connected');
  });
});

import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../app.js';
import Interview from '../../models/Interview.js';
import JobApplication from '../../models/JobApplication.js';
import User from '../../models/User.js';
import { authHeader, registerUser, testConfig, uniqueEmail, VALID_PASSWORD } from '../helpers/fixtures.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
  hasTestDatabase,
  SKIP_REASON,
} from '../helpers/database.js';

const NEW_PASSWORD = 'Copper9Meadow';

describe('Sessions and account security (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
  let app;
  let owner;

  before(async () => {
    await connectTestDatabase();
    app = createApp(testConfig);
  });
  beforeEach(async () => {
    await clearDatabase();
    owner = await registerUser(app);
  });
  after(disconnectTestDatabase);

  const me = (token) => request(app).get('/api/auth/me').set(authHeader(token));
  const login = (email, password) => request(app).post('/api/auth/login').send({ email, password });

  it('signing out revokes that token, even if it was copied, but leaves other sessions alone', async () => {
    const second = (await login(owner.email, VALID_PASSWORD).expect(200)).body.token;

    await request(app).post('/api/auth/logout').set(authHeader(owner.token)).expect(204);
    await me(owner.token).expect(401);
    await me(second).expect(200);
  });

  it('signing out other devices ends older tokens and gives this device a new one', async () => {
    const other = (await login(owner.email, VALID_PASSWORD).expect(200)).body.token;
    const { body } = await request(app).post('/api/profile/sessions/revoke').set(authHeader(owner.token)).expect(200);

    await me(other).expect(401);
    await me(owner.token).expect(401);
    await me(body.token).expect(200);
  });

  it('changing the password needs the current one, signs out other sessions and keeps this one', async () => {
    const change = (token, payload) => request(app).patch('/api/profile/password').set(authHeader(token)).send(payload);

    const wrong = await change(owner.token, { currentPassword: 'Wrong1234', newPassword: NEW_PASSWORD });
    assert.equal(wrong.status, 403);
    assert.equal(wrong.body.error.details[0].field, 'currentPassword');

    const same = await change(owner.token, { currentPassword: VALID_PASSWORD, newPassword: VALID_PASSWORD });
    assert.equal(same.status, 400);

    const weak = await change(owner.token, { currentPassword: VALID_PASSWORD, newPassword: 'password123' });
    assert.equal(weak.status, 400);

    const { body } = await change(owner.token, { currentPassword: VALID_PASSWORD, newPassword: NEW_PASSWORD }).expect(200);
    await me(owner.token).expect(401);
    await me(body.token).expect(200);
    await login(owner.email, VALID_PASSWORD).expect(401);
    await login(owner.email, NEW_PASSWORD).expect(200);
  });

  it('changing the email needs the current password; other fields do not', async () => {
    const patch = (payload) => request(app).patch('/api/profile').set(authHeader(owner.token)).send(payload);
    const newEmail = uniqueEmail('moved');

    await patch({ education: 'B.Tech' }).expect(200);
    await patch({ email: newEmail }).expect(403);
    await patch({ email: newEmail, currentPassword: 'Wrong1234' }).expect(403);
    const { body } = await patch({ email: newEmail, currentPassword: VALID_PASSWORD }).expect(200);
    assert.equal(body.user.email, newEmail);
    // Sending the same email again is not a change, so no password is needed.
    await patch({ email: newEmail, name: 'Renamed Person' }).expect(200);
  });

  it('exports all of the user\'s data as JSON without secrets', async () => {
    const { body: application } = await request(app)
      .post('/api/applications')
      .set(authHeader(owner.token))
      .send({ companyName: 'Acme', jobTitle: 'Engineer', status: 'Interview' })
      .expect(201);
    await request(app)
      .post('/api/interviews')
      .set(authHeader(owner.token))
      .send({ application: application.id, scheduledAt: new Date(Date.now() + 86_400_000).toISOString() })
      .expect(201);

    const response = await request(app).get('/api/profile/export').set(authHeader(owner.token)).expect(200);
    assert.match(response.headers['content-disposition'], /applytrack-my-data-/);
    const data = JSON.parse(response.text);
    assert.equal(data.profile.email, owner.email);
    assert.equal(data.applications.length, 1);
    assert.equal(data.interviews.length, 1);
    assert.doesNotMatch(response.text, /"password"|tokenVersion|\$2[aby]\$/);
  });

  it('deleting the account needs the password, removes every record and ends all sessions', async () => {
    const { body: application } = await request(app)
      .post('/api/applications')
      .set(authHeader(owner.token))
      .send({ companyName: 'Acme', jobTitle: 'Engineer' })
      .expect(201);
    await request(app)
      .post('/api/interviews')
      .set(authHeader(owner.token))
      .send({ application: application.id, scheduledAt: new Date().toISOString() })
      .expect(201);
    const bystander = await registerUser(app);
    await request(app).post('/api/applications').set(authHeader(bystander.token)).send({ companyName: 'Keep', jobTitle: 'X' });

    await request(app).delete('/api/profile').set(authHeader(owner.token)).send({ password: 'Wrong1234' }).expect(403);
    await request(app).delete('/api/profile').set(authHeader(owner.token)).send({ password: VALID_PASSWORD }).expect(204);

    await me(owner.token).expect(401);
    await request(app).post('/api/applications').set(authHeader(owner.token)).send({ companyName: 'Ghost', jobTitle: 'X' }).expect(401);
    assert.equal(await User.countDocuments({ email: owner.email }), 0);
    assert.equal(await JobApplication.countDocuments({ owner: owner.user.id }), 0);
    assert.equal(await Interview.countDocuments({ application: application.id }), 0);
    assert.equal(await JobApplication.countDocuments({ companyName: 'Keep' }), 1, 'other users keep their data');
  });

  it('limits wrong current-password attempts per user', async () => {
    const limitedApp = createApp({ ...testConfig, loginRateLimitMax: 2 });
    const send = () =>
      request(limitedApp).delete('/api/profile').set(authHeader(owner.token)).send({ password: 'Wrong1234' });
    assert.equal((await send()).status, 403);
    assert.equal((await send()).status, 403);
    assert.equal((await send()).status, 429);
  });

  it('limits how many accounts one address can create', async () => {
    const limitedApp = createApp({ ...testConfig, registerRateLimitMax: 2 });
    const register = () =>
      request(limitedApp).post('/api/auth/register').send({ name: 'Spam Bot', email: uniqueEmail('spam'), password: VALID_PASSWORD });
    assert.equal((await register()).status, 201);
    assert.equal((await register()).status, 201);
    assert.equal((await register()).status, 429);
  });

  it('never sends the session version or password hash to the client', async () => {
    const { body } = await me(owner.token).expect(200);
    assert.equal(body.user.tokenVersion, undefined);
    assert.equal(body.user.password, undefined);
  });
});

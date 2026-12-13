import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../app.js';
import { authHeader, registerUser, testConfig } from '../helpers/fixtures.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
  hasTestDatabase,
  SKIP_REASON,
} from '../helpers/database.js';

const DAY = 24 * 60 * 60 * 1000;

describe('Access control between users (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
  let app;
  let alice;
  let bob;
  let aliceApplicationId;
  let aliceInterviewId;

  before(async () => {
    await connectTestDatabase();
    app = createApp(testConfig);
  });
  beforeEach(async () => {
    await clearDatabase();
    alice = await registerUser(app, { name: 'Alice Owner' });
    bob = await registerUser(app, { name: 'Bob Other' });

    const application = await request(app)
      .post('/api/applications')
      .set(authHeader(alice.token))
      .send({ companyName: 'Alice Co', jobTitle: 'Engineer', status: 'Interview' });
    aliceApplicationId = application.body.id;

    const interview = await request(app)
      .post('/api/interviews')
      .set(authHeader(alice.token))
      .send({ application: aliceApplicationId, scheduledAt: new Date(Date.now() + DAY).toISOString() });
    aliceInterviewId = interview.body.id;
  });
  after(disconnectTestDatabase);

  it('area 10: another user cannot read, change or delete an application (404, not 403)', async () => {
    const asBob = authHeader(bob.token);
    const path = `/api/applications/${aliceApplicationId}`;

    assert.equal((await request(app).get(path).set(asBob)).status, 404);
    assert.equal((await request(app).patch(path).set(asBob).send({ companyName: 'Hacked' })).status, 404);
    assert.equal((await request(app).delete(path).set(asBob)).status, 404);

    // The owner's record must be untouched.
    const check = await request(app).get(path).set(authHeader(alice.token));
    assert.equal(check.status, 200);
    assert.equal(check.body.companyName, 'Alice Co');
  });

  it('area 10: another user sees none of the owner\'s applications, interviews, statistics or match scores', async () => {
    const asBob = authHeader(bob.token);

    const list = await request(app).get('/api/applications').set(asBob);
    assert.equal(list.body.pagination.total, 0);

    const interviews = await request(app).get('/api/interviews').set(asBob);
    assert.equal(interviews.body.data.length, 0);

    const dashboard = await request(app).get('/api/dashboard/summary').set(asBob);
    assert.equal(dashboard.body.totals.total, 0);
    assert.equal(dashboard.body.upcomingInterviews.length, 0);

    const match = await request(app).get(`/api/applications/${aliceApplicationId}/match`).set(asBob);
    assert.equal(match.status, 404);
  });

  it('area 10: another user cannot schedule, change or delete an interview on someone else\'s application', async () => {
    const asBob = authHeader(bob.token);

    const scheduleOnAlice = await request(app)
      .post('/api/interviews')
      .set(asBob)
      .send({ application: aliceApplicationId, scheduledAt: new Date(Date.now() + DAY).toISOString() });
    assert.equal(scheduleOnAlice.status, 404);
    assert.equal(scheduleOnAlice.body.error.message, 'Application not found');

    const patch = await request(app).patch(`/api/interviews/${aliceInterviewId}`).set(asBob).send({ outcome: 'Failed' });
    assert.equal(patch.status, 404);

    const remove = await request(app).delete(`/api/interviews/${aliceInterviewId}`).set(asBob);
    assert.equal(remove.status, 404);

    const stillThere = await request(app).get('/api/interviews').set(authHeader(alice.token));
    assert.equal(stillThere.body.data.length, 1);
    assert.equal(stillThere.body.data[0].outcome, 'Pending');
  });

  it('area 10: profiles are private to each account', async () => {
    const response = await request(app).get('/api/profile').set(authHeader(bob.token));
    assert.equal(response.body.user.email, bob.email);
    assert.notEqual(response.body.user.email, alice.email);
  });
});

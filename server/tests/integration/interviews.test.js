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

describe('Interview management (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
  let app;
  let owner;
  let applicationId;

  before(async () => {
    await connectTestDatabase();
    app = createApp(testConfig);
  });
  beforeEach(async () => {
    await clearDatabase();
    owner = await registerUser(app);
    const created = await request(app)
      .post('/api/applications')
      .set(authHeader(owner.token))
      .send({ companyName: 'Acme Corp', jobTitle: 'Backend Engineer', status: 'Interview' });
    applicationId = created.body.id;
  });
  after(disconnectTestDatabase);

  const scheduleInterview = (payload) =>
    request(app).post('/api/interviews').set(authHeader(owner.token)).send({ application: applicationId, ...payload });

  it('area 9: schedules an interview for an owned application and returns the application summary', async () => {
    const response = await scheduleInterview({
      scheduledAt: new Date(Date.now() + DAY).toISOString(),
      interviewType: 'Technical',
      prepNotes: 'Review joins and indexes',
      meetingLink: 'https://meet.example.test/abc',
    });

    assert.equal(response.status, 201);
    assert.equal(response.body.interviewType, 'Technical');
    assert.equal(response.body.outcome, 'Pending');
    assert.equal(response.body.application.companyName, 'Acme Corp');

    const list = await request(app).get('/api/interviews').set(authHeader(owner.token));
    assert.equal(list.body.data.length, 1);
  });

  it('area 9: lists only upcoming pending interviews when upcoming=true', async () => {
    await scheduleInterview({ scheduledAt: new Date(Date.now() - DAY).toISOString() });
    await scheduleInterview({ scheduledAt: new Date(Date.now() + DAY).toISOString() });

    const all = await request(app).get('/api/interviews').set(authHeader(owner.token));
    const upcoming = await request(app).get('/api/interviews?upcoming=true').set(authHeader(owner.token));

    assert.equal(all.body.data.length, 2);
    assert.equal(upcoming.body.data.length, 1);
    assert.ok(new Date(upcoming.body.data[0].scheduledAt) > new Date());
  });

  it('area 9: updates the outcome, then deletes the interview', async () => {
    const created = await scheduleInterview({ scheduledAt: new Date(Date.now() + DAY).toISOString() });

    const updated = await request(app)
      .patch(`/api/interviews/${created.body.id}`)
      .set(authHeader(owner.token))
      .send({ outcome: 'Passed' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.outcome, 'Passed');

    const removed = await request(app).delete(`/api/interviews/${created.body.id}`).set(authHeader(owner.token));
    assert.equal(removed.status, 204);

    const list = await request(app).get('/api/interviews').set(authHeader(owner.token));
    assert.equal(list.body.data.length, 0);
  });

  it('area 9: rejects a missing date and a malformed application id with field errors', async () => {
    const response = await request(app)
      .post('/api/interviews')
      .set(authHeader(owner.token))
      .send({ application: 'not-an-id', scheduledAt: 'tomorrow' });

    assert.equal(response.status, 400);
    const fields = response.body.error.details.map((detail) => detail.field);
    assert.ok(fields.includes('application'));
    assert.ok(fields.includes('scheduledAt'));
  });
});

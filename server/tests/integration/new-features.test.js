import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../app.js';
import AiInsight from '../../models/AiInsight.js';
import JobApplication from '../../models/JobApplication.js';
import { authHeader, registerUser, testConfig } from '../helpers/fixtures.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
  hasTestDatabase,
  SKIP_REASON,
} from '../helpers/database.js';

// A fake assistant, so these tests never call the real AI service.
const fakeAi = {
  enabled: true,
  model: 'claude-opus-5-5',
  calls: [],
  async run(tool, context) {
    this.calls.push({ tool, context });
    return { model: 'claude-opus-5-5', result: { tool, company: context.application.companyName } };
  },
};

describe('Status history, exports and AI insights (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
  let app;
  let owner;

  before(async () => {
    await connectTestDatabase();
    app = createApp({ ...testConfig, aiRateLimitMax: 3 }, { ai: fakeAi });
  });
  beforeEach(async () => {
    await clearDatabase();
    fakeAi.calls = [];
    owner = await registerUser(app);
  });
  after(disconnectTestDatabase);

  const auth = () => authHeader(owner.token);
  const create = (payload) => request(app).post('/api/applications').set(auth()).send(payload);

  it('records each status change once, and the dashboard rates use the history', async () => {
    const { body: created } = await create({ companyName: 'Acme', jobTitle: 'Engineer', status: 'Applied' });
    assert.deepEqual(created.statusHistory.map((entry) => entry.status), ['Applied']);

    await request(app).patch(`/api/applications/${created.id}`).set(auth()).send({ status: 'Interview' }).expect(200);
    await request(app).patch(`/api/applications/${created.id}`).set(auth()).send({ location: 'Remote' }).expect(200);
    const { body: rejected } = await request(app)
      .patch(`/api/applications/${created.id}`)
      .set(auth())
      .send({ status: 'Rejected' })
      .expect(200);
    assert.deepEqual(rejected.statusHistory.map((entry) => entry.status), ['Applied', 'Interview', 'Rejected']);

    const { body: summary } = await request(app).get('/api/dashboard/summary').set(auth()).expect(200);
    // Under the old rules a rejected application counted as never interviewed (0%). History makes it 100%.
    assert.equal(summary.rates.interviewConversionRate, 100);
    assert.equal(summary.funnel.find((row) => row.stage === 'Interview').count, 1);
  });

  it('ignores a statusHistory sent by the client', async () => {
    const { body } = await create({
      companyName: 'Acme',
      jobTitle: 'Engineer',
      status: 'Applied',
      statusHistory: [{ status: 'Offer', changedAt: '2020-01-01' }],
    });
    assert.deepEqual(body.statusHistory.map((entry) => entry.status), ['Applied']);
  });

  it('exports only the signed-in user\'s applications as CSV', async () => {
    await create({ companyName: 'Acme, Inc.', jobTitle: 'Engineer', status: 'Applied' });
    const other = await registerUser(app);
    await request(app).post('/api/applications').set(authHeader(other.token)).send({ companyName: 'Hidden Co', jobTitle: 'X' });

    const response = await request(app).get('/api/applications/export.csv').set(auth()).expect(200);
    assert.match(response.headers['content-type'], /text\/csv/);
    assert.match(response.headers['content-disposition'], /attachment; filename="?applytrack-applications-\d{4}-\d{2}-\d{2}\.csv/);
    assert.match(response.text, /"Acme, Inc\.",Engineer,Applied/);
    assert.doesNotMatch(response.text, /Hidden Co/);
  });

  it('exports pending interviews as an iCalendar file', async () => {
    const { body: application } = await create({ companyName: 'Acme', jobTitle: 'Engineer', status: 'Interview' });
    const future = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    await request(app)
      .post('/api/interviews')
      .set(auth())
      .send({ application: application.id, scheduledAt: future, interviewType: 'Technical', meetingLink: 'https://meet.test/abc' })
      .expect(201);

    const response = await request(app).get('/api/interviews/calendar.ics').set(auth()).expect(200);
    assert.match(response.headers['content-type'], /text\/calendar/);
    assert.match(response.text, /SUMMARY:Technical interview: Acme/);
    assert.match(response.text, /URL:https:\/\/meet\.test\/abc/);
  });

  it('requires sign-in for exports and AI routes', async () => {
    await request(app).get('/api/applications/export.csv').expect(401);
    await request(app).get('/api/interviews/calendar.ics').expect(401);
    await request(app).get('/api/ai/status').expect(401);
  });

  it('reports AI status, generates and saves an insight, and replaces it on the next run', async () => {
    const { body: status } = await request(app).get('/api/ai/status').set(auth()).expect(200);
    assert.deepEqual(status, { enabled: true, model: 'claude-opus-5-5' });

    const { body: application } = await create({ companyName: 'Acme', jobTitle: 'Engineer' });
    const first = await request(app).post(`/api/applications/${application.id}/ai/fit`).set(auth()).send({}).expect(201);
    assert.equal(first.body.tool, 'fit');
    assert.deepEqual(first.body.result, { tool: 'fit', company: 'Acme' });
    assert.equal(fakeAi.calls[0].context.profile.name, 'Test Person');

    await request(app).post(`/api/applications/${application.id}/ai/fit`).set(auth()).send({}).expect(201);
    assert.equal(await AiInsight.countDocuments({ application: application.id }), 1);

    const { body: saved } = await request(app).get(`/api/applications/${application.id}/ai`).set(auth()).expect(200);
    assert.deepEqual(Object.keys(saved.data), ['fit']);

    // Deleting the application removes its saved insights too.
    await request(app).delete(`/api/applications/${application.id}`).set(auth()).expect(204);
    assert.equal(await AiInsight.countDocuments({}), 0);
  });

  it('refuses unknown tools, other users\' applications and too many requests', async () => {
    const { body: application } = await create({ companyName: 'Acme', jobTitle: 'Engineer' });
    await request(app).post(`/api/applications/${application.id}/ai/horoscope`).set(auth()).send({}).expect(400);

    const other = await registerUser(app);
    await request(app).post(`/api/applications/${application.id}/ai/fit`).set(authHeader(other.token)).send({}).expect(404);

    // The limit in this app is 3 per hour per user. The 404 above was the other user's first request.
    for (let i = 0; i < 3; i += 1) {
      await request(app).post(`/api/applications/${application.id}/ai/cover-letter`).set(auth()).send({}).expect(201);
    }
    const limited = await request(app).post(`/api/applications/${application.id}/ai/cover-letter`).set(auth()).send({});
    assert.equal(limited.status, 429);
    assert.match(limited.body.error.message, /AI requests for this hour/);
  });
});

describe('Status history for records saved before history existed (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
  let app;
  let owner;

  before(async () => {
    await connectTestDatabase();
    app = createApp(testConfig, { ai: fakeAi });
  });
  beforeEach(async () => {
    await clearDatabase();
    owner = await registerUser(app);
  });
  after(disconnectTestDatabase);

  it('keeps the old status as the first entry when an older record first changes', async () => {
    const { body: created } = await request(app)
      .post('/api/applications')
      .set(authHeader(owner.token))
      .send({ companyName: 'Legacy', jobTitle: 'Engineer', status: 'Applied', appliedDate: '2026-11-01' });
    // Simulate a record from before this version: no history at all.
    await JobApplication.updateOne({ _id: created.id }, { $set: { statusHistory: [] } });

    const { body } = await request(app)
      .patch(`/api/applications/${created.id}`)
      .set(authHeader(owner.token))
      .send({ status: 'Interview' })
      .expect(200);
    assert.deepEqual(body.statusHistory.map((entry) => entry.status), ['Applied', 'Interview']);
    assert.equal(body.statusHistory[0].changedAt.slice(0, 10), '2026-11-01');
  });
});

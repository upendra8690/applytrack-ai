import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../app.js';
import Interview from '../../models/Interview.js';
import { authHeader, registerUser, testConfig } from '../helpers/fixtures.js';
import {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
  hasTestDatabase,
  SKIP_REASON,
} from '../helpers/database.js';

describe('Job applications (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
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

  const create = (payload, token = owner.token) =>
    request(app).post('/api/applications').set(authHeader(token)).send(payload);

  // Twelve applications with known names, places, statuses and dates, used by the search tests.
  async function seedBoard() {
    const rows = [
      { companyName: 'Acme Corp', jobTitle: 'Backend Engineer', location: 'Bengaluru', status: 'Applied', appliedDate: '2026-11-01' },
      { companyName: 'Globex', jobTitle: 'Frontend Developer', location: 'Remote', status: 'Interview', appliedDate: '2026-11-05' },
      { companyName: 'Acme Labs', jobTitle: 'Data Analyst', location: 'Bengaluru', status: 'Rejected', appliedDate: '2026-11-10' },
      ...Array.from({ length: 9 }, (_, i) => ({
        companyName: `Initech ${i + 1}`,
        jobTitle: 'QA Engineer',
        location: 'Pune',
        status: 'Applied',
        appliedDate: `2026-12-${String(i + 1).padStart(2, '0')}`,
      })),
    ];
    for (const row of rows) {
      const response = await create(row);
      assert.equal(response.status, 201);
    }
  }

  it('area 4: adds an application for the signed-in user with the expected defaults', async () => {
    const response = await create({
      companyName: 'Acme Corp',
      jobTitle: 'Backend Engineer',
      location: 'Bengaluru',
      salary: { min: 1200000, max: 1800000, currency: 'INR' },
      recruiter: { name: 'Riya', email: 'riya@acme.test', phone: '+91 98765 43210' },
      jobUrl: 'https://acme.test/jobs/1',
    });

    assert.equal(response.status, 201);
    assert.equal(response.body.owner, owner.user.id);
    assert.equal(response.body.status, 'Wishlist');
    assert.equal(response.body.appliedDate, null);
    assert.equal(response.body.employmentType, 'Full-time');
    assert.equal(response.body.salary.min, 1200000);
    assert.equal(response.body.recruiter.email, 'riya@acme.test');
    assert.equal(response.body.jobUrl, 'https://acme.test/jobs/1');
  });

  it('area 4: sets the applied date automatically when the status is past Wishlist', async () => {
    const response = await create({ companyName: 'Acme', jobTitle: 'QA', status: 'Applied' });
    assert.equal(response.status, 201);
    assert.ok(response.body.appliedDate);
  });

  it('area 4: ignores an owner value sent by the client', async () => {
    const other = await registerUser(app);
    const response = await create({ companyName: 'Acme', jobTitle: 'QA', owner: other.user.id });
    assert.equal(response.status, 201);
    assert.equal(response.body.owner, owner.user.id);
  });

  it('area 5: updates some fields with PATCH and keeps the others', async () => {
    const created = await create({
      companyName: 'Acme',
      jobTitle: 'Engineer',
      location: 'Pune',
      salary: { min: 500000, max: 900000, currency: 'INR' },
    });

    const response = await request(app)
      .patch(`/api/applications/${created.body.id}`)
      .set(authHeader(owner.token))
      .send({ status: 'Offer' });

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'Offer');
    assert.equal(response.body.companyName, 'Acme');
    assert.equal(response.body.location, 'Pune');
    assert.equal(response.body.salary.max, 900000);
    assert.ok(response.body.appliedDate, 'moving past Wishlist sets an applied date');
  });

  it('area 5: rejects an invalid update with 400 and leaves the record unchanged', async () => {
    const created = await create({ companyName: 'Acme', jobTitle: 'Engineer' });

    const response = await request(app)
      .patch(`/api/applications/${created.body.id}`)
      .set(authHeader(owner.token))
      .send({ companyName: '   ' });
    assert.equal(response.status, 400);
    assert.equal(response.body.error.details[0].field, 'companyName');

    const unchanged = await request(app).get(`/api/applications/${created.body.id}`).set(authHeader(owner.token));
    assert.equal(unchanged.body.companyName, 'Acme');
  });

  it('area 6: deletes an application and also deletes its interviews', async () => {
    const created = await create({ companyName: 'Acme', jobTitle: 'Engineer', status: 'Interview' });
    await Interview.create({ application: created.body.id, scheduledAt: new Date(Date.now() + 86400000) });

    const removed = await request(app).delete(`/api/applications/${created.body.id}`).set(authHeader(owner.token));
    assert.equal(removed.status, 204);

    const fetched = await request(app).get(`/api/applications/${created.body.id}`).set(authHeader(owner.token));
    assert.equal(fetched.status, 404);
    assert.equal(await Interview.countDocuments({ application: created.body.id }), 0);
  });

  it('area 7: searches company names and job titles, ignoring case', async () => {
    await seedBoard();
    const list = (query) => request(app).get('/api/applications').query(query).set(authHeader(owner.token));

    const byCompany = await list({ search: 'acme' });
    assert.equal(byCompany.body.pagination.total, 2);

    const byTitle = await list({ search: 'FRONTEND' });
    assert.equal(byTitle.body.pagination.total, 1);
    assert.equal(byTitle.body.data[0].companyName, 'Globex');
  });

  it('area 7: filters by status and location, and treats search text as plain text', async () => {
    await seedBoard();
    const list = (query) => request(app).get('/api/applications').query(query).set(authHeader(owner.token));

    assert.equal((await list({ status: 'Interview' })).body.pagination.total, 1);
    assert.equal((await list({ status: 'Applied' })).body.pagination.total, 10);
    assert.equal((await list({ location: 'bengaluru' })).body.pagination.total, 2);

    // A pattern such as ".*" must match nothing, because the search text is escaped.
    assert.equal((await list({ search: '.*' })).body.pagination.total, 0);
  });

  it('area 7: sorts by applied date and paginates', async () => {
    await seedBoard();
    const list = (query) => request(app).get('/api/applications').query(query).set(authHeader(owner.token));

    const oldest = await list({ sort: 'oldest', limit: 3 });
    assert.deepEqual(
      oldest.body.data.map((row) => row.companyName),
      ['Acme Corp', 'Globex', 'Acme Labs']
    );

    const newest = await list({ sort: 'newest', limit: 1 });
    assert.equal(newest.body.data[0].companyName, 'Initech 9');

    const firstPage = await list({ limit: 5, page: 1 });
    assert.equal(firstPage.body.data.length, 5);
    assert.deepEqual(firstPage.body.pagination, { page: 1, limit: 5, total: 12, totalPages: 3 });

    const lastPage = await list({ limit: 5, page: 3 });
    assert.equal(lastPage.body.data.length, 2);
  });

  it('scores the profile skills against the job description', async () => {
    await request(app)
      .patch('/api/profile')
      .set(authHeader(owner.token))
      .send({ skills: ['React', 'Node.js', 'Docker'] })
      .expect(200);

    const created = await create({
      companyName: 'Acme',
      jobTitle: 'Full-stack Developer',
      jobDescription: 'Build APIs with Node.js and React.',
    });
    const response = await request(app)
      .get(`/api/applications/${created.body.id}/match`)
      .set(authHeader(owner.token));

    assert.equal(response.status, 200);
    assert.equal(response.body.score, 67);
    assert.deepEqual(response.body.matchedSkills, ['React', 'Node.js']);
    assert.deepEqual(response.body.missingSkills, ['Docker']);
  });
});

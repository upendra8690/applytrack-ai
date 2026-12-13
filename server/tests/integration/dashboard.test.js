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

describe('Dashboard statistics (database)', { skip: hasTestDatabase ? false : SKIP_REASON }, () => {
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

  const create = (payload) => request(app).post('/api/applications').set(authHeader(owner.token)).send(payload);
  const summary = () => request(app).get('/api/dashboard/summary').set(authHeader(owner.token));

  it('area 8: shows zero totals and no rates for a new account, never sample numbers', async () => {
    const response = await summary();
    assert.equal(response.status, 200);
    assert.equal(response.body.totals.total, 0);
    assert.equal(response.body.rates.successRate, null);
    assert.equal(response.body.statusBreakdown.length, 6);
    assert.ok(response.body.statusBreakdown.every((row) => row.count === 0));
  });

  it('area 8: calculates totals, status counts, conversion rates and upcoming interviews from real records', async () => {
    const statuses = [
      'Wishlist', 'Wishlist',
      'Applied', 'Applied',
      'Assessment',
      'Interview', 'Interview',
      'Offer',
      'Rejected',
    ];
    const created = [];
    for (const [index, status] of statuses.entries()) {
      const response = await create({ companyName: `Company ${index}`, jobTitle: 'Engineer', status });
      assert.equal(response.status, 201);
      created.push(response.body);
    }

    // One future interview for one of the "Interview" applications.
    const interviewApplication = created.find((row) => row.status === 'Interview');
    await request(app)
      .post('/api/interviews')
      .set(authHeader(owner.token))
      .send({ application: interviewApplication.id, scheduledAt: new Date(Date.now() + DAY).toISOString() })
      .expect(201);

    const response = await summary();
    const { totals, rates, statusBreakdown, upcomingInterviews, recentActivity } = response.body;

    assert.equal(totals.total, 9);
    assert.equal(totals.applied, 7); // every status except Wishlist
    assert.equal(totals.offers, 1);
    assert.equal(totals.rejected, 1);
    assert.equal(totals.interviewsScheduled, 1);

    const countOf = (status) => statusBreakdown.find((row) => row.status === status).count;
    assert.equal(countOf('Wishlist'), 2);
    assert.equal(countOf('Interview'), 2);

    // Offers 1 of 7 applied = 14.3%. Interview or offer 3 of 7 = 42.9%. Offers 1 of 3 at that stage = 33.3%.
    assert.equal(rates.successRate, 14.3);
    assert.equal(rates.interviewConversionRate, 42.9);
    assert.equal(rates.offerConversionRate, 33.3);

    assert.equal(upcomingInterviews.length, 1);
    assert.equal(upcomingInterviews[0].application.companyName, interviewApplication.companyName);
    assert.ok(recentActivity.length <= 8);
  });

  it('area 8: returns weekly and monthly trends that count real applications', async () => {
    const today = new Date().toISOString();
    await create({ companyName: 'A', jobTitle: 'Engineer', status: 'Applied', appliedDate: today });
    await create({ companyName: 'B', jobTitle: 'Engineer', status: 'Applied', appliedDate: today });
    await create({ companyName: 'C', jobTitle: 'Engineer', status: 'Wishlist' });

    const weekly = await request(app).get('/api/dashboard/trends?period=weekly&tz=UTC').set(authHeader(owner.token));
    assert.equal(weekly.status, 200);
    assert.equal(weekly.body.points.length, 12);
    assert.equal(weekly.body.points.at(-1).count, 2);

    const monthly = await request(app)
      .get('/api/dashboard/trends?period=monthly&tz=Asia/Kolkata')
      .set(authHeader(owner.token));
    assert.equal(monthly.status, 200);
    assert.equal(monthly.body.timeZone, 'Asia/Kolkata');
    assert.equal(monthly.body.points.length, 12);
    assert.equal(monthly.body.points.at(-1).count, 2);
  });
});

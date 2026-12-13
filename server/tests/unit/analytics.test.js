import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bucketKey, buildTrend, computeRates, trendWindow } from '../../utils/analytics.js';

const NOW = new Date('2026-12-13T12:00:00Z'); // a Sunday

describe('weekly buckets start on Monday', () => {
  it('puts a Wednesday in the week that began on the previous Monday', () => {
    assert.equal(bucketKey(new Date('2026-12-09T10:00:00Z'), 'weekly', 'UTC'), '2026-12-07');
  });

  it('puts a Sunday in the week that began on the Monday six days earlier', () => {
    assert.equal(bucketKey(new Date('2026-12-06T12:00:00Z'), 'weekly', 'UTC'), '2026-11-30');
  });

  it('uses the time zone of the user, not the time zone of the server', () => {
    const instant = new Date('2026-12-06T23:30:00Z'); // still Sunday in UTC, already Monday in India
    assert.equal(bucketKey(instant, 'weekly', 'UTC'), '2026-11-30');
    assert.equal(bucketKey(instant, 'weekly', 'Asia/Kolkata'), '2026-12-07');
  });
});

describe('buildTrend', () => {
  it('returns twelve weekly points, oldest first, with zeros for empty weeks', () => {
    const points = buildTrend([], { period: 'weekly', timeZone: 'UTC', now: NOW });
    assert.equal(points.length, 12);
    assert.equal(points.at(-1).label, '2026-12-07');
    assert.ok(points.every((point) => point.count === 0));
  });

  it('counts each application in the right week', () => {
    const dates = ['2026-12-09T10:00:00Z', '2026-12-10T08:00:00Z', '2026-12-06T12:00:00Z'];
    const points = buildTrend(dates, { period: 'weekly', timeZone: 'UTC', now: NOW });
    assert.equal(points.at(-1).count, 2);
    assert.equal(points.at(-2).count, 1);
  });

  it('returns twelve monthly points that end with the current month', () => {
    const points = buildTrend([], { period: 'monthly', timeZone: 'UTC', now: NOW });
    assert.equal(points.length, 12);
    assert.equal(points[0].label, '2026-01');
    assert.equal(points.at(-1).label, '2026-12');
  });

  it('ignores dates older than the window', () => {
    const points = buildTrend(['2025-01-01T00:00:00Z'], { period: 'weekly', timeZone: 'UTC', now: NOW });
    assert.equal(points.reduce((sum, point) => sum + point.count, 0), 0);
  });
});

describe('trendWindow', () => {
  it('starts the database query early enough to include the first bucket', () => {
    const { keys, since } = trendWindow(NOW, 'weekly', 'UTC');
    assert.ok(since.getTime() <= Date.parse(`${keys[0]}T00:00:00Z`));
  });
});

describe('computeRates', () => {
  it('calculates success, interview and offer conversion, leaving Wishlist out', () => {
    const rates = computeRates({ Wishlist: 2, Applied: 4, Assessment: 1, Interview: 2, Offer: 1, Rejected: 2 });
    assert.deepEqual(rates, {
      appliedCount: 10,
      successRate: 10,
      interviewConversionRate: 30,
      offerConversionRate: 33.3,
    });
  });

  it('returns null rates when there is nothing to divide by', () => {
    const rates = computeRates({ Wishlist: 3, Applied: 0, Assessment: 0, Interview: 0, Offer: 0, Rejected: 0 });
    assert.equal(rates.successRate, null);
    assert.equal(rates.interviewConversionRate, null);
    assert.equal(rates.offerConversionRate, null);
  });
});

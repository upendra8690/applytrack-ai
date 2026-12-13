import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeFunnel } from '../../utils/analytics.js';
import { csvCell, toCsv } from '../../utils/csv.js';
import { escapeIcalText, icalDate, toIcal } from '../../utils/ical.js';

const history = (...statuses) => statuses.map((status) => ({ status, changedAt: new Date() }));

describe('computeFunnel (exact rates from status history)', () => {
  it('counts an application that reached Interview and was then rejected as interviewed', () => {
    const result = computeFunnel([
      { status: 'Rejected', statusHistory: history('Applied', 'Interview', 'Rejected') },
      { status: 'Applied', statusHistory: history('Applied') },
    ]);
    assert.equal(result.appliedCount, 2);
    assert.equal(result.interviewConversionRate, 50);
    assert.equal(result.successRate, 0);
    assert.equal(result.offerConversionRate, 0);
  });

  it('counts every earlier stage for an application that skipped straight to Offer', () => {
    const result = computeFunnel([{ status: 'Offer', statusHistory: history('Wishlist', 'Offer') }]);
    assert.deepEqual(result.funnel, [
      { stage: 'Applied', count: 1 },
      { stage: 'Assessment', count: 1 },
      { stage: 'Interview', count: 1 },
      { stage: 'Offer', count: 1 },
    ]);
    assert.equal(result.successRate, 100);
  });

  it('leaves out Wishlist-only records and falls back to the current status when there is no history', () => {
    const result = computeFunnel([
      { status: 'Wishlist', statusHistory: history('Wishlist') },
      { status: 'Interview' }, // a record saved before history existed
    ]);
    assert.equal(result.appliedCount, 1);
    assert.equal(result.interviewConversionRate, 100);
  });

  it('returns null rates when nothing has been applied for', () => {
    const result = computeFunnel([]);
    assert.equal(result.successRate, null);
    assert.equal(result.offerConversionRate, null);
  });
});

describe('CSV export', () => {
  it('quotes commas, quotes and line breaks', () => {
    assert.equal(csvCell('Acme, Inc.'), '"Acme, Inc."');
    assert.equal(csvCell('He said "hi"'), '"He said ""hi"""');
    assert.equal(csvCell('two\nlines'), '"two\nlines"');
    assert.equal(csvCell(null), '');
  });

  it('neutralises values a spreadsheet would run as formulas', () => {
    assert.equal(csvCell('=HYPERLINK("http://evil")'), '"\'=HYPERLINK(""http://evil"")"');
    assert.equal(csvCell('+1 555'), "'+1 555");
    assert.equal(csvCell('@SUM(A1)'), "'@SUM(A1)");
  });

  it('writes a header row and one line per record, with a UTF-8 byte order mark', () => {
    const text = toCsv([{ a: 'x', b: 2 }], [
      { header: 'A', value: (row) => row.a },
      { header: 'B', value: (row) => row.b },
    ]);
    assert.equal(text, '\uFEFFA,B\r\nx,2\r\n');
  });
});

describe('iCalendar export', () => {
  it('formats dates in UTC and escapes text', () => {
    assert.equal(icalDate('2026-12-20T10:00:00.000Z'), '20261220T100000Z');
    assert.equal(escapeIcalText('a,b;c\nd\\e'), 'a\\,b\\;c\\nd\\\\e');
  });

  it('builds a calendar with one event, a one-hour end time and a reminder', () => {
    const text = toIcal(
      [{ uid: 'abc', start: '2026-12-20T10:00:00.000Z', title: 'Video interview: Acme', description: 'Prep' }],
      { now: new Date('2026-12-13T00:00:00Z') }
    );
    assert.match(text, /^BEGIN:VCALENDAR\r\n/);
    assert.match(text, /UID:abc@applytrack-ai/);
    assert.match(text, /DTSTART:20261220T100000Z/);
    assert.match(text, /DTEND:20261220T110000Z/);
    assert.match(text, /TRIGGER:-PT1H/);
    assert.match(text, /END:VCALENDAR\r\n$/);
  });

  it('folds lines longer than 75 octets', () => {
    const text = toIcal([{ uid: 'x', start: new Date(), title: 'T'.repeat(200) }]);
    for (const line of text.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line.length}`);
  });
});

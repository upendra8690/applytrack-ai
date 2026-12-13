// Pure functions for dashboard analytics. They take plain values and return plain values,
// so they can be unit-tested without a database.

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAY_NUMBER = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
const formatters = new Map();

// Calendar date and weekday of a moment, as seen in the user's time zone.
function localParts(date, timeZone) {
  if (!formatters.has(timeZone)) {
    formatters.set(
      timeZone,
      new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' })
    );
  }
  const parts = Object.fromEntries(formatters.get(timeZone).formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    isoWeekday: WEEKDAY_NUMBER[parts.weekday],
  };
}

// Counts whole days since 1970-01-01 for a calendar date. Using day numbers avoids time zone maths.
const dayNumber = (year, month, day) => Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
const dateKey = (dayNum) => new Date(dayNum * DAY_MS).toISOString().slice(0, 10);
const monthKey = (year, month) => `${year}-${String(month).padStart(2, '0')}`;

// The bucket a date belongs to: the Monday of its week (weekly) or its year and month (monthly).
export function bucketKey(date, period, timeZone = 'UTC') {
  const { year, month, day, isoWeekday } = localParts(date, timeZone);
  if (period === 'monthly') return monthKey(year, month);
  return dateKey(dayNumber(year, month, day) - (isoWeekday - 1));
}

// The list of bucket keys for the last `length` periods, oldest first, and the earliest moment that
// can fall into them. The database query uses "since" so it only reads the rows it needs.
export function trendWindow(now, period, timeZone = 'UTC', length = 12) {
  const today = localParts(now, timeZone);
  let keys;
  if (period === 'monthly') {
    const base = today.year * 12 + (today.month - 1);
    keys = Array.from({ length }, (_, i) => {
      const index = base - (length - 1 - i);
      return monthKey(Math.floor(index / 12), (index % 12) + 1);
    });
  } else {
    const thisMonday = dayNumber(today.year, today.month, today.day) - (today.isoWeekday - 1);
    keys = Array.from({ length }, (_, i) => dateKey(thisMonday - 7 * (length - 1 - i)));
  }
  const firstDay = period === 'monthly' ? `${keys[0]}-01` : keys[0];
  const since = new Date(Date.parse(`${firstDay}T00:00:00Z`) - 2 * DAY_MS);
  return { keys, since };
}

// Counts applications per bucket. Buckets with no applications are included with a zero count,
// so the chart never skips a week or a month.
export function buildTrend(dates, { period = 'weekly', timeZone = 'UTC', now = new Date(), length = 12 } = {}) {
  const { keys } = trendWindow(now, period, timeZone, length);
  const counts = new Map(keys.map((key) => [key, 0]));
  for (const date of dates) {
    const key = bucketKey(new Date(date), period, timeZone);
    if (counts.has(key)) counts.set(key, counts.get(key) + 1);
  }
  return keys.map((key) => ({ label: key, count: counts.get(key) }));
}

// Percentages are null when the denominator is zero, so the UI shows a dash instead of a fake value.
function percent(part, whole) {
  return whole > 0 ? Math.round((part / whole) * 1000) / 10 : null;
}

// Definitions (also written in the README):
//  applied               = every application except Wishlist (it has an applied date)
//  successRate           = offers / applied
//  interviewConversion   = (interview stage or offer) / applied
//  offerConversion       = offers / (interview stage or offer)
// Each application stores only its current status, so these are approximations.
export function computeRates(counts) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const applied = total - (counts.Wishlist ?? 0);
  const offers = counts.Offer ?? 0;
  const interviewStage = (counts.Interview ?? 0) + offers;
  return {
    appliedCount: applied,
    successRate: percent(offers, applied),
    interviewConversionRate: percent(interviewStage, applied),
    offerConversionRate: percent(offers, interviewStage),
  };
}

// The forward stages of a search, in order. Wishlist comes before them and Rejected is an exit, not a stage.
export const FUNNEL_STAGES = ['Applied', 'Assessment', 'Interview', 'Offer'];

// Every status an application has ever had: its history plus its current status.
// Records created before history existed have only their current status, which keeps the old behaviour for them.
function reachedStatuses(application) {
  const reached = new Set((application.statusHistory ?? []).map((entry) => entry.status));
  if (application.status) reached.add(application.status);
  return reached;
}

// Exact conversion rates from status history. An application that reached Interview and was later
// rejected still counts as interviewed. A stage counts as reached when the application reached it
// or any later stage, so an application that went straight from Applied to Offer counts at every step.
//  applied               = reached any status other than Wishlist
//  successRate           = offers / applied
//  interviewConversion   = (reached Interview or Offer) / applied
//  offerConversion       = offers / (reached Interview or Offer)
export function computeFunnel(applications) {
  const stageCounts = Object.fromEntries(FUNNEL_STAGES.map((stage) => [stage, 0]));
  let applied = 0;

  for (const application of applications) {
    const reached = reachedStatuses(application);
    const wasApplied = [...reached].some((status) => status !== 'Wishlist');
    if (!wasApplied) continue;
    applied += 1;

    let furthest = 0; // index into FUNNEL_STAGES; 0 means Applied
    FUNNEL_STAGES.forEach((stage, index) => {
      if (reached.has(stage)) furthest = Math.max(furthest, index);
    });
    for (let index = 0; index <= furthest; index += 1) stageCounts[FUNNEL_STAGES[index]] += 1;
  }

  const interviewed = stageCounts.Interview;
  const offers = stageCounts.Offer;
  return {
    appliedCount: applied,
    successRate: percent(offers, applied),
    interviewConversionRate: percent(interviewed, applied),
    offerConversionRate: percent(offers, interviewed),
    funnel: FUNNEL_STAGES.map((stage) => ({ stage, count: stageCounts[stage] })),
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});
const trendDayFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const trendMonthFormat = new Intl.DateTimeFormat(undefined, { month: 'short', year: '2-digit' });
const relativeFormat = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

const RELATIVE_UNITS = [
  ['year', 365 * DAY_MS],
  ['month', 30 * DAY_MS],
  ['week', 7 * DAY_MS],
  ['day', DAY_MS],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
];

const pad = (number) => String(number).padStart(2, '0');

function toDate(value) {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = toDate(value);
  return date ? dateFormat.format(date) : '—';
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date ? dateTimeFormat.format(date) : '—';
}

export function formatCurrency(amount, currency = 'INR') {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';
  return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(amount));
}

export function formatSalaryRange(salary) {
  if (!salary) return 'Not specified';
  const { min, max, currency } = salary;
  const hasMin = min !== null && min !== undefined;
  const hasMax = max !== null && max !== undefined;
  if (hasMin && hasMax) return `${formatCurrency(min, currency)} – ${formatCurrency(max, currency)}`;
  if (hasMin) return `From ${formatCurrency(min, currency)}`;
  if (hasMax) return `Up to ${formatCurrency(max, currency)}`;
  return 'Not specified';
}

// Rates come from the API as numbers, or as null when there is nothing to divide by yet.
export function formatPercent(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return `${Number(value).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

// "3 days ago", "in 2 hours". The reference time can be passed in so the result is predictable in tests.
export function formatRelative(value, now = Date.now()) {
  const date = toDate(value);
  if (!date) return '—';
  const diff = date.getTime() - now;
  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(diff) >= size) return relativeFormat.format(Math.round(diff / size), unit);
  }
  return relativeFormat.format(0, 'minute');
}

// The API labels weekly buckets "2026-12-07" and monthly buckets "2026-12". Anything else is shown as it is.
export function formatTrendLabel(label) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    const [year, month, day] = label.split('-').map(Number);
    return trendDayFormat.format(new Date(year, month - 1, day, 12));
  }
  if (/^\d{4}-\d{2}$/.test(label)) {
    const [year, month] = label.split('-').map(Number);
    return trendMonthFormat.format(new Date(year, month - 1, 1, 12));
  }
  return label;
}

// The value for a <input type="date">, read in local time.
export function toDateInputValue(value) {
  const date = toDate(value);
  if (!date) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// The value for a <input type="datetime-local">, read in local time.
export function toDateTimeLocalValue(value) {
  const date = toDate(value);
  if (!date) return '';
  return `${toDateInputValue(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// A date-only value is saved at noon local time. That way the day still reads correctly in every time zone.
export function fromDateInputValue(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function fromDateTimeLocalValue(value) {
  const date = toDate(value);
  return date ? date.toISOString() : null;
}

export function initialsOf(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const letters = parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[parts.length - 1][0]}`;
  return letters.toUpperCase();
}

export function greetingFor(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

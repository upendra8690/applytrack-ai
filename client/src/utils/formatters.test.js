import { describe, expect, it } from 'vitest';
import {
  formatCurrency,
  formatPercent,
  formatRelative,
  formatSalaryRange,
  formatTrendLabel,
  fromDateInputValue,
  greetingFor,
  initialsOf,
  toDateInputValue,
} from './formatters.js';

describe('formatPercent', () => {
  it('shows one decimal place, or a dash when there is no rate yet', () => {
    expect(formatPercent(14.3)).toBe('14.3%');
    expect(formatPercent(0)).toBe('0.0%');
    expect(formatPercent(null)).toBe('—');
  });
});

describe('formatCurrency', () => {
  it('shows a dash for a missing amount', () => {
    expect(formatCurrency(null, 'INR')).toBe('—');
    expect(formatCurrency(undefined, 'USD')).toBe('—');
  });
});

describe('formatSalaryRange', () => {
  it('describes each combination of missing bounds', () => {
    expect(formatSalaryRange(null)).toBe('Not specified');
    expect(formatSalaryRange({ min: null, max: null, currency: 'INR' })).toBe('Not specified');
    expect(formatSalaryRange({ min: 500000, max: null, currency: 'INR' }).startsWith('From ')).toBe(true);
    expect(formatSalaryRange({ min: null, max: 900000, currency: 'INR' }).startsWith('Up to ')).toBe(true);
  });
});

describe('date conversions', () => {
  it('reads a local date back as YYYY-MM-DD', () => {
    expect(toDateInputValue(new Date(2026, 11, 13, 9, 30))).toBe('2026-12-13');
    expect(toDateInputValue(null)).toBe('');
  });

  it('saves a date-only value at noon local time, so the day does not shift', () => {
    const iso = fromDateInputValue('2026-12-13');
    const saved = new Date(iso);
    expect(saved.getFullYear()).toBe(2026);
    expect(saved.getMonth()).toBe(11);
    expect(saved.getDate()).toBe(13);
    expect(fromDateInputValue('')).toBeNull();
  });
});

describe('formatTrendLabel', () => {
  it('turns weekly and monthly keys into readable labels', () => {
    expect(formatTrendLabel('2026-12-07')).toMatch(/7/);
    expect(formatTrendLabel('2026-12')).not.toBe('2026-12');
    expect(formatTrendLabel('Other')).toBe('Other');
  });
});

describe('formatRelative', () => {
  it('describes a time in the past relative to a fixed reference', () => {
    const now = Date.UTC(2026, 11, 13, 12, 0, 0);
    expect(formatRelative(now - 3 * 24 * 60 * 60 * 1000, now)).toBe('3 days ago');
    expect(formatRelative(null, now)).toBe('—');
  });
});

describe('greetingFor', () => {
  it('chooses the greeting by local hour', () => {
    expect(greetingFor(new Date(2026, 0, 1, 9))).toBe('Good morning');
    expect(greetingFor(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(greetingFor(new Date(2026, 0, 1, 20))).toBe('Good evening');
  });
});

describe('initialsOf', () => {
  it('uses the first and last name, and a question mark when there is no name', () => {
    expect(initialsOf('Ana Lee')).toBe('AL');
    expect(initialsOf('')).toBe('?');
  });
});

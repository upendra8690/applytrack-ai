import { api } from './api.js';

export async function getDashboardSummary() {
  const { data } = await api.get('/dashboard/summary');
  return data;
}

// Returns { period, timeZone, points: [{ label, count }] }.
export async function getDashboardTrends(period, timeZone) {
  const { data } = await api.get('/dashboard/trends', { params: { period, tz: timeZone } });
  return data;
}

import { api } from './api.js';

// Returns the list of interviews, each with its application's company, job title and status.
export async function listInterviews({ upcoming = false } = {}) {
  const { data } = await api.get('/interviews', { params: upcoming ? { upcoming: 'true' } : {} });
  return data.data;
}

export async function createInterview(payload) {
  const { data } = await api.post('/interviews', payload);
  return data;
}

export async function updateInterview(id, payload) {
  const { data } = await api.patch(`/interviews/${id}`, payload);
  return data;
}

export async function deleteInterview(id) {
  await api.delete(`/interviews/${id}`);
}

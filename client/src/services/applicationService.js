import { api } from './api.js';

// Leaves out empty filters, so the request only carries values the API needs.
function compactParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
}

// Returns { data, pagination: { page, limit, total, totalPages } }.
export async function listApplications(params = {}) {
  const { data } = await api.get('/applications', { params: compactParams(params) });
  return data;
}

export async function getApplication(id) {
  const { data } = await api.get(`/applications/${id}`);
  return data;
}

export async function createApplication(payload) {
  const { data } = await api.post('/applications', payload);
  return data;
}

export async function updateApplication(id, payload) {
  const { data } = await api.patch(`/applications/${id}`, payload);
  return data;
}

export async function deleteApplication(id) {
  await api.delete(`/applications/${id}`);
}

export async function getSkillMatch(id) {
  const { data } = await api.get(`/applications/${id}/match`);
  return data;
}

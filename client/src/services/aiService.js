import { api } from './api.js';

// AI answers can take up to a minute or two, far longer than the normal 15-second limit.
const AI_TIMEOUT_MS = 150_000;

// { enabled, model }. When enabled is false the server has no API key and the panel explains that.
export async function getAiStatus() {
  const { data } = await api.get('/ai/status');
  return data;
}

// Saved results for one application: { fit, "cover-letter", "interview-prep" }, each with result and updatedAt.
export async function listInsights(applicationId) {
  const { data } = await api.get(`/applications/${applicationId}/ai`);
  return data.data;
}

export async function generateInsight(applicationId, tool, instructions = '') {
  const body = instructions.trim() ? { instructions: instructions.trim() } : {};
  const { data } = await api.post(`/applications/${applicationId}/ai/${tool}`, body, { timeout: AI_TIMEOUT_MS });
  return data;
}

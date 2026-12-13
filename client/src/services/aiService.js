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

// Reads a job posting from a link or from pasted text. Returns { application } with form fields; nothing is saved.
export async function importJob({ url, text }) {
  const body = url ? { url: url.trim() } : { text: text.trim() };
  const { data } = await api.post('/ai/import-job', body, { timeout: AI_TIMEOUT_MS });
  return data.application;
}

// One copilot turn. messages: [{ role: 'user' | 'assistant', content }], ending with the user's message.
// Returns { reply, proposals }; proposals are suggested changes the user confirms or dismisses.
export async function askCopilot(messages, timeZone) {
  const { data } = await api.post('/ai/copilot', { messages, timeZone }, { timeout: AI_TIMEOUT_MS });
  return data;
}

export async function generateInsight(applicationId, tool, instructions = '') {
  const body = instructions.trim() ? { instructions: instructions.trim() } : {};
  const { data } = await api.post(`/applications/${applicationId}/ai/${tool}`, body, { timeout: AI_TIMEOUT_MS });
  return data;
}

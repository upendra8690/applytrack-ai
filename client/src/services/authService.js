import { api } from './api.js';

// Returns { token, user }.
export async function register(details) {
  const { data } = await api.post('/auth/register', details);
  return data;
}

// Returns { token, user }.
export async function login(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

// The token is passed in, not read from storage, because the app clears storage at the same moment.
// The server revokes this token, so a copy of it stops working too.
export async function logout(token) {
  if (!token) return;
  await api.post('/auth/logout', null, { headers: { Authorization: `Bearer ${token}` } });
}

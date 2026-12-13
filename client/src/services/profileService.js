import { api } from './api.js';

export async function getProfile() {
  const { data } = await api.get('/profile');
  return data.user;
}

// Changing the email also needs "currentPassword" in the payload.
export async function updateProfile(payload) {
  const { data } = await api.patch('/profile', payload);
  return data.user;
}

// Returns { token, user }. Other devices are signed out; the new token keeps this one signed in.
export async function changePassword({ currentPassword, newPassword }) {
  const { data } = await api.patch('/profile/password', { currentPassword, newPassword });
  return data;
}

// Returns { token, user }. Every other device is signed out.
export async function signOutOtherDevices() {
  const { data } = await api.post('/profile/sessions/revoke');
  return data;
}

export async function deleteAccount(password) {
  await api.delete('/profile', { data: { password } });
}

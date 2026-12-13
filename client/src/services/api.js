import axios from 'axios';

export const TOKEN_KEY = 'applytrack.token';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

if (import.meta.env.PROD && !import.meta.env.VITE_API_BASE_URL) {
  console.warn('VITE_API_BASE_URL is not set, so the app is calling http://localhost:5000/api.');
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// An error the screens can show. "details" holds per-field problems from the API, when there are any.
export class ApiError extends Error {
  constructor(message, { status = null, details = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function fallbackMessage(status) {
  if (status === 400) return 'Please check the highlighted fields and try again.';
  if (status === 401) return 'Your session has ended. Please sign in again.';
  if (status === 404) return 'We could not find what you asked for.';
  if (status === 409) return 'That conflicts with something that already exists.';
  if (status === 413) return 'That request is too large.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status === 503) return 'The service is temporarily unavailable. Please try again shortly.';
  return 'Something went wrong on our side. Please try again.';
}

export function toApiError(error) {
  if (error instanceof ApiError) return error;
  if (!error.response) {
    const message =
      error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : 'We could not reach the server. Check your connection and try again.';
    return new ApiError(message);
  }
  const { status, data } = error.response;
  return new ApiError(data?.error?.message || fallbackMessage(status), {
    status,
    details: data?.error?.details ?? [],
  });
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Storage is blocked. The user stays signed in for this page only.
  }
}

export function clearStoredToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing to clear when storage is blocked.
  }
}

let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// A wrong password is not a "session ended" event, so these two routes never trigger the handler.
const AUTH_ROUTES = ['/auth/login', '/auth/register'];

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? '';
    if (error.response?.status === 401 && !AUTH_ROUTES.includes(url)) {
      onUnauthorized?.();
    }
    return Promise.reject(toApiError(error));
  }
);

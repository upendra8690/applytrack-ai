import request from 'supertest';

// Settings for tests. The JWT secret here is for tests only and is never used in production.
export const testConfig = Object.freeze({
  port: 0,
  nodeEnv: 'test',
  mongoUri: 'not-used-by-unit-tests',
  jwtSecret: 'test-only-secret-that-is-at-least-32-characters-long',
  jwtExpiresIn: '1h',
  clientUrl: 'http://localhost:5173',
  loginRateLimitMax: 1000,
  // Tests register many accounts and send many requests from one address.
  registerRateLimitMax: 100000,
  apiRateLimitMax: 100000,
});

export const VALID_PASSWORD = 'Sup3rSecret';

let emailCounter = 0;
export function uniqueEmail(prefix = 'user') {
  emailCounter += 1;
  return `${prefix}.${Date.now()}.${emailCounter}@example.com`;
}

// Registers a user through the real API, so the tests also exercise registration.
export async function registerUser(app, overrides = {}) {
  const payload = { name: 'Test Person', email: uniqueEmail(), password: VALID_PASSWORD, ...overrides };
  const response = await request(app).post('/api/auth/register').send(payload);
  if (response.status !== 201) {
    throw new Error(`Test setup could not register a user (status ${response.status})`);
  }
  return { user: response.body.user, token: response.body.token, email: payload.email };
}

export const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

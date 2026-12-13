import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import request from 'supertest';
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from '../../config/db.js';
import { createApp } from '../../app.js';
import { authHeader, testConfig } from '../helpers/fixtures.js';

// No database is running for these tests. That is the situation being tested.
const app = createApp(testConfig);

describe('Database connection failure', () => {
  after(async () => {
    await disconnectDatabase();
  });

  it('reports a clear error when MongoDB cannot be reached, and never echoes the password', async () => {
    await assert.rejects(
      connectDatabase('mongodb://app-user:secret-password@127.0.0.1:1/applytrack_test', {
        serverSelectionTimeoutMS: 1500,
      }),
      (error) => {
        assert.match(error.message, /MongoDB could not reach the server/);
        assert.doesNotMatch(error.message, /secret-password/);
        return true;
      }
    );
    assert.equal(isDatabaseConnected(), false);
  });

  it('reports the database as disconnected from the health check, with status 503', async () => {
    const response = await request(app).get('/api/health');
    assert.equal(response.status, 503);
    assert.equal(response.body.status, 'degraded');
    assert.equal(response.body.database, 'disconnected');
  });

  it('answers data requests with a fast 503 instead of waiting for a timeout', async () => {
    const started = Date.now();
    const response = await request(app).get('/api/applications').set(authHeader('any-token'));
    assert.equal(response.status, 503);
    assert.match(response.body.error.message, /database is unavailable/);
    assert.ok(Date.now() - started < 2000, 'the response should not wait for a database timeout');
  });
});

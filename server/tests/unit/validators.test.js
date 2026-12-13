import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import express from 'express';
import request from 'supertest';
import { errorHandler } from '../../middleware/error.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { loginRules, registerRules } from '../../validators/auth.validator.js';
import {
  applicationCreateRules,
  applicationUpdateRules,
  listApplicationsQuery,
} from '../../validators/application.validator.js';

// A tiny Express app that uses the real rules, the real validate middleware and the real error handler.
// It echoes the cleaned request, so the tests can see what trimming and lowercasing did.
function bodyApp(rules) {
  const app = express();
  app.use(express.json());
  app.post('/check', rules, validate, (req, res) => res.json({ body: req.body }));
  app.use(errorHandler);
  return app;
}

function queryApp(rules) {
  const app = express();
  app.get('/check', rules, validate, (req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  return app;
}

const fieldsOf = (response) => response.body.error.details.map((detail) => detail.field);

describe('registration and login rules', () => {
  it('reports every bad registration field with a field name', async () => {
    const response = await request(bodyApp(registerRules))
      .post('/check')
      .send({ name: 'A', email: 'not-an-email', password: 'short' });
    assert.equal(response.status, 400);
    assert.equal(response.body.error.message, 'Validation failed');
    assert.ok(fieldsOf(response).includes('name'));
    assert.ok(fieldsOf(response).includes('email'));
    assert.ok(fieldsOf(response).includes('password'));
  });

  it('requires a password with a letter and a number', async () => {
    const app = bodyApp(registerRules);
    const noNumber = await request(app).post('/check').send({ name: 'Ana', email: 'ana@example.com', password: 'abcdefgh' });
    assert.match(JSON.stringify(noNumber.body), /at least one number/);
  });

  it('trims the name and lowercases the email on valid input', async () => {
    const response = await request(bodyApp(registerRules))
      .post('/check')
      .send({ name: '  Ana Lee ', email: 'ANA@Example.COM', password: 'Harbour7Lantern' });
    assert.equal(response.status, 200);
    assert.equal(response.body.body.name, 'Ana Lee');
    assert.equal(response.body.body.email, 'ana@example.com');
  });

  it('refuses passwords on the common-password list, whatever their case', async () => {
    for (const password of ['Passw0rd', 'PASSWORD123', 'Welcome1']) {
      const response = await request(bodyApp(registerRules))
        .post('/check')
        .send({ name: 'Ana Lee', email: 'ana@example.com', password });
      assert.equal(response.status, 400, password);
      assert.match(response.body.error.details[0].message, /too common/);
    }
  });

  it('measures the 72 limit in bytes, because bcrypt ignores anything after 72 bytes', async () => {
    const send = (password) =>
      request(bodyApp(registerRules)).post('/check').send({ name: 'Ana Lee', email: 'ana@example.com', password });
    assert.equal((await send(`a1${'b'.repeat(70)}`)).status, 200); // 72 bytes
    const accented = await send(`a1${'é'.repeat(40)}`); // 42 characters but 82 bytes
    assert.equal(accented.status, 400);
    assert.match(accented.body.error.details[0].message, /too long/);
  });

  it('requires a non-empty password at login', async () => {
    const response = await request(bodyApp(loginRules)).post('/check').send({ email: 'ana@example.com', password: '' });
    assert.equal(response.status, 400);
    assert.deepEqual(fieldsOf(response), ['password']);
  });
});

describe('application rules', () => {
  it('rejects a blank company name', async () => {
    const response = await request(bodyApp(applicationCreateRules))
      .post('/check')
      .send({ companyName: '   ', jobTitle: 'Engineer' });
    assert.equal(response.status, 400);
    assert.deepEqual(fieldsOf(response), ['companyName']);
  });

  it('rejects a maximum salary below the minimum salary', async () => {
    const response = await request(bodyApp(applicationCreateRules))
      .post('/check')
      .send({ companyName: 'Acme', jobTitle: 'Engineer', salary: { min: 900, max: 500, currency: 'INR' } });
    assert.equal(response.status, 400);
    assert.ok(fieldsOf(response).includes('salary.max'));
  });

  it('refuses a javascript: link (only http and https are allowed)', async () => {
    const response = await request(bodyApp(applicationCreateRules))
      .post('/check')
      .send({ companyName: 'Acme', jobTitle: 'Engineer', jobUrl: 'javascript:alert(1)' });
    assert.equal(response.status, 400);
    assert.ok(fieldsOf(response).includes('jobUrl'));
  });

  it('accepts empty optional fields', async () => {
    const response = await request(bodyApp(applicationCreateRules))
      .post('/check')
      .send({ companyName: 'Acme', jobTitle: 'Engineer', jobUrl: '', recruiter: { email: '' } });
    assert.equal(response.status, 200);
  });

  it('checks only the fields that were sent on a partial update', async () => {
    const app = bodyApp(applicationUpdateRules);
    assert.equal((await request(app).post('/check').send({ status: 'Offer' })).status, 200);
    const bad = await request(app).post('/check').send({ status: 'Ghosted' });
    assert.equal(bad.status, 400);
    assert.ok(fieldsOf(bad).includes('status'));
  });

  it('refuses an unknown status, a bad page number and an oversized page', async () => {
    const app = queryApp(listApplicationsQuery);
    assert.equal((await request(app).get('/check').query({ status: 'Ghosted' })).status, 400);
    assert.equal((await request(app).get('/check').query({ page: '0' })).status, 400);
    assert.equal((await request(app).get('/check').query({ limit: '500' })).status, 400);
  });

  it('accepts a valid list query', async () => {
    const response = await request(queryApp(listApplicationsQuery))
      .get('/check')
      .query({ status: 'Offer', sort: 'oldest', limit: '20', search: 'acme' });
    assert.equal(response.status, 200);
  });
});

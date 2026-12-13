import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import Interview from '../../models/Interview.js';
import JobApplication from '../../models/JobApplication.js';
import User from '../../models/User.js';

// validateSync() checks the schema rules in memory, so these tests need no database.
const OWNER = '64b000000000000000000001';

describe('Schema validation rules (no database needed)', () => {
  it('requires company name and job title on an application', () => {
    const error = new JobApplication({ owner: OWNER }).validateSync();
    assert.ok(error.errors.companyName);
    assert.ok(error.errors.jobTitle);
  });

  it('starts new applications in Wishlist and defaults the salary currency to INR', () => {
    const application = new JobApplication({ owner: OWNER, companyName: 'Acme', jobTitle: 'Developer' });
    assert.equal(application.status, 'Wishlist');
    assert.equal(application.salary.currency, 'INR');
    assert.equal(application.validateSync(), undefined);
  });

  it('rejects a status that is not one of the six allowed statuses', () => {
    const error = new JobApplication({ owner: OWNER, companyName: 'Acme', jobTitle: 'Dev', status: 'Ghosted' }).validateSync();
    assert.ok(error.errors.status);
  });

  it('rejects a negative salary', () => {
    const error = new JobApplication({
      owner: OWNER,
      companyName: 'Acme',
      jobTitle: 'Dev',
      salary: { min: -1 },
    }).validateSync();
    assert.ok(error.errors['salary.min']);
  });

  it('requires an interview to have a date and time', () => {
    const error = new Interview({ application: OWNER }).validateSync();
    assert.ok(error.errors.scheduledAt);
  });

  it('rejects an email address without a valid format', () => {
    const error = new User({ name: 'Ana Lee', email: 'not-an-email', password: 'hash' }).validateSync();
    assert.ok(error.errors.email);
  });

  it('limits the number of skills a user can save', () => {
    const skills = Array.from({ length: 31 }, (_, i) => `skill ${i}`);
    const error = new User({ name: 'Ana Lee', email: 'ana@example.com', password: 'hash', skills }).validateSync();
    assert.ok(error.errors.skills);
  });

  it('never includes the password hash or the version key in JSON output', () => {
    const user = new User({ name: 'Ana Lee', email: 'ana@example.com', password: 'hashed-value' });
    const json = user.toJSON();
    assert.equal(json.password, undefined);
    assert.equal(json.__v, undefined);
    assert.equal(typeof json.id, 'string');
    assert.equal(json._id, undefined);
  });
});

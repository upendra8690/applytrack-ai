import mongoose from 'mongoose';
import AiInsight from '../../models/AiInsight.js';
import RevokedToken from '../../models/RevokedToken.js';
import Interview from '../../models/Interview.js';
import JobApplication from '../../models/JobApplication.js';
import User from '../../models/User.js';

// Database tests run only when TEST_MONGODB_URI is set. Otherwise they are reported as skipped.
export const hasTestDatabase = Boolean(process.env.TEST_MONGODB_URI?.trim());
export const SKIP_REASON = 'Set TEST_MONGODB_URI to a test database (its name contains "test") to run this suite';

function databaseName(uri) {
  const match = uri.match(/^[a-z+]+:\/\/[^/]+\/([^?]*)/i);
  return match ? decodeURIComponent(match[1]) : '';
}

// The tests delete data. Refusing any database whose name lacks "test" means a real
// application database cannot be wiped by mistake.
export async function connectTestDatabase() {
  const uri = process.env.TEST_MONGODB_URI.trim();
  const name = databaseName(uri);
  if (!/test/i.test(name)) {
    throw new Error(
      `TEST_MONGODB_URI must use a database whose name contains "test" (found "${name || 'none'}"). ` +
        'The tests delete data, so they refuse to run against other databases.'
    );
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  await Promise.all([User.init(), JobApplication.init(), Interview.init(), AiInsight.init(), RevokedToken.init()]);
}

export async function clearDatabase() {
  await Promise.all([
    User.deleteMany({}),
    JobApplication.deleteMany({}),
    Interview.deleteMany({}),
    AiInsight.deleteMany({}),
    RevokedToken.deleteMany({}),
  ]);
}

export async function disconnectTestDatabase() {
  await mongoose.disconnect();
}

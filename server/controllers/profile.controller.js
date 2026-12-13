import AiInsight from '../models/AiInsight.js';
import Interview from '../models/Interview.js';
import JobApplication from '../models/JobApplication.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { sessionFor } from './auth.controller.js';

const EDITABLE_FIELDS = ['name', 'email', 'education', 'skills', 'resumeUrl', 'preferredRoles'];

async function currentUser(id, select = '') {
  const user = await User.findById(id).select(select);
  if (!user) {
    throw new AppError(401, 'Your session is no longer valid. Please log in again.');
  }
  return user;
}

// Sensitive changes need the current password, so a stolen session alone cannot take over the account.
// The 403 message is the same for a missing and a wrong password.
async function assertPassword(user, password) {
  const ok = typeof password === 'string' && password.length > 0 && (await comparePassword(password, user.password));
  if (!ok) {
    throw new AppError(403, 'Your current password is not correct', [
      { field: 'currentPassword', message: 'Enter your current password' },
    ]);
  }
}

export async function getProfile(req, res) {
  res.json({ user: await currentUser(req.user.id) });
}

export async function updateProfile(req, res) {
  const user = await currentUser(req.user.id, '+password');
  const body = req.body ?? {};
  for (const key of EDITABLE_FIELDS) {
    if (body[key] !== undefined) user.set(key, body[key]);
  }

  if (user.isModified('email')) {
    // The email is how the account signs in, so changing it needs the password.
    await assertPassword(user, body.currentPassword);
    // A new email must not belong to a different account.
    if (await User.exists({ email: user.email, _id: { $ne: user._id } })) {
      throw new AppError(409, 'An account with this email already exists');
    }
  }

  await user.save();
  res.json({ user });
}

// Changing the password signs out every other device: the session version goes up, so older
// tokens stop working. This device gets a fresh token and stays signed in.
export async function changePassword(req, res) {
  const user = await currentUser(req.user.id, '+password +tokenVersion');
  const { currentPassword, newPassword } = req.body;
  await assertPassword(user, currentPassword);
  if (await comparePassword(newPassword, user.password)) {
    throw new AppError(400, 'Validation failed', [
      { field: 'newPassword', message: 'Choose a password that is different from your current one' },
    ]);
  }
  user.password = await hashPassword(newPassword);
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  res.json(sessionFor(user, req.app.locals.config));
}

// "Sign out other devices": every older token stops working; this device gets a fresh token.
export async function signOutOtherDevices(req, res) {
  const user = await User.findByIdAndUpdate(req.user.id, { $inc: { tokenVersion: 1 } }, { new: true }).select(
    '+tokenVersion'
  );
  if (!user) throw new AppError(401, 'Your session is no longer valid. Please log in again.');
  res.json(sessionFor(user, req.app.locals.config));
}

// Everything stored about the user, as one JSON file they can keep (data portability).
export async function exportData(req, res) {
  const user = await currentUser(req.user.id);
  const applications = await JobApplication.find({ owner: user._id }).sort({ createdAt: 1 });
  const applicationIds = applications.map((application) => application._id);
  const [interviews, insights] = await Promise.all([
    Interview.find({ application: { $in: applicationIds } }).sort({ scheduledAt: 1 }),
    AiInsight.find({ owner: user._id }),
  ]);

  const stamp = new Date().toISOString().slice(0, 10);
  res
    .status(200)
    .type('application/json; charset=utf-8')
    .attachment(`applytrack-my-data-${stamp}.json`)
    .send(
      JSON.stringify(
        { exportedAt: new Date().toISOString(), profile: user, applications, interviews, aiInsights: insights },
        null,
        2
      )
    );
}

// Deletes the account and every record that belongs to it. The password is required.
// Once the user is gone, the auth check refuses all of their tokens.
export async function deleteAccount(req, res) {
  const user = await currentUser(req.user.id, '+password');
  await assertPassword(user, req.body?.password);

  const applicationIds = await JobApplication.distinct('_id', { owner: user._id });
  await Interview.deleteMany({ application: { $in: applicationIds } });
  await AiInsight.deleteMany({ owner: user._id });
  await JobApplication.deleteMany({ owner: user._id });
  await User.deleteOne({ _id: user._id });
  res.status(204).end();
}

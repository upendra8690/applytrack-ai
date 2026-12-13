import Interview from '../models/Interview.js';
import JobApplication from '../models/JobApplication.js';
import { AppError } from '../utils/AppError.js';
import { toIcal } from '../utils/ical.js';

const WRITABLE_FIELDS = ['application', 'scheduledAt', 'interviewType', 'meetingLink', 'prepNotes', 'outcome'];
const APPLICATION_SUMMARY = { path: 'application', select: 'companyName jobTitle status' };

function pickFields(body) {
  const fields = {};
  for (const key of WRITABLE_FIELDS) {
    if (body[key] !== undefined) fields[key] = body[key];
  }
  return fields;
}

// An interview can only be linked to an application that belongs to this user.
async function assertOwnedApplication(applicationId, ownerId) {
  const owned = await JobApplication.exists({ _id: applicationId, owner: ownerId });
  if (!owned) throw new AppError(404, 'Application not found');
}

// The interview's owner is found through its application.
async function findOwnedInterview(id, ownerId) {
  const interview = await Interview.findById(id);
  if (!interview) throw new AppError(404, 'Interview not found');
  const owned = await JobApplication.exists({ _id: interview.application, owner: ownerId });
  if (!owned) throw new AppError(404, 'Interview not found');
  return interview;
}

export async function listInterviews(req, res) {
  const applicationIds = await JobApplication.distinct('_id', { owner: req.user.id });
  const filter = { application: { $in: applicationIds } };
  if (req.query.upcoming === 'true') {
    filter.outcome = 'Pending';
    filter.scheduledAt = { $gte: new Date() };
  }
  const interviews = await Interview.find(filter).sort({ scheduledAt: 1 }).limit(200).populate(APPLICATION_SUMMARY);
  res.json({ data: interviews });
}

export async function createInterview(req, res) {
  const fields = pickFields(req.body ?? {});
  await assertOwnedApplication(fields.application, req.user.id);
  const interview = await Interview.create(fields);
  res.status(201).json(await interview.populate(APPLICATION_SUMMARY));
}

export async function updateInterview(req, res) {
  const interview = await findOwnedInterview(req.params.id, req.user.id);
  const fields = pickFields(req.body ?? {});
  if (fields.application) await assertOwnedApplication(fields.application, req.user.id);
  interview.set(fields);
  await interview.save();
  res.json(await interview.populate(APPLICATION_SUMMARY));
}

export async function deleteInterview(req, res) {
  const interview = await findOwnedInterview(req.params.id, req.user.id);
  await Interview.deleteOne({ _id: interview._id });
  res.status(204).end();
}

// Pending interviews from the last 30 days onwards, as an .ics file the user can import into any calendar.
export async function exportCalendar(req, res) {
  const applicationIds = await JobApplication.distinct('_id', { owner: req.user.id });
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const interviews = await Interview.find({
    application: { $in: applicationIds },
    outcome: 'Pending',
    scheduledAt: { $gte: since },
  })
    .sort({ scheduledAt: 1 })
    .limit(500)
    .populate({ path: 'application', select: 'companyName jobTitle location' });

  const events = interviews.map((interview) => {
    const app = interview.application;
    const description = [
      `${interview.interviewType} interview for ${app?.jobTitle} at ${app?.companyName}.`,
      interview.meetingLink ? `Meeting link: ${interview.meetingLink}` : '',
      interview.prepNotes ? `Preparation notes:\n${interview.prepNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    return {
      uid: interview.id,
      start: interview.scheduledAt,
      title: `${interview.interviewType} interview: ${app?.companyName ?? 'Interview'}`,
      description,
      url: interview.meetingLink || undefined,
      location: interview.interviewType === 'On-site' ? app?.location : interview.meetingLink || undefined,
    };
  });

  res
    .status(200)
    .type('text/calendar; charset=utf-8')
    .attachment('applytrack-interviews.ics')
    .send(toIcal(events));
}

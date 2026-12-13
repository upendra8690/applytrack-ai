import AiInsight from '../models/AiInsight.js';
import Interview from '../models/Interview.js';
import JobApplication from '../models/JobApplication.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { DEFAULT_PAGE_SIZE } from '../utils/constants.js';
import { scoreSkillMatch } from '../utils/skillMatch.js';
import { toCsv } from '../utils/csv.js';

const SORT_ORDER = {
  newest: { appliedDate: -1, createdAt: -1 },
  oldest: { appliedDate: 1, createdAt: 1 },
};

// Only these fields can be written by a client. "owner" is deliberately missing, so a client cannot
// move a record to another user by sending an owner value.
const WRITABLE_FIELDS = [
  'companyName', 'jobTitle', 'jobDescription', 'location', 'employmentType',
  'salary', 'appliedDate', 'status', 'recruiter', 'jobUrl',
];
const NESTED_FIELDS = ['salary', 'recruiter'];

const asText = (value) => (typeof value === 'string' ? value.trim() : '');

function pickFields(body) {
  const fields = {};
  for (const key of WRITABLE_FIELDS) {
    if (body[key] === undefined) continue;
    fields[key] = body[key] === null && NESTED_FIELDS.includes(key) ? {} : body[key];
  }
  return fields;
}

// Partial updates to nested objects keep the fields that were not sent.
function mergeNested(doc, path, patch) {
  const current = doc.get(path);
  const base = current && typeof current.toObject === 'function' ? current.toObject() : {};
  doc.set(path, { ...base, ...patch });
}

// Returns the application only if it belongs to this user. Otherwise the answer is 404,
// the same as for a record that does not exist, so no one can probe for other users' ids.
export async function findOwnedApplication(id, ownerId) {
  const application = await JobApplication.findOne({ _id: id, owner: ownerId });
  if (!application) throw new AppError(404, 'Application not found');
  return application;
}

export async function listApplications(req, res) {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || DEFAULT_PAGE_SIZE;
  const status = asText(req.query.status);
  const location = asText(req.query.location);
  const search = asText(req.query.search);

  const filter = { owner: req.user.id };
  if (status) filter.status = status;
  if (location) filter.location = { $regex: escapeRegex(location), $options: 'i' };
  if (search) {
    const pattern = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ companyName: pattern }, { jobTitle: pattern }];
  }

  const sort = SORT_ORDER[req.query.sort] ?? SORT_ORDER.newest;
  const [data, total] = await Promise.all([
    JobApplication.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    JobApplication.countDocuments(filter),
  ]);

  res.json({
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function createApplication(req, res) {
  const fields = pickFields(req.body ?? {});
  // Anything past the Wishlist stage needs an applied date. If the client left it out, use today.
  if ((fields.status ?? 'Wishlist') !== 'Wishlist' && !fields.appliedDate) {
    fields.appliedDate = new Date();
  }
  const application = await JobApplication.create({ ...fields, owner: req.user.id });
  res.status(201).json(application);
}

export async function getApplication(req, res) {
  res.json(await findOwnedApplication(req.params.id, req.user.id));
}

export async function updateApplication(req, res) {
  const application = await findOwnedApplication(req.params.id, req.user.id);
  const { salary, recruiter, ...fields } = pickFields(req.body ?? {});

  // Records saved before status history existed start their history with the status they had,
  // dated from when they were applied for (or created), so the first change does not lose it.
  if (application.statusHistory.length === 0) {
    application.statusHistory.push({
      status: application.status,
      changedAt: application.appliedDate ?? application.createdAt ?? new Date(),
    });
  }

  application.set(fields);
  if (salary !== undefined) mergeNested(application, 'salary', salary);
  if (recruiter !== undefined) mergeNested(application, 'recruiter', recruiter);
  if (application.status !== 'Wishlist' && !application.appliedDate) {
    application.appliedDate = new Date();
  }

  await application.save(); // save() runs the schema validation rules
  res.json(application);
}

// Deleting an application also deletes its interviews and saved AI results, so no orphan records are left behind.
export async function deleteApplication(req, res) {
  const application = await findOwnedApplication(req.params.id, req.user.id);
  await Interview.deleteMany({ application: application._id });
  await AiInsight.deleteMany({ application: application._id });
  await JobApplication.deleteOne({ _id: application._id });
  res.status(204).end();
}

export async function getApplicationMatch(req, res) {
  const application = await findOwnedApplication(req.params.id, req.user.id);
  const user = await User.findById(req.user.id).select('skills');
  const match = scoreSkillMatch(user?.skills ?? [], `${application.jobTitle} ${application.jobDescription}`);
  res.json({ applicationId: application.id, ...match });
}

const EXPORT_LIMIT = 5000;
const dateOnly = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const CSV_COLUMNS = [
  { header: 'Company', value: (row) => row.companyName },
  { header: 'Job title', value: (row) => row.jobTitle },
  { header: 'Status', value: (row) => row.status },
  { header: 'Applied date', value: (row) => dateOnly(row.appliedDate) },
  { header: 'Location', value: (row) => row.location },
  { header: 'Employment type', value: (row) => row.employmentType },
  { header: 'Salary min', value: (row) => row.salary?.min },
  { header: 'Salary max', value: (row) => row.salary?.max },
  { header: 'Currency', value: (row) => row.salary?.currency },
  { header: 'Recruiter name', value: (row) => row.recruiter?.name },
  { header: 'Recruiter email', value: (row) => row.recruiter?.email },
  { header: 'Recruiter phone', value: (row) => row.recruiter?.phone },
  { header: 'Job URL', value: (row) => row.jobUrl },
  {
    header: 'Status history',
    value: (row) => (row.statusHistory ?? []).map((entry) => `${entry.status} ${dateOnly(entry.changedAt)}`).join(' > '),
  },
  { header: 'Created', value: (row) => row.createdAt },
  { header: 'Last updated', value: (row) => row.updatedAt },
];

// Every application of the signed-in user as a CSV file, newest first.
export async function exportApplications(req, res) {
  const rows = await JobApplication.find({ owner: req.user.id })
    .sort(SORT_ORDER.newest)
    .limit(EXPORT_LIMIT)
    .lean();
  const stamp = new Date().toISOString().slice(0, 10);
  res
    .status(200)
    .type('text/csv; charset=utf-8')
    .attachment(`applytrack-applications-${stamp}.csv`)
    .send(toCsv(rows, CSV_COLUMNS));
}

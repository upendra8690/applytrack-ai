import {
  fromDateInputValue,
  fromDateTimeLocalValue,
  toDateInputValue,
  toDateTimeLocalValue,
} from './formatters.js';
import { parseAmount, splitList } from './validators.js';

// The id of a record, or of a populated reference (which may still carry the database's "_id").
export function idOf(value) {
  if (!value) return null;
  if (typeof value === 'string') return value;
  return value.id ?? value._id ?? null;
}

export function toNumberOrNull(value) {
  const number = parseAmount(value);
  return number === null || Number.isNaN(number) ? null : number;
}

// Turns API error details ({ field, message }) into { formFieldName: message }.
// "skills.0" becomes "skills", and nested names such as "salary.min" are renamed with fieldMap.
export function mapServerErrors(details = [], fieldMap = {}) {
  const errors = {};
  for (const detail of details) {
    const field = String(detail.field ?? '').replace(/\.\d+$/, '');
    const key = fieldMap[field] ?? field;
    if (key && !errors[key]) errors[key] = detail.message;
  }
  return errors;
}

export const APPLICATION_FIELD_MAP = {
  'salary.min': 'salaryMin',
  'salary.max': 'salaryMax',
  'salary.currency': 'salaryCurrency',
  'recruiter.name': 'recruiterName',
  'recruiter.email': 'recruiterEmail',
  'recruiter.phone': 'recruiterPhone',
};

export const EMPTY_APPLICATION_FORM = {
  companyName: '',
  jobTitle: '',
  jobDescription: '',
  location: '',
  employmentType: 'Full-time',
  status: 'Wishlist',
  appliedDate: '',
  salaryMin: '',
  salaryMax: '',
  salaryCurrency: 'INR',
  recruiterName: '',
  recruiterEmail: '',
  recruiterPhone: '',
  jobUrl: '',
};

export function applicationToFormValues(application) {
  return {
    companyName: application.companyName ?? '',
    jobTitle: application.jobTitle ?? '',
    jobDescription: application.jobDescription ?? '',
    location: application.location ?? '',
    employmentType: application.employmentType ?? 'Full-time',
    status: application.status ?? 'Wishlist',
    appliedDate: toDateInputValue(application.appliedDate),
    salaryMin: application.salary?.min ?? '',
    salaryMax: application.salary?.max ?? '',
    salaryCurrency: application.salary?.currency ?? 'INR',
    recruiterName: application.recruiter?.name ?? '',
    recruiterEmail: application.recruiter?.email ?? '',
    recruiterPhone: application.recruiter?.phone ?? '',
    jobUrl: application.jobUrl ?? '',
  };
}

// Blank optional text is sent as an empty string, and blank amounts as null. The API accepts both.
export function applicationFormToPayload(values) {
  return {
    companyName: values.companyName.trim(),
    jobTitle: values.jobTitle.trim(),
    jobDescription: values.jobDescription.trim(),
    location: values.location.trim(),
    employmentType: values.employmentType,
    status: values.status,
    appliedDate: fromDateInputValue(values.appliedDate),
    salary: {
      min: toNumberOrNull(values.salaryMin),
      max: toNumberOrNull(values.salaryMax),
      currency: values.salaryCurrency,
    },
    recruiter: {
      name: values.recruiterName.trim(),
      email: values.recruiterEmail.trim(),
      phone: values.recruiterPhone.trim(),
    },
    jobUrl: values.jobUrl.trim(),
  };
}

export const EMPTY_INTERVIEW_FORM = {
  application: '',
  scheduledAt: '',
  interviewType: 'Video',
  outcome: 'Pending',
  meetingLink: '',
  prepNotes: '',
};

export function interviewToFormValues(interview) {
  return {
    application: idOf(interview.application) ?? '',
    scheduledAt: toDateTimeLocalValue(interview.scheduledAt),
    interviewType: interview.interviewType ?? 'Video',
    outcome: interview.outcome ?? 'Pending',
    meetingLink: interview.meetingLink ?? '',
    prepNotes: interview.prepNotes ?? '',
  };
}

export function interviewFormToPayload(values) {
  return {
    application: values.application,
    scheduledAt: fromDateTimeLocalValue(values.scheduledAt),
    interviewType: values.interviewType,
    outcome: values.outcome,
    meetingLink: values.meetingLink.trim(),
    prepNotes: values.prepNotes.trim(),
  };
}

export function profileToFormValues(user) {
  return {
    name: user.name ?? '',
    email: user.email ?? '',
    education: user.education ?? '',
    skills: (user.skills ?? []).join(', '),
    resumeUrl: user.resumeUrl ?? '',
    preferredRoles: (user.preferredRoles ?? []).join(', '),
  };
}

export function profileFormToPayload(values) {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    education: values.education.trim(),
    skills: splitList(values.skills),
    resumeUrl: values.resumeUrl.trim(),
    preferredRoles: splitList(values.preferredRoles),
  };
}

// Fixed lists shared with the API. They must match server/utils/constants.js.
export const APPLICATION_STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
export const INTERVIEW_TYPES = ['Phone', 'Video', 'Technical', 'HR', 'On-site'];
export const INTERVIEW_OUTCOMES = ['Pending', 'Passed', 'Failed', 'Cancelled'];
export const SALARY_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

export const TREND_PERIODS = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export const PAGE_SIZE = 10;

// Length and count limits. The API enforces the same numbers, so the forms can explain them before a request is sent.
export const LIMITS = {
  name: { min: 2, max: 80 },
  email: 254,
  password: { min: 8, max: 72 },
  education: 200,
  resumeUrl: 500,
  skillCount: 30,
  skillLength: 40,
  roleCount: 10,
  roleLength: 80,
  companyName: 120,
  jobTitle: 120,
  jobDescription: 5000,
  location: 120,
  jobUrl: 500,
  recruiterName: 120,
  recruiterPhone: 30,
  prepNotes: 5000,
};

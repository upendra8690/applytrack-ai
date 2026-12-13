import { LIMITS } from './constants.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  const email = String(value ?? '').trim();
  return email.length > 0 && email.length <= LIMITS.email && EMAIL_PATTERN.test(email);
}

// Only http and https links pass. Anything else, such as a "javascript:" link, is refused.
export function isValidHttpUrl(value) {
  try {
    const url = new URL(String(value ?? '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// Reads a money amount typed into a form. Returns null when blank, NaN when it is not a number of 0 or more.
export function parseAmount(value) {
  const text = String(value ?? '').trim();
  if (text === '') return null;
  const number = Number(text);
  return Number.isFinite(number) && number >= 0 ? number : Number.NaN;
}

// "React, Node.js ,, react" becomes ["React", "Node.js"]: blanks and repeats (ignoring case) are dropped.
export function splitList(text) {
  const seen = new Set();
  const items = [];
  for (const raw of String(text ?? '').split(',')) {
    const item = raw.trim();
    const key = item.toLowerCase();
    if (!item || seen.has(key)) continue;
    seen.add(key);
    items.push(item);
  }
  return items;
}

const tooLong = (text, max) => text.trim().length > max;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!String(email ?? '').trim()) errors.email = 'Enter your email address.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Enter your password.';
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {};
  const trimmedName = String(name ?? '').trim();
  if (trimmedName.length < LIMITS.name.min || trimmedName.length > LIMITS.name.max) {
    errors.name = `Name must be between ${LIMITS.name.min} and ${LIMITS.name.max} characters.`;
  }
  if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  const problem = passwordProblem(password);
  if (problem) errors.password = problem;
  if (confirmPassword !== password) errors.confirmPassword = 'The passwords do not match.';
  return errors;
}

// The same rules as the API. The limit is 72 bytes, because the password hash ignores anything after that;
// accented letters and emoji use more than one byte each. The API also refuses very common passwords.
export function passwordProblem(password) {
  if (!password || password.length < LIMITS.password.min) {
    return `Password must be at least ${LIMITS.password.min} characters.`;
  }
  if (new TextEncoder().encode(password).length > LIMITS.password.max) {
    return `Password is too long. Use at most ${LIMITS.password.max} characters (fewer if it has accents or emoji).`;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}

export function validateChangePassword({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Enter your current password.';
  const problem = passwordProblem(newPassword);
  if (problem) errors.newPassword = problem;
  else if (newPassword === currentPassword) errors.newPassword = 'Choose a password that is different from your current one.';
  if (confirmPassword !== newPassword) errors.confirmPassword = 'The passwords do not match.';
  return errors;
}

export function validateApplication(values) {
  const errors = {};
  const companyName = values.companyName.trim();
  const jobTitle = values.jobTitle.trim();

  if (!companyName) errors.companyName = 'Enter the company name.';
  else if (tooLong(companyName, LIMITS.companyName)) errors.companyName = `Keep it to ${LIMITS.companyName} characters or fewer.`;

  if (!jobTitle) errors.jobTitle = 'Enter the job title.';
  else if (tooLong(jobTitle, LIMITS.jobTitle)) errors.jobTitle = `Keep it to ${LIMITS.jobTitle} characters or fewer.`;

  if (tooLong(values.location, LIMITS.location)) errors.location = `Keep it to ${LIMITS.location} characters or fewer.`;
  if (values.jobDescription.length > LIMITS.jobDescription) {
    errors.jobDescription = `Keep the description to ${LIMITS.jobDescription} characters or fewer.`;
  }
  if (values.jobUrl.trim() && !isValidHttpUrl(values.jobUrl)) {
    errors.jobUrl = 'Use a full link that starts with https:// or http://.';
  }

  const min = parseAmount(values.salaryMin);
  const max = parseAmount(values.salaryMax);
  if (Number.isNaN(min)) errors.salaryMin = 'Enter an amount of 0 or more.';
  if (Number.isNaN(max)) errors.salaryMax = 'Enter an amount of 0 or more.';
  if (min !== null && max !== null && !Number.isNaN(min) && !Number.isNaN(max) && max < min) {
    errors.salaryMax = 'The maximum must be at least the minimum.';
  }

  if (tooLong(values.recruiterName, LIMITS.recruiterName)) {
    errors.recruiterName = `Keep it to ${LIMITS.recruiterName} characters or fewer.`;
  }
  if (values.recruiterEmail.trim() && !isValidEmail(values.recruiterEmail)) {
    errors.recruiterEmail = 'Enter a valid email address.';
  }
  if (tooLong(values.recruiterPhone, LIMITS.recruiterPhone)) {
    errors.recruiterPhone = `Keep it to ${LIMITS.recruiterPhone} characters or fewer.`;
  }
  return errors;
}

export function validateInterview(values) {
  const errors = {};
  if (!values.application) errors.application = 'Choose the application this interview belongs to.';
  if (!values.scheduledAt) {
    errors.scheduledAt = 'Choose a date and time.';
  } else if (Number.isNaN(new Date(values.scheduledAt).getTime())) {
    errors.scheduledAt = 'Enter a valid date and time.';
  }
  if (values.meetingLink.trim() && !isValidHttpUrl(values.meetingLink)) {
    errors.meetingLink = 'Use a full link that starts with https:// or http://.';
  }
  if (values.prepNotes.length > LIMITS.prepNotes) {
    errors.prepNotes = `Keep the notes to ${LIMITS.prepNotes} characters or fewer.`;
  }
  return errors;
}

export function validateProfile(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < LIMITS.name.min || name.length > LIMITS.name.max) {
    errors.name = `Name must be between ${LIMITS.name.min} and ${LIMITS.name.max} characters.`;
  }
  if (!isValidEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (tooLong(values.education, LIMITS.education)) errors.education = `Keep it to ${LIMITS.education} characters or fewer.`;
  if (values.resumeUrl.trim() && !isValidHttpUrl(values.resumeUrl)) {
    errors.resumeUrl = 'Use a full link that starts with https:// or http://.';
  }

  const skills = splitList(values.skills);
  if (skills.length > LIMITS.skillCount) errors.skills = `Add up to ${LIMITS.skillCount} skills.`;
  else if (skills.some((skill) => skill.length > LIMITS.skillLength)) {
    errors.skills = `Each skill can be ${LIMITS.skillLength} characters or fewer.`;
  }

  const roles = splitList(values.preferredRoles);
  if (roles.length > LIMITS.roleCount) errors.preferredRoles = `Add up to ${LIMITS.roleCount} preferred roles.`;
  else if (roles.some((role) => role.length > LIMITS.roleLength)) {
    errors.preferredRoles = `Each role can be ${LIMITS.roleLength} characters or fewer.`;
  }
  return errors;
}

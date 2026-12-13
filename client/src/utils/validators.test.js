import { describe, expect, it } from 'vitest';
import {
  isValidEmail,
  isValidHttpUrl,
  parseAmount,
  splitList,
  validateApplication,
  validateInterview,
  validateLogin,
  validateProfile,
  validateRegister,
} from './validators.js';

const blankApplication = {
  companyName: '',
  jobTitle: '',
  jobDescription: '',
  location: '',
  jobUrl: '',
  salaryMin: '',
  salaryMax: '',
  recruiterName: '',
  recruiterEmail: '',
  recruiterPhone: '',
};

describe('isValidEmail', () => {
  it('accepts a normal address and rejects incomplete ones', () => {
    expect(isValidEmail('ana@example.com')).toBe(true);
    expect(isValidEmail('  ana@example.com  ')).toBe(true);
    expect(isValidEmail('ana@')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});

describe('isValidHttpUrl', () => {
  it('accepts only http and https links', () => {
    expect(isValidHttpUrl('https://acme.test/jobs/1')).toBe(true);
    expect(isValidHttpUrl('http://acme.test')).toBe(true);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isValidHttpUrl('acme.com/jobs')).toBe(false);
  });
});

describe('splitList', () => {
  it('trims, drops blanks and repeats (ignoring case)', () => {
    expect(splitList('React, Node.js ,, react, ')).toEqual(['React', 'Node.js']);
    expect(splitList('')).toEqual([]);
    expect(splitList(undefined)).toEqual([]);
  });
});

describe('parseAmount', () => {
  it('returns null for blank, a number for valid input, and NaN for invalid input', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('12.5')).toBe(12.5);
    expect(Number.isNaN(parseAmount('-1'))).toBe(true);
    expect(Number.isNaN(parseAmount('abc'))).toBe(true);
  });
});

describe('validateLogin', () => {
  it('asks for both fields when they are empty', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Enter your email address.',
      password: 'Enter your password.',
    });
  });

  it('passes a complete form', () => {
    expect(validateLogin({ email: 'ana@example.com', password: 'x' })).toEqual({});
  });
});

describe('validateRegister', () => {
  const base = { name: 'Ana Lee', email: 'ana@example.com', password: 'Sup3rSecret', confirmPassword: 'Sup3rSecret' };

  it('passes a valid registration', () => {
    expect(validateRegister(base)).toEqual({});
  });

  it('requires a letter and a number in the password', () => {
    const errors = validateRegister({ ...base, password: 'onlyletters', confirmPassword: 'onlyletters' });
    expect(errors.password).toBe('Password must include at least one letter and one number.');
  });

  it('reports a password that does not match its confirmation', () => {
    expect(validateRegister({ ...base, confirmPassword: 'Different1' }).confirmPassword).toBe('The passwords do not match.');
  });
});

describe('validateApplication', () => {
  it('requires the company and the job title', () => {
    const errors = validateApplication(blankApplication);
    expect(errors.companyName).toBeTruthy();
    expect(errors.jobTitle).toBeTruthy();
  });

  it('rejects a maximum salary below the minimum', () => {
    const errors = validateApplication({ ...blankApplication, companyName: 'Acme', jobTitle: 'Engineer', salaryMin: '900', salaryMax: '500' });
    expect(errors.salaryMax).toBe('The maximum must be at least the minimum.');
  });

  it('rejects a job link that is not http or https', () => {
    const errors = validateApplication({ ...blankApplication, companyName: 'Acme', jobTitle: 'Engineer', jobUrl: 'acme.com' });
    expect(errors.jobUrl).toBeTruthy();
  });

  it('passes a complete application', () => {
    const errors = validateApplication({
      ...blankApplication,
      companyName: 'Acme Corp',
      jobTitle: 'Backend Engineer',
      salaryMin: '1000000',
      salaryMax: '1500000',
      jobUrl: 'https://acme.test/jobs/1',
    });
    expect(errors).toEqual({});
  });
});

describe('validateInterview', () => {
  it('asks for an application and a time', () => {
    expect(validateInterview({ application: '', scheduledAt: '', meetingLink: '', prepNotes: '' })).toEqual({
      application: 'Choose the application this interview belongs to.',
      scheduledAt: 'Choose a date and time.',
    });
  });

  it('passes a scheduled interview', () => {
    expect(
      validateInterview({ application: 'abc', scheduledAt: '2026-12-20T10:30', meetingLink: 'https://meet.example.test/x', prepNotes: '' })
    ).toEqual({});
  });
});

describe('validateProfile', () => {
  const base = {
    name: 'Ana Lee',
    email: 'ana@example.com',
    education: '',
    skills: 'React',
    resumeUrl: '',
    preferredRoles: 'Frontend',
  };

  it('limits the number of skills to 30', () => {
    const skills = Array.from({ length: 31 }, (_, index) => `Skill ${index + 1}`).join(', ');
    expect(validateProfile({ ...base, skills }).skills).toBe('Add up to 30 skills.');
  });

  it('passes a normal profile', () => {
    expect(validateProfile(base)).toEqual({});
  });
});

describe('password rules shared by sign-up and password change', () => {
  it('counts the 72 limit in bytes, not characters', async () => {
    const { passwordProblem } = await import('./validators.js');
    expect(passwordProblem(`a1${'b'.repeat(70)}`)).toBe('');
    expect(passwordProblem(`a1${'é'.repeat(40)}`)).toMatch(/too long/);
    expect(passwordProblem('short1')).toMatch(/at least 8/);
    expect(passwordProblem('lettersonly')).toMatch(/letter and one number/);
  });

  it('checks the change-password form', async () => {
    const { validateChangePassword } = await import('./validators.js');
    expect(validateChangePassword({ currentPassword: '', newPassword: 'Harbour7Lantern', confirmPassword: 'Harbour7Lantern' })).toEqual({
      currentPassword: 'Enter your current password.',
    });
    expect(
      validateChangePassword({ currentPassword: 'Harbour7Lantern', newPassword: 'Harbour7Lantern', confirmPassword: 'Harbour7Lantern' })
        .newPassword
    ).toMatch(/different/);
    expect(
      validateChangePassword({ currentPassword: 'Old1pass', newPassword: 'Harbour7Lantern', confirmPassword: 'Harbour7Lanterns' })
        .confirmPassword
    ).toMatch(/do not match/);
  });
});

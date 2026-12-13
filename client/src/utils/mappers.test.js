import { describe, expect, it } from 'vitest';
import {
  APPLICATION_FIELD_MAP,
  applicationFormToPayload,
  EMPTY_APPLICATION_FORM,
  idOf,
  mapServerErrors,
  profileFormToPayload,
} from './mappers.js';

describe('idOf', () => {
  it('reads an id from a record, a populated reference, or a plain string', () => {
    expect(idOf({ id: 'a1' })).toBe('a1');
    expect(idOf({ _id: 'b2' })).toBe('b2');
    expect(idOf('c3')).toBe('c3');
    expect(idOf(null)).toBeNull();
  });
});

describe('mapServerErrors', () => {
  it('renames nested fields and collapses list items to their list name', () => {
    const errors = mapServerErrors(
      [
        { field: 'salary.min', message: 'Minimum salary must be 0 or more' },
        { field: 'skills.0', message: 'Each skill must be text' },
      ],
      APPLICATION_FIELD_MAP
    );
    expect(errors).toEqual({
      salaryMin: 'Minimum salary must be 0 or more',
      skills: 'Each skill must be text',
    });
  });

  it('keeps only the first message for each field', () => {
    const errors = mapServerErrors([
      { field: 'email', message: 'first' },
      { field: 'email', message: 'second' },
    ]);
    expect(errors.email).toBe('first');
  });
});

describe('applicationFormToPayload', () => {
  it('trims text, sends blank amounts as null, and turns a blank applied date into null', () => {
    const payload = applicationFormToPayload({
      ...EMPTY_APPLICATION_FORM,
      companyName: '  Acme Corp  ',
      jobTitle: 'Backend Engineer',
      salaryMin: '1200000',
      salaryMax: '',
      status: 'Applied',
    });

    expect(payload.companyName).toBe('Acme Corp');
    expect(payload.salary).toEqual({ min: 1200000, max: null, currency: 'INR' });
    expect(payload.appliedDate).toBeNull();
    expect(payload.recruiter).toEqual({ name: '', email: '', phone: '' });
    expect(payload.status).toBe('Applied');
  });
});

describe('profileFormToPayload', () => {
  it('turns comma-separated text into clean lists', () => {
    const payload = profileFormToPayload({
      name: ' Ana Lee ',
      email: 'ana@example.com',
      education: '',
      skills: 'React, Node.js, react',
      resumeUrl: '',
      preferredRoles: 'Frontend developer,',
    });

    expect(payload.name).toBe('Ana Lee');
    expect(payload.skills).toEqual(['React', 'Node.js']);
    expect(payload.preferredRoles).toEqual(['Frontend developer']);
  });
});

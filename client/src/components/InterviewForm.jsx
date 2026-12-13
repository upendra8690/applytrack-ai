import { useState } from 'react';
import { INTERVIEW_OUTCOMES, INTERVIEW_TYPES, LIMITS } from '../utils/constants.js';
import { idOf, interviewFormToPayload, mapServerErrors } from '../utils/mappers.js';
import { validateInterview } from '../utils/validators.js';
import Button from './Button.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import FormField from './FormField.jsx';

export default function InterviewForm({ applications, initialValues, submitLabel = 'Save interview', onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const noApplications = applications.length === 0;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const found = validateInterview(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(interviewFormToPayload(values));
    } catch (error) {
      if (error.details?.length) setErrors(mapServerErrors(error.details));
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      {formError && <ErrorBanner message={formError} />}
      {noApplications && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
          Add an application first. Every interview belongs to one application.
        </p>
      )}

      <FormField id="application" label="Application" error={errors.application}>
        <select name="application" className="input" value={values.application} onChange={handleChange} disabled={noApplications}>
          <option value="">Choose an application</option>
          {applications.map((application) => {
            const id = idOf(application);
            return (
              <option key={id} value={id}>
                {application.jobTitle} · {application.companyName}
              </option>
            );
          })}
        </select>
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="scheduledAt" label="Date and time" error={errors.scheduledAt}>
          <input type="datetime-local" name="scheduledAt" className="input" value={values.scheduledAt} onChange={handleChange} />
        </FormField>
        <FormField id="interviewType" label="Type">
          <select name="interviewType" className="input" value={values.interviewType} onChange={handleChange}>
            {INTERVIEW_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="outcome" label="Outcome">
          <select name="outcome" className="input" value={values.outcome} onChange={handleChange}>
            {INTERVIEW_OUTCOMES.map((outcome) => (
              <option key={outcome} value={outcome}>
                {outcome}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="meetingLink" label="Meeting link" error={errors.meetingLink} hint="Optional">
          <input
            type="url"
            name="meetingLink"
            inputMode="url"
            className="input"
            value={values.meetingLink}
            onChange={handleChange}
            placeholder="https://"
          />
        </FormField>
      </div>

      <FormField
        id="prepNotes"
        label="Preparation notes"
        error={errors.prepNotes}
        hint="Topics to revise, questions to ask, people to research."
      >
        <textarea
          name="prepNotes"
          rows={4}
          className="input min-h-28 resize-y"
          value={values.prepNotes}
          onChange={handleChange}
          maxLength={LIMITS.prepNotes}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" busy={submitting} disabled={noApplications}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

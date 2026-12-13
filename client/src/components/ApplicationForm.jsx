import { useState } from 'react';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES, LIMITS, SALARY_CURRENCIES } from '../utils/constants.js';
import { APPLICATION_FIELD_MAP, applicationFormToPayload, mapServerErrors } from '../utils/mappers.js';
import { validateApplication } from '../utils/validators.js';
import Button from './Button.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import FormField from './FormField.jsx';

function Section({ title, description, children }) {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function ApplicationForm({ initialValues, submitLabel = 'Save application', onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const found = validateApplication(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(applicationFormToPayload(values));
    } catch (error) {
      if (error.details?.length) setErrors(mapServerErrors(error.details, APPLICATION_FIELD_MAP));
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-10">
      {formError && <ErrorBanner message={formError} />}

      <Section title="The role" description="The details you will want to find again quickly.">
        <FormField id="companyName" label="Company" error={errors.companyName}>
          <input
            name="companyName"
            className="input"
            value={values.companyName}
            onChange={handleChange}
            maxLength={LIMITS.companyName}
            autoComplete="organization"
          />
        </FormField>
        <FormField id="jobTitle" label="Job title" error={errors.jobTitle}>
          <input name="jobTitle" className="input" value={values.jobTitle} onChange={handleChange} maxLength={LIMITS.jobTitle} />
        </FormField>
        <FormField id="location" label="Location" error={errors.location} hint="A city, or Remote">
          <input name="location" className="input" value={values.location} onChange={handleChange} maxLength={LIMITS.location} />
        </FormField>
        <FormField id="employmentType" label="Employment type">
          <select name="employmentType" className="input" value={values.employmentType} onChange={handleChange}>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="status" label="Status">
          <select name="status" className="input" value={values.status} onChange={handleChange}>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="appliedDate" label="Applied on" error={errors.appliedDate} hint="Leave blank and today is used for any stage after Wishlist.">
          <input type="date" name="appliedDate" className="input" value={values.appliedDate} onChange={handleChange} />
        </FormField>
      </Section>

      <Section title="The posting" description="Paste the job description. The skill match panel reads this text.">
        <FormField id="jobUrl" label="Job posting link" error={errors.jobUrl} hint="Starts with https:// or http://" className="sm:col-span-2">
          <input
            type="url"
            name="jobUrl"
            inputMode="url"
            className="input"
            value={values.jobUrl}
            onChange={handleChange}
            placeholder="https://"
          />
        </FormField>
        <FormField id="jobDescription" label="Job description" error={errors.jobDescription} className="sm:col-span-2">
          <textarea
            name="jobDescription"
            rows={8}
            className="input min-h-40 resize-y"
            value={values.jobDescription}
            onChange={handleChange}
            maxLength={LIMITS.jobDescription}
          />
        </FormField>
      </Section>

      <Section title="Compensation" description="Yearly figures. Leave them blank if you do not know them yet.">
        <FormField id="salaryMin" label="Minimum" error={errors.salaryMin}>
          <input
            type="number"
            name="salaryMin"
            min="0"
            step="any"
            inputMode="decimal"
            className="input"
            value={values.salaryMin}
            onChange={handleChange}
          />
        </FormField>
        <FormField id="salaryMax" label="Maximum" error={errors.salaryMax}>
          <input
            type="number"
            name="salaryMax"
            min="0"
            step="any"
            inputMode="decimal"
            className="input"
            value={values.salaryMax}
            onChange={handleChange}
          />
        </FormField>
        <FormField id="salaryCurrency" label="Currency">
          <select name="salaryCurrency" className="input" value={values.salaryCurrency} onChange={handleChange}>
            {SALARY_CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </FormField>
      </Section>

      <Section title="Recruiter" description="Optional. Useful when you follow up.">
        <FormField id="recruiterName" label="Name" error={errors.recruiterName}>
          <input name="recruiterName" className="input" value={values.recruiterName} onChange={handleChange} maxLength={LIMITS.recruiterName} />
        </FormField>
        <FormField id="recruiterEmail" label="Email" error={errors.recruiterEmail}>
          <input type="email" name="recruiterEmail" className="input" value={values.recruiterEmail} onChange={handleChange} autoComplete="off" />
        </FormField>
        <FormField id="recruiterPhone" label="Phone" error={errors.recruiterPhone}>
          <input type="tel" name="recruiterPhone" className="input" value={values.recruiterPhone} onChange={handleChange} maxLength={LIMITS.recruiterPhone} />
        </FormField>
      </Section>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end dark:border-slate-800">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" busy={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

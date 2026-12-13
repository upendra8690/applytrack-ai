import { useState } from 'react';
import { Link } from 'react-router';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { mapServerErrors } from '../utils/mappers.js';
import { validateRegister } from '../utils/validators.js';

export default function RegisterPage() {
  usePageTitle('Create account');
  const { register } = useAuth();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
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
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
    } catch (error) {
      if (error.details?.length) setErrors(mapServerErrors(error.details));
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Track every application in one calm workspace.</p>
      </div>

      <div className="card p-6 sm:p-8">
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          {formError && <ErrorBanner message={formError} />}

          <FormField id="name" label="Full name" error={errors.name}>
            <input name="name" autoComplete="name" className="input" value={values.name} onChange={handleChange} />
          </FormField>

          <FormField id="email" label="Email address" error={errors.email}>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="input"
              value={values.email}
              onChange={handleChange}
            />
          </FormField>

          <FormField
            id="password"
            label="Password"
            error={errors.password}
            hint="8 to 72 characters, with at least one letter and one number."
          >
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              className="input"
              value={values.password}
              onChange={handleChange}
            />
          </FormField>

          <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
            <input
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              className="input"
              value={values.confirmPassword}
              onChange={handleChange}
            />
          </FormField>

          <Button type="submit" fullWidth busy={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400">
          Sign in
        </Link>
      </p>
    </div>
  );
}

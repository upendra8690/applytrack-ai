import { useState } from 'react';
import { Link } from 'react-router';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { mapServerErrors } from '../utils/mappers.js';
import { validateLogin } from '../utils/validators.js';

export default function LoginPage() {
  usePageTitle('Sign in');
  const { login } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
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
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      // The guest route now sends the user to the page they asked for, so nothing else happens here.
    } catch (error) {
      if (error.details?.length) setErrors(mapServerErrors(error.details));
      else setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to see your pipeline, interviews and progress.</p>
      </div>

      <div className="card p-6 sm:p-8">
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          {formError && <ErrorBanner message={formError} />}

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

          <FormField id="password" label="Password" error={errors.password}>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              className="input"
              value={values.password}
              onChange={handleChange}
            />
          </FormField>

          <Button type="submit" fullWidth busy={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        New to ApplyTrack AI?{' '}
        <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400">
          Create an account
        </Link>
      </p>
    </div>
  );
}

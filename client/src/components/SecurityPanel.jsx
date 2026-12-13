import { useState } from 'react';
import { Download, KeyRound, LogOut, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { exportMyData } from '../services/exportService.js';
import { changePassword, deleteAccount, signOutOtherDevices } from '../services/profileService.js';
import { mapServerErrors } from '../utils/mappers.js';
import { validateChangePassword } from '../utils/validators.js';
import Button from './Button.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import ExportButton from './ExportButton.jsx';
import FormField from './FormField.jsx';
import Modal from './Modal.jsx';

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' };

// Password, sessions, a copy of your data, and account deletion.
export default function SecurityPanel() {
  return (
    <section aria-labelledby="security-title" className="card p-6 sm:p-8">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
        <h2 id="security-title" className="text-lg font-semibold text-slate-900 dark:text-white">
          Security and privacy
        </h2>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <ChangePasswordForm />
        <div className="space-y-6">
          <SessionsSection />
          <DataSection />
          <DeleteAccountSection />
        </div>
      </div>
    </section>
  );
}

function ChangePasswordForm() {
  const toast = useToast();
  const { replaceSession } = useAuth();
  const [values, setValues] = useState(EMPTY_PASSWORDS);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const found = validateChangePassword(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      replaceSession(await changePassword(values));
      setValues(EMPTY_PASSWORDS);
      toast.success('Password changed. Your other devices have been signed out.');
    } catch (error) {
      if (error.details?.length) setErrors(mapServerErrors(error.details));
      else setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4" aria-labelledby="password-title">
      <h3 id="password-title" className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        Change password
      </h3>
      {formError && <ErrorBanner message={formError} />}
      <FormField id="currentPassword-change" label="Current password" error={errors.currentPassword}>
        <input
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          className="input"
          value={values.currentPassword}
          onChange={handleChange}
        />
      </FormField>
      <FormField
        id="newPassword"
        label="New password"
        error={errors.newPassword}
        hint="At least 8 characters, with a letter and a number. Avoid common passwords."
      >
        <input type="password" name="newPassword" autoComplete="new-password" className="input" value={values.newPassword} onChange={handleChange} />
      </FormField>
      <FormField id="confirmPassword-change" label="Confirm new password" error={errors.confirmPassword}>
        <input
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          className="input"
          value={values.confirmPassword}
          onChange={handleChange}
        />
      </FormField>
      <Button type="submit" busy={saving}>
        {saving ? 'Changing…' : 'Change password'}
      </Button>
    </form>
  );
}

function SessionsSection() {
  const toast = useToast();
  const { replaceSession } = useAuth();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    try {
      replaceSession(await signOutOtherDevices());
      toast.success('Every other device has been signed out.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Signed-in devices</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Lost a phone or used a shared computer? Sign out everywhere except here.
      </p>
      <Button variant="secondary" icon={LogOut} busy={busy} onClick={handleClick} className="mt-3">
        Sign out other devices
      </Button>
    </div>
  );
}

function DataSection() {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Your data</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Download everything stored about you (profile, applications, interviews and AI results) as one JSON file.
      </p>
      <ExportButton exporter={exportMyData} icon={Download} className="mt-3">
        Download my data
      </ExportButton>
    </div>
  );
}

function DeleteAccountSection() {
  const toast = useToast();
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function close() {
    setOpen(false);
    setPassword('');
    setError('');
  }

  async function confirmDelete(event) {
    event.preventDefault();
    if (!password) {
      setError('Enter your password to confirm.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await deleteAccount(password);
      close();
      signOut();
      toast.info('Your account and all of its data have been deleted.');
    } catch (failure) {
      setError(failure.details?.[0]?.message ?? failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-rose-200 p-4 dark:border-rose-500/30">
      <h3 className="text-sm font-semibold text-rose-700 dark:text-rose-300">Delete account</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Permanently deletes your account, applications, interviews and AI results. This cannot be undone.
      </p>
      <Button variant="danger" icon={Trash2} onClick={() => setOpen(true)} className="mt-3">
        Delete my account
      </Button>

      <Modal
        open={open}
        title="Delete your account?"
        description="Everything is removed at once and cannot be recovered. Consider downloading your data first."
        onClose={close}
        dismissible={!busy}
      >
        <form noValidate onSubmit={confirmDelete} className="space-y-4">
          <FormField id="delete-password" label="Your password" error={error}>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              className="input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={close} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" busy={busy}>
              Delete everything
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { useState } from 'react';
import Button from '../components/Button.jsx';
import Chip from '../components/Chip.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import FormField from '../components/FormField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { FormSkeleton } from '../components/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import SecurityPanel from '../components/SecurityPanel.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useToast } from '../hooks/useToast.js';
import { getProfile, updateProfile } from '../services/profileService.js';
import { LIMITS } from '../utils/constants.js';
import { formatDate } from '../utils/formatters.js';
import { mapServerErrors, profileFormToPayload, profileToFormValues } from '../utils/mappers.js';
import { splitList, validateProfile } from '../utils/validators.js';

export default function ProfilePage() {
  usePageTitle('Profile');
  const { updateUser } = useAuth();
  const profile = useAsync(() => getProfile(), []);

  return (
    <>
      <PageHeader
        title="Profile"
        description="Your details and skills. The skill match panel on each application compares these skills with the job."
      />

      {profile.error ? (
        <ErrorBanner message={profile.error.message} onRetry={profile.reload} />
      ) : !profile.data ? (
        <FormSkeleton />
      ) : (
        <ProfileForm key={profile.data.id} user={profile.data} onSaved={updateUser} />
      )}
    </>
  );
}

function ProfileForm({ user, onSaved }) {
  const toast = useToast();
  const [values, setValues] = useState(() => profileToFormValues(user));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedEmail, setSavedEmail] = useState(user.email);
  const emailChanged = values.email.trim().toLowerCase() !== savedEmail;
  const skills = splitList(values.skills);
  const roles = splitList(values.preferredRoles);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const found = validateProfile(values);
    if (emailChanged && !values.currentPassword) found.currentPassword = 'Enter your current password to change your email.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const payload = profileFormToPayload(values);
      if (emailChanged) payload.currentPassword = values.currentPassword;
      const updated = await updateProfile(payload);
      onSaved(updated);
      setSavedEmail(updated.email);
      setValues((current) => ({ ...current, currentPassword: '' }));
      toast.success('Profile saved.');
    } catch (error) {
      if (error.details?.length) setErrors(mapServerErrors(error.details));
      else setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <form noValidate onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
        {formError && <ErrorBanner message={formError} />}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="name" label="Full name" error={errors.name}>
            <input
              name="name"
              autoComplete="name"
              className="input"
              value={values.name}
              maxLength={LIMITS.name.max}
              onChange={handleChange}
            />
          </FormField>

          <FormField id="email" label="Email address" error={errors.email} hint="You sign in with this address.">
            <input type="email" name="email" autoComplete="email" className="input" value={values.email} onChange={handleChange} />
          </FormField>

          {emailChanged && (
            <FormField
              id="currentPassword"
              label="Current password"
              error={errors.currentPassword}
              hint="Needed to change the email you sign in with."
              className="sm:col-span-2"
            >
              <input
                type="password"
                name="currentPassword"
                autoComplete="current-password"
                className="input"
                value={values.currentPassword ?? ''}
                onChange={handleChange}
              />
            </FormField>
          )}

          <FormField id="education" label="Education" error={errors.education} className="sm:col-span-2">
            <input
              name="education"
              className="input"
              value={values.education}
              maxLength={LIMITS.education}
              placeholder="For example, B.Tech in Computer Science"
              onChange={handleChange}
            />
          </FormField>

          <FormField
            id="resumeUrl"
            label="Resume link"
            error={errors.resumeUrl}
            hint="A link to your resume, such as a shared document."
            className="sm:col-span-2"
          >
            <input
              type="url"
              name="resumeUrl"
              inputMode="url"
              className="input"
              value={values.resumeUrl}
              placeholder="https://"
              onChange={handleChange}
            />
          </FormField>

          <FormField
            id="skills"
            label="Skills"
            error={errors.skills}
            hint={`Separate with commas. Up to ${LIMITS.skillCount} skills.`}
            className="sm:col-span-2"
          >
            <input
              name="skills"
              className="input"
              value={values.skills}
              placeholder="React, Node.js, SQL"
              onChange={handleChange}
            />
          </FormField>

          <FormField
            id="preferredRoles"
            label="Preferred roles"
            error={errors.preferredRoles}
            hint={`Separate with commas. Up to ${LIMITS.roleCount} roles.`}
            className="sm:col-span-2"
          >
            <input
              name="preferredRoles"
              className="input"
              value={values.preferredRoles}
              placeholder="Frontend developer, Full-stack engineer"
              onChange={handleChange}
            />
          </FormField>
        </div>

        <div className="flex justify-end border-t border-slate-200 pt-6 dark:border-slate-800">
          <Button type="submit" busy={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </Button>
        </div>
      </form>

      <aside className="space-y-4">
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Skills preview</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {skills.length} of {LIMITS.skillCount} in use
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {skills.length > 0 ? (
              skills.map((skill) => (
                <Chip key={skill} tone="brand">
                  {skill}
                </Chip>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Add a few skills so the match panel has something to compare.</p>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Preferred roles</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {roles.length} of {LIMITS.roleCount} in use
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {roles.length > 0 ? (
              roles.map((role) => <Chip key={role}>{role}</Chip>)
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Roles you want are listed here.</p>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Account</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Member since {formatDate(user.createdAt)}</p>
        </div>
      </aside>

      <div className="lg:col-span-2">
        <SecurityPanel />
      </div>
    </div>
  );
}

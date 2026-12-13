import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import ApplicationForm from '../components/ApplicationForm.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import ImportJobCard from '../components/ImportJobCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import SkillMatchPanel from '../components/SkillMatchPanel.jsx';
import AiAssistantPanel from '../components/AiAssistantPanel.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import { FormSkeleton } from '../components/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useToast } from '../hooks/useToast.js';
import { createApplication, getApplication, updateApplication } from '../services/applicationService.js';
import { applicationToFormValues, EMPTY_APPLICATION_FORM } from '../utils/mappers.js';

export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  usePageTitle(isEdit ? 'Edit application' : 'New application');
  const navigate = useNavigate();
  const toast = useToast();
  // Fields filled in by the import agent. Each import remounts the form with the new values.
  const [imported, setImported] = useState({ count: 0, values: null });
  const existing = useAsync(() => (id ? getApplication(id) : Promise.resolve(null)), [id]);

  // Throws on failure, so the form can show the problem next to the right field.
  async function save(payload) {
    if (isEdit) {
      await updateApplication(id, payload);
      toast.success('Application updated.');
    } else {
      await createApplication(payload);
      toast.success('Application added.');
    }
    navigate('/applications');
  }

  const backLink = (
    <Link to="/applications" className="text-sm font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400">
      Back to applications
    </Link>
  );

  if (isEdit && existing.error) {
    return (
      <>
        <PageHeader title="Edit application" />
        {existing.error.status === 404 ? (
          <div className="card p-6">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              This application could not be found. It may have been deleted.
            </p>
            <div className="mt-4">{backLink}</div>
          </div>
        ) : (
          <ErrorBanner message={existing.error.message} onRetry={existing.reload} />
        )}
      </>
    );
  }

  if (isEdit && !existing.data) {
    return (
      <>
        <PageHeader title="Edit application" />
        <FormSkeleton />
      </>
    );
  }

  const application = existing.data;

  return (
    <>
      <PageHeader
        title={isEdit ? 'Edit application' : 'New application'}
        description={
          isEdit
            ? `${application.jobTitle} at ${application.companyName}`
            : 'Record the role, where it stands, and anything you will need later.'
        }
      />

      {!isEdit && (
        <ImportJobCard
          onImported={(fields) => {
            setImported((current) => ({ count: current.count + 1, values: applicationToFormValues(fields) }));
            toast.success(`Imported ${fields.jobTitle} at ${fields.companyName}. Check the details, then save.`);
          }}
        />
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="card p-6 sm:p-8">
          <ApplicationForm
            key={application?.id ?? `new-${imported.count}`}
            initialValues={application ? applicationToFormValues(application) : (imported.values ?? EMPTY_APPLICATION_FORM)}
            submitLabel={isEdit ? 'Save changes' : 'Add application'}
            onSubmit={save}
            onCancel={() => navigate('/applications')}
          />
        </div>

        {isEdit && (
          <aside className="space-y-6">
            <AiAssistantPanel applicationId={id} />
            <SkillMatchPanel applicationId={id} />
            <StatusTimeline history={application.statusHistory} />
          </aside>
        )}
      </div>
    </>
  );
}

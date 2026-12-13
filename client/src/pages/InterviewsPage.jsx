import { useState } from 'react';
import { CalendarClock, CalendarPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import Button from '../components/Button.jsx';
import ExportButton from '../components/ExportButton.jsx';
import { exportInterviewCalendar } from '../services/exportService.js';
import Chip from '../components/Chip.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import InterviewForm from '../components/InterviewForm.jsx';
import Modal from '../components/Modal.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { ListSkeleton } from '../components/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useToast } from '../hooks/useToast.js';
import { listApplications } from '../services/applicationService.js';
import { createInterview, deleteInterview, listInterviews, updateInterview } from '../services/interviewService.js';
import { INTERVIEW_OUTCOMES } from '../utils/constants.js';
import { cx } from '../utils/cx.js';
import { formatDateTime, formatRelative } from '../utils/formatters.js';
import { EMPTY_INTERVIEW_FORM, idOf, interviewToFormValues } from '../utils/mappers.js';

const SCOPES = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'all', label: 'All' },
];

function InterviewRow({ interview, saving, onOutcomeChange, onEdit, onDelete }) {
  const company = interview.application?.companyName ?? 'Application';
  const role = interview.application?.jobTitle ?? '';

  return (
    <li className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <CalendarClock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-slate-900 dark:text-white">{company}</p>
          {role && <p className="truncate text-sm text-slate-500 dark:text-slate-400">{role}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Chip tone="brand">{interview.interviewType}</Chip>
            <span className="text-sm text-slate-700 dark:text-slate-200">{formatDateTime(interview.scheduledAt)}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{formatRelative(interview.scheduledAt)}</span>
            {interview.meetingLink && (
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
              >
                Open meeting link
              </a>
            )}
          </div>
          {interview.prepNotes && (
            <p className="mt-3 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{interview.prepNotes}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 lg:shrink-0">
        <div className="w-40">
          <select
            aria-label={`Outcome for ${company}`}
            className={cx('input', saving && 'opacity-60')}
            value={interview.outcome}
            disabled={saving}
            onChange={(event) => onOutcomeChange(interview, event.target.value)}
          >
            {INTERVIEW_OUTCOMES.map((outcome) => (
              <option key={outcome} value={outcome}>
                {outcome}
              </option>
            ))}
          </select>
        </div>
        <Button variant="ghost" size="sm" icon={Pencil} aria-label={`Edit interview for ${company}`} onClick={() => onEdit(interview)} />
        <Button
          variant="ghost"
          size="sm"
          icon={Trash2}
          aria-label={`Delete interview for ${company}`}
          onClick={() => onDelete(interview)}
        />
      </div>
    </li>
  );
}

export default function InterviewsPage() {
  usePageTitle('Interviews');
  const toast = useToast();
  const [scope, setScope] = useState('upcoming');
  const [dialog, setDialog] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const interviews = useAsync(() => listInterviews({ upcoming: scope === 'upcoming' }), [scope]);
  // The schedule form offers the 100 newest applications. Interviews can still be listed for all of them.
  const applications = useAsync(() => listApplications({ limit: 100, sort: 'newest' }), []);
  const applicationOptions = applications.data?.data ?? [];
  const items = interviews.data ?? [];

  // When editing an interview whose application is older than the 100 listed, that application is still offered,
  // so the dropdown shows the right choice instead of silently falling back to the first option.
  const editingApplication = dialog?.mode === 'edit' ? dialog.interview.application : null;
  const editingId = editingApplication && typeof editingApplication === 'object' ? idOf(editingApplication) : null;
  const formApplications =
    editingId && !applicationOptions.some((application) => idOf(application) === editingId)
      ? [editingApplication, ...applicationOptions]
      : applicationOptions;

  function closeDialog() {
    setDialog(null);
  }

  // Throws on failure, so the form can show the problem.
  async function saveInterview(payload) {
    if (dialog?.mode === 'edit') {
      await updateInterview(idOf(dialog.interview), payload);
      toast.success('Interview updated.');
    } else {
      await createInterview(payload);
      toast.success('Interview scheduled.');
    }
    setDialog(null);
    interviews.reload();
  }

  async function changeOutcome(interview, outcome) {
    const id = idOf(interview);
    setSavingId(id);
    try {
      await updateInterview(id, { outcome });
      toast.success(`Outcome set to ${outcome.toLowerCase()}.`);
      interviews.reload();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingId(null);
    }
  }

  async function confirmDelete() {
    const target = pendingDelete;
    setDeleting(true);
    try {
      await deleteInterview(idOf(target));
      toast.success('Interview removed.');
      setPendingDelete(null);
      interviews.reload();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  const noApplications = applications.data && applicationOptions.length === 0;

  return (
    <>
      <PageHeader
        title="Interviews"
        description="Schedule each round, record the outcome, and keep your preparation notes beside it."
        actions={
          <>
            <div role="group" aria-label="Show interviews" className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {SCOPES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={scope === option.value}
                  onClick={() => setScope(option.value)}
                  className={cx(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30',
                    scope === option.value
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <ExportButton exporter={exportInterviewCalendar} icon={CalendarPlus} title="Download pending interviews as an .ics file for Google Calendar, Outlook or Apple Calendar">
              Add to calendar
            </ExportButton>
            <Button icon={Plus} onClick={() => setDialog({ mode: 'create' })} disabled={applicationOptions.length === 0}>
              Schedule interview
            </Button>
          </>
        }
      />

      {noApplications && (
        <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
          You need an application before you can schedule an interview. Add one from the Applications page.
        </p>
      )}

      {interviews.error ? (
        <ErrorBanner message={interviews.error.message} onRetry={interviews.reload} />
      ) : !interviews.data ? (
        <ListSkeleton rows={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={scope === 'upcoming' ? 'No upcoming interviews' : 'No interviews recorded yet'}
          description={
            applicationOptions.length === 0
              ? 'Add an application first, then schedule an interview for it.'
              : 'Schedule an interview to see its date, type and preparation notes here.'
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((interview) => (
            <InterviewRow
              key={idOf(interview)}
              interview={interview}
              saving={savingId === idOf(interview)}
              onOutcomeChange={changeOutcome}
              onEdit={(target) => setDialog({ mode: 'edit', interview: target })}
              onDelete={setPendingDelete}
            />
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(dialog)}
        title={dialog?.mode === 'edit' ? 'Edit interview' : 'Schedule an interview'}
        description="Times are shown in your local time zone."
        onClose={closeDialog}
        widthClass="max-w-2xl"
      >
        {dialog && (
          <InterviewForm
            key={dialog.mode === 'edit' ? idOf(dialog.interview) : 'create'}
            applications={formApplications}
            initialValues={dialog.mode === 'edit' ? interviewToFormValues(dialog.interview) : EMPTY_INTERVIEW_FORM}
            submitLabel={dialog.mode === 'edit' ? 'Save changes' : 'Schedule interview'}
            onSubmit={saveInterview}
            onCancel={closeDialog}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this interview?"
        message="The interview and its notes will be removed. The application itself is not affected."
        confirmLabel="Delete interview"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}

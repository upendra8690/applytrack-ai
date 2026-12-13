import { useEffect, useState } from 'react';
import { ClipboardPaste, Link2, Sparkles, WandSparkles } from 'lucide-react';
import { getAiStatus, importJob } from '../services/aiService.js';
import { cx } from '../utils/cx.js';
import Button from './Button.jsx';
import ErrorBanner from './ErrorBanner.jsx';

const MODES = [
  { id: 'url', label: 'From a link', icon: Link2 },
  { id: 'text', label: 'Paste the text', icon: ClipboardPaste },
];

// The job import agent: paste a job link (or the posting text) and Claude fills in the form below.
// Nothing is saved until the user reviews the fields and presses the form's save button.
export default function ImportJobCard({ onImported }) {
  const [enabled, setEnabled] = useState(null);
  const [mode, setMode] = useState('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getAiStatus()
      .then((status) => active && setEnabled(status.enabled))
      .catch(() => active && setEnabled(false));
    return () => {
      active = false;
    };
  }, []);

  if (!enabled) return null; // Hidden while loading and when the server has no AI key.

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (mode === 'url' && !/^https?:\/\/\S+$/i.test(url.trim())) {
      setError('Paste the full link to the job posting, starting with https://');
      return;
    }
    if (mode === 'text' && text.trim().length < 40) {
      setError('Paste the job posting text (at least a few sentences).');
      return;
    }
    setBusy(true);
    try {
      const application = await importJob(mode === 'url' ? { url } : { text });
      onImported(application);
      setUrl('');
      setText('');
    } catch (failure) {
      setError(failure.details?.[0]?.message ?? failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="import-title"
      className="relative mb-8 overflow-hidden rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-violet-50 p-6 shadow-sm dark:border-brand-500/30 dark:from-brand-500/10 dark:via-slate-900 dark:to-violet-500/10"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <WandSparkles className="h-5 w-5 text-brand-600 dark:text-brand-300" aria-hidden="true" />
          <h2 id="import-title" className="text-base font-semibold text-slate-900 dark:text-white">
            Import with AI
          </h2>
        </div>
        <div role="tablist" aria-label="Import from" className="inline-flex rounded-xl bg-white/70 p-1 ring-1 ring-slate-200 dark:bg-slate-900/70 dark:ring-slate-700">
          {MODES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => {
                setMode(id);
                setError('');
              }}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                mode === id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {mode === 'url'
          ? 'Paste a job link and Claude fills in the form below. Some sites, such as LinkedIn, need a sign-in; paste the text for those.'
          : 'Paste the job posting and Claude fills in the form below.'}
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
        {mode === 'url' ? (
          <input
            type="url"
            inputMode="url"
            aria-label="Job posting link"
            placeholder="https://careers.example.com/jobs/senior-frontend-engineer"
            className="input flex-1"
            value={url}
            maxLength={1000}
            onChange={(event) => setUrl(event.target.value)}
          />
        ) : (
          <textarea
            aria-label="Job posting text"
            placeholder="Paste the full job description here…"
            className="input min-h-28 flex-1"
            value={text}
            maxLength={20000}
            onChange={(event) => setText(event.target.value)}
          />
        )}
        <Button type="submit" icon={Sparkles} busy={busy} className="sm:min-w-40">
          {busy ? 'Reading…' : 'Import'}
        </Button>
      </form>
      {busy && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
          Reading the posting. This usually takes 10 to 30 seconds.
        </p>
      )}
      {error && <ErrorBanner message={error} className="mt-3" />}
    </section>
  );
}

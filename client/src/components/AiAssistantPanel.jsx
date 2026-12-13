import { useEffect, useState } from 'react';
import { Copy, FileText, MessagesSquare, Sparkles, Target } from 'lucide-react';
import { useToast } from '../hooks/useToast.js';
import { generateInsight, getAiStatus, listInsights } from '../services/aiService.js';
import { cx } from '../utils/cx.js';
import { formatRelative } from '../utils/formatters.js';
import Button from './Button.jsx';
import Chip from './Chip.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import { Skeleton } from './Skeleton.jsx';

const TOOLS = [
  { id: 'fit', label: 'Job fit', icon: Target, action: 'Analyse my fit' },
  { id: 'cover-letter', label: 'Cover letter', icon: FileText, action: 'Write a cover letter' },
  { id: 'interview-prep', label: 'Interview prep', icon: MessagesSquare, action: 'Prepare me for interviews' },
];

// Claude reads this job and the user's profile, and returns a fit analysis, a cover letter or interview preparation.
// Results are saved on the server, so opening the page again costs nothing.
export default function AiAssistantPanel({ applicationId }) {
  const toast = useToast();
  const [state, setState] = useState({ loading: true, status: null, insights: {}, error: '' });
  const [tool, setTool] = useState('fit');
  const [instructions, setInstructions] = useState('');
  const [busyTool, setBusyTool] = useState(null);
  const [runError, setRunError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getAiStatus(), listInsights(applicationId)])
      .then(([status, insights]) => {
        if (active) setState({ loading: false, status, insights, error: '' });
      })
      .catch((error) => {
        if (active) setState({ loading: false, status: null, insights: {}, error: error.message });
      });
    return () => {
      active = false;
    };
  }, [applicationId]);

  async function run() {
    setBusyTool(tool);
    setRunError('');
    try {
      const insight = await generateInsight(applicationId, tool, tool === 'cover-letter' ? instructions : '');
      setState((current) => ({ ...current, insights: { ...current.insights, [tool]: insight } }));
      toast.success('Your AI insight is ready.');
    } catch (error) {
      setRunError(error.message);
    } finally {
      setBusyTool(null);
    }
  }

  const current = TOOLS.find((item) => item.id === tool);
  const saved = state.insights[tool];

  return (
    <section aria-labelledby="ai-title" className="card overflow-hidden">
      <div className="bg-gradient-to-br from-brand-600 to-violet-600 p-5 text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <h2 id="ai-title" className="text-base font-semibold">
            AI career assistant
          </h2>
        </div>
        <p className="mt-1 text-sm text-white/80">Powered by Claude. Reads this job and your profile.</p>
      </div>

      <div className="p-5">
        {state.loading && <Skeleton className="h-32 w-full" />}
        {state.error && <ErrorBanner message={state.error} />}

        {state.status && !state.status.enabled && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            The AI assistant is switched off on this server. To switch it on, add an <code>ANTHROPIC_API_KEY</code> to{' '}
            <code>server/.env</code> and restart the API. The keyword skill match below still works without it.
          </p>
        )}

        {state.status?.enabled && (
          <>
            <div role="tablist" aria-label="AI tools" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {TOOLS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tool === id}
                  onClick={() => {
                    setTool(id);
                    setRunError('');
                  }}
                  className={cx(
                    'flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition',
                    tool === id
                      ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            <div role="tabpanel" aria-label={current.label} className="mt-5 space-y-4">
              {tool === 'cover-letter' && (
                <div>
                  <label htmlFor="ai-instructions" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Anything to emphasise? (optional)
                  </label>
                  <textarea
                    id="ai-instructions"
                    className="input mt-1.5 min-h-16"
                    maxLength={500}
                    placeholder="For example: mention my open-source work, keep it formal"
                    value={instructions}
                    onChange={(event) => setInstructions(event.target.value)}
                  />
                </div>
              )}

              <Button fullWidth icon={Sparkles} busy={busyTool === tool} onClick={run} disabled={Boolean(busyTool)}>
                {busyTool === tool ? 'Thinking…' : saved ? 'Generate again' : current.action}
              </Button>
              {busyTool === tool && (
                <p className="text-center text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
                  This can take up to a minute.
                </p>
              )}
              {runError && <ErrorBanner message={runError} />}

              {saved && (
                <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                  {tool === 'fit' && <FitResult result={saved.result} />}
                  {tool === 'cover-letter' && <CoverLetterResult result={saved.result} />}
                  {tool === 'interview-prep' && <InterviewPrepResult result={saved.result} />}
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Generated {formatRelative(saved.updatedAt)} by {saved.model}. AI can be wrong, so check it before you rely on it.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function List({ title, items, tone }) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-slate-700 dark:text-slate-200">
            <span aria-hidden="true" className={cx('mt-2 h-1.5 w-1.5 shrink-0 rounded-full', tone)} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function scoreTone(score) {
  if (score >= 75) return 'text-emerald-600 dark:text-emerald-400';
  if (score >= 50) return 'text-amber-600 dark:text-amber-400';
  return 'text-rose-600 dark:text-rose-400';
}

export function FitResult({ result }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <p className={cx('text-4xl font-bold tracking-tight tabular-nums', scoreTone(result.score))}>{result.score}</p>
        <p className="text-sm text-slate-700 dark:text-slate-200">{result.verdict}</p>
      </div>
      <List title="Strengths" items={result.strengths} tone="bg-emerald-500" />
      <List title="Gaps and risks" items={result.gaps} tone="bg-rose-500" />
      <List title="What to do next" items={result.suggestions} tone="bg-brand-500" />
      {result.keywordsToAdd?.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Keywords for your CV (only if true)
          </h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {result.keywordsToAdd.map((word) => (
              <Chip key={word} tone="brand">
                {word}
              </Chip>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CoverLetterResult({ result }) {
  const toast = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${result.subject}\n\n${result.body}`);
      toast.success('Cover letter copied.');
    } catch {
      toast.error('Copy is blocked in this browser. Select the text and copy it instead.');
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">{result.subject}</p>
        <Button variant="secondary" size="sm" icon={Copy} onClick={copy}>
          Copy
        </Button>
      </div>
      <div className="max-h-96 overflow-y-auto rounded-xl bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
        {result.body}
      </div>
    </div>
  );
}

function InterviewPrepResult({ result }) {
  return (
    <div className="space-y-5">
      <ol className="space-y-2">
        {result.questions.map((item, index) => (
          <li key={item.question}>
            <details className="group rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <summary className="cursor-pointer list-none text-sm font-medium text-slate-900 dark:text-white">
                <span className="mr-2 text-slate-400 tabular-nums">{index + 1}.</span>
                {item.question}
                <span className="ml-2 align-middle">
                  <Chip>{item.category}</Chip>
                </span>
              </summary>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p>
                  <span className="font-semibold">Why they ask: </span>
                  {item.whyTheyAsk}
                </p>
                <p>
                  <span className="font-semibold">How to answer: </span>
                  {item.answerTips}
                </p>
              </div>
            </details>
          </li>
        ))}
      </ol>
      <List title="Questions to ask them" items={result.questionsToAsk} tone="bg-violet-500" />
      <List title="Research before the interview" items={result.researchTopics} tone="bg-sky-500" />
    </div>
  );
}

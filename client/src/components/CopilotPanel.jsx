import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, CalendarPlus, Check, ArrowRightLeft, RotateCcw, SendHorizontal, Sparkles, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { askCopilot, getAiStatus } from '../services/aiService.js';
import { updateApplication } from '../services/applicationService.js';
import { createInterview } from '../services/interviewService.js';
import { parseChatText, splitBold, trimHistory } from '../utils/chatText.js';
import { cx } from '../utils/cx.js';
import { notifyDataChanged } from '../utils/dataEvents.js';
import { formatDateTime } from '../utils/formatters.js';

const SUGGESTIONS = [
  'What should I follow up on this week?',
  'Which applications have gone quiet?',
  'Summarise my pipeline and conversion rates',
  'Help me prepare for my next interview',
];

// The job-search copilot: a chat that can read the user's records and propose changes.
// Proposals only happen when the user presses Confirm, through the normal API.
export default function CopilotPanel({ open, onClose }) {
  const { user } = useAuth();
  const [status, setStatus] = useState(null);
  const [turns, setTurns] = useState([]); // { id, role, content, proposals? }
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const endRef = useRef(null);
  const timeZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', []);

  useEffect(() => {
    if (!open || status) return undefined;
    let active = true;
    getAiStatus()
      .then((result) => active && setStatus(result))
      .catch(() => active && setStatus({ enabled: false }));
    return () => {
      active = false;
    };
  }, [open, status]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [turns, busy]);

  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const lastId = useRef(0);
  // Only called from event handlers, never during render.
  const newTurn = (fields) => {
    lastId.current += 1;
    return { id: `t${lastId.current}`, ...fields };
  };

  async function send(text) {
    const content = text.trim();
    if (!content || busy) return;
    setError('');
    setInput('');
    const userTurn = newTurn({ role: 'user', content });
    const next = [...turns, userTurn];
    setTurns(next);
    setBusy(true);
    try {
      const { reply, proposals } = await askCopilot(trimHistory(next), timeZone);
      setTurns((current) => [
        ...current,
        newTurn({ role: 'assistant', content: reply, proposals: proposals.map((p) => ({ ...p, state: 'pending' })) }),
      ]);
    } catch (failure) {
      setError(failure.details?.[0]?.message ?? failure.message);
      // Put the text back so the user can try again without retyping.
      setTurns((current) => current.filter((turn) => turn.id !== userTurn.id));
      setInput(content);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function setProposalState(turnId, proposalId, state, detail = '') {
    setTurns((current) =>
      current.map((turn) =>
        turn.id === turnId
          ? { ...turn, proposals: turn.proposals.map((p) => (p.id === proposalId ? { ...p, state, detail } : p)) }
          : turn
      )
    );
  }

  // The outcome is added to the chat as a short note, so the copilot knows what happened next turn.
  function addNote(content) {
    setTurns((current) => [...current, newTurn({ role: 'assistant', content, note: true })]);
  }

  async function confirm(turnId, proposal) {
    setProposalState(turnId, proposal.id, 'working');
    try {
      if (proposal.type === 'update_status') {
        await updateApplication(proposal.applicationId, { status: proposal.status });
        addNote(`Done: moved ${proposal.jobTitle} at ${proposal.companyName} from ${proposal.fromStatus} to ${proposal.status}.`);
      } else {
        await createInterview({
          application: proposal.applicationId,
          scheduledAt: proposal.scheduledAt,
          interviewType: proposal.interviewType,
          meetingLink: proposal.meetingLink || '',
          prepNotes: proposal.prepNotes || '',
        });
        addNote(
          `Done: scheduled a ${proposal.interviewType} interview with ${proposal.companyName} on ${formatDateTime(proposal.scheduledAt)}.`
        );
      }
      setProposalState(turnId, proposal.id, 'done');
      notifyDataChanged();
    } catch (failure) {
      setProposalState(turnId, proposal.id, 'error', failure.message);
    }
  }

  function dismiss(turnId, proposal) {
    setProposalState(turnId, proposal.id, 'dismissed');
    addNote(`Not done: the user dismissed the suggestion for ${proposal.companyName}.`);
  }

  function newChat() {
    setTurns([]);
    setError('');
    setInput('');
    inputRef.current?.focus();
  }

  const firstName = user?.name?.split(' ')[0] ?? '';

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="copilot-title"
      className={cx(
        'fixed inset-y-0 right-0 z-50 w-full flex-col border-l border-slate-200 bg-white shadow-2xl shadow-slate-900/20 sm:w-[26rem] dark:border-slate-800 dark:bg-slate-950',
        // Hidden (not unmounted) when closed, so the conversation survives closing the panel and changing pages.
        open ? 'flex animate-fade-up motion-reduce:animate-none' : 'hidden'
      )}
    >
      <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="copilot-title" className="text-sm font-semibold">
              Job-search copilot
            </h2>
            <p className="text-xs text-white/75">Reads your records. Changes need your OK.</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={newChat}
            disabled={busy || turns.length === 0}
            aria-label="Start a new chat"
            title="New chat"
            className="rounded-lg p-2 transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the copilot"
            className="rounded-lg p-2 transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
        {status && !status.enabled && (
          <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            The copilot is switched off on this server. Add an <code>ANTHROPIC_API_KEY</code> to <code>server/.env</code> and
            restart the API to switch it on.
          </p>
        )}

        {status?.enabled && turns.length === 0 && (
          <div>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Hi{firstName ? ` ${firstName}` : ''}! I can look through your applications and interviews, spot what needs
              attention, and set things up for you once you confirm.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-left text-sm text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 dark:border-slate-800 dark:text-slate-200 dark:hover:border-brand-500/40 dark:hover:bg-brand-500/10"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((turn) =>
          turn.role === 'user' ? (
            <div key={turn.id} className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-3.5 py-2.5 text-sm whitespace-pre-wrap text-white">
                {turn.content}
              </p>
            </div>
          ) : turn.note ? (
            <p key={turn.id} className="text-center text-xs text-slate-500 dark:text-slate-400">
              {turn.content}
            </p>
          ) : (
            <div key={turn.id} className="space-y-3">
              <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-slate-100 px-3.5 py-2.5 text-sm text-slate-800 dark:bg-slate-900 dark:text-slate-100">
                <ChatText text={turn.content} />
              </div>
              {turn.proposals?.map((proposal) => (
                <ProposalCard
                  key={proposal.id}
                  proposal={proposal}
                  onConfirm={() => confirm(turn.id, proposal)}
                  onDismiss={() => dismiss(turn.id, proposal)}
                />
              ))}
            </div>
          )
        )}

        {busy && (
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400" role="status">
            <span className="flex gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500" />
            </span>
            Looking through your records…
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-200">
            {error}
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="border-t border-slate-200 p-3 dark:border-slate-800"
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            aria-label="Message the copilot"
            placeholder={status?.enabled === false ? 'The copilot is switched off' : 'Ask about your job search…'}
            disabled={status?.enabled === false}
            className="input max-h-36 min-h-11 resize-none"
            value={input}
            maxLength={4000}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                send(input);
              }
            }}
          />
          <button
            type="submit"
            disabled={busy || !input.trim() || status?.enabled === false}
            aria-label="Send"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 disabled:opacity-50"
          >
            <SendHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400">Enter to send, Shift+Enter for a new line. AI can make mistakes.</p>
      </form>
    </div>
  );
}

function Inline({ text }) {
  return splitBold(text).map((part, index) =>
    part.bold ? (
      <strong key={index} className="font-semibold">
        {part.text}
      </strong>
    ) : (
      <span key={index}>{part.text}</span>
    )
  );
}

export function ChatText({ text }) {
  return (
    <div className="space-y-2">
      {parseChatText(text).map((block, index) =>
        block.type === 'ul' ? (
          <ul key={index} className="list-disc space-y-1 pl-5">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Inline text={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index}>
            <Inline text={block.text} />
          </p>
        )
      )}
    </div>
  );
}

function ProposalCard({ proposal, onConfirm, onDismiss }) {
  const isStatus = proposal.type === 'update_status';
  const Icon = isStatus ? ArrowRightLeft : CalendarPlus;
  const finished = ['done', 'dismissed'].includes(proposal.state);

  return (
    <div
      className={cx(
        'rounded-xl border p-3.5 text-sm transition',
        proposal.state === 'done'
          ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10'
          : proposal.state === 'dismissed'
            ? 'border-slate-200 opacity-60 dark:border-slate-800'
            : 'border-brand-200 bg-brand-50/60 dark:border-brand-500/30 dark:bg-brand-500/10'
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-slate-900 dark:text-white">
            {isStatus
              ? `Move to ${proposal.status}`
              : `Schedule a ${proposal.interviewType} interview`}
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            {proposal.jobTitle} at {proposal.companyName}
            {isStatus ? ` · now ${proposal.fromStatus}` : ` · ${formatDateTime(proposal.scheduledAt)}`}
          </p>
          {proposal.reason && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{proposal.reason}</p>}
          {proposal.state === 'error' && <p className="mt-1 text-xs text-rose-600 dark:text-rose-300">{proposal.detail}</p>}
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        {proposal.state === 'done' && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Done
          </span>
        )}
        {proposal.state === 'dismissed' && <span className="text-xs text-slate-500">Dismissed</span>}
        {!finished && (
          <>
            <button
              type="button"
              onClick={onDismiss}
              disabled={proposal.state === 'working'}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200/60 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={proposal.state === 'working'}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-500 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {proposal.state === 'working' ? 'Working…' : proposal.state === 'error' ? 'Try again' : 'Confirm'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

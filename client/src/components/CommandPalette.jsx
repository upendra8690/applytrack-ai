import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Bot,
  Briefcase,
  CalendarClock,
  CalendarPlus,
  CornerDownLeft,
  FileSpreadsheet,
  KanbanSquare,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  UserRound,
} from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce.js';
import { useTheme } from '../hooks/useTheme.js';
import { useToast } from '../hooks/useToast.js';
import { listApplications } from '../services/applicationService.js';
import { exportApplicationsCsv, exportInterviewCalendar } from '../services/exportService.js';
import { cx } from '../utils/cx.js';
import { idOf } from '../utils/mappers.js';
import { matchesQuery } from '../utils/search.js';
import StatusBadge from './StatusBadge.jsx';

// Opens with Ctrl+K (Cmd+K on a Mac). Type to jump to a page, run an action, or open an application.
export default function CommandPalette({ open, onClose, onOpenCopilot }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { toggleTheme } = useTheme();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [results, setResults] = useState({ query: '', items: [] });
  const search = useDebounce(query.trim(), 200);

  const actions = useMemo(() => {
    async function runExport(fn, label) {
      try {
        const name = await fn();
        toast.success(`Downloaded ${name}.`);
      } catch (error) {
        toast.error(error.message || `Could not download the ${label}.`);
      }
    }
    return [
      { id: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard, run: () => navigate('/') },
      { id: 'board', label: 'Go to Board', icon: KanbanSquare, run: () => navigate('/board') },
      { id: 'applications', label: 'Go to Applications', icon: Briefcase, run: () => navigate('/applications') },
      { id: 'interviews', label: 'Go to Interviews', icon: CalendarClock, run: () => navigate('/interviews') },
      { id: 'profile', label: 'Go to Profile', icon: UserRound, run: () => navigate('/profile') },
      { id: 'new', label: 'New application', icon: Plus, run: () => navigate('/applications/new') },
      { id: 'csv', label: 'Export applications to CSV', icon: FileSpreadsheet, run: () => runExport(exportApplicationsCsv, 'CSV file') },
      { id: 'ics', label: 'Add interviews to my calendar (.ics)', icon: CalendarPlus, run: () => runExport(exportInterviewCalendar, 'calendar file') },
      { id: 'theme', label: 'Toggle dark mode', icon: Moon, run: toggleTheme },
      ...(onOpenCopilot ? [{ id: 'copilot', label: 'Ask the AI copilot', icon: Bot, run: onOpenCopilot }] : []),
    ];
  }, [navigate, toast, toggleTheme, onOpenCopilot]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  // Applications matching the search text, fetched from the API.
  useEffect(() => {
    if (!open || search.length < 2) return undefined;
    let current = true;
    listApplications({ search, limit: 6 })
      .then((response) => {
        if (current) setResults({ query: search, items: response.data });
      })
      .catch(() => {
        if (current) setResults({ query: search, items: [] });
      });
    return () => {
      current = false;
    };
  }, [open, search]);

  const trimmed = query.trim();
  const matchedActions = actions.filter((action) => matchesQuery(action.label, trimmed));
  const matchedApplications = trimmed.length >= 2 && results.query === search ? results.items : [];
  const items = [
    ...matchedActions.map((action) => ({ key: action.id, kind: 'action', action })),
    ...matchedApplications.map((application) => ({ key: idOf(application), kind: 'application', application })),
  ];
  const activeIndex = Math.min(active, Math.max(0, items.length - 1));

  if (!open) return null;

  function close() {
    setQuery('');
    setActive(0);
    onClose();
  }

  function choose(item) {
    close();
    if (item.kind === 'action') item.action.run();
    else navigate(`/applications/${idOf(item.application)}/edit`);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((activeIndex + 1) % Math.max(1, items.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((activeIndex - 1 + items.length) % Math.max(1, items.length));
    } else if (event.key === 'Enter' && items[activeIndex]) {
      event.preventDefault();
      choose(items[activeIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      // The search box is the only focusable control; results are chosen with the arrow keys.
      // Keeping Tab here stops focus from escaping to the page behind the dialog.
      event.preventDefault();
    }
  }

  return (
    <div className="fixed inset-0 z-[65] flex items-start justify-center p-4 pt-[12vh]">
      <div aria-hidden="true" className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-up motion-reduce:animate-none dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={items[activeIndex] ? `command-${items[activeIndex].key}` : undefined}
            aria-label="Search pages, actions and applications"
            placeholder="Search pages, actions and applications…"
            className="h-14 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            value={query}
            maxLength={100}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 sm:block dark:border-slate-700">
            ESC
          </kbd>
        </div>

        <ul id="command-results" role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">Nothing matches “{trimmed}”.</li>
          )}
          {items.map((item, index) => {
            const selected = index === activeIndex;
            const Icon = item.kind === 'action' ? item.action.icon : Briefcase;
            return (
              <li
                key={`${item.kind}-${item.key}`}
                id={`command-${item.key}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(item)}
                className={cx(
                  'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                  selected ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200' : 'text-slate-700 dark:text-slate-200'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.kind === 'action' ? (
                  <span className="flex-1">{item.action.label}</span>
                ) : (
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                    <span className="truncate">
                      {item.application.jobTitle}
                      <span className="text-slate-500 dark:text-slate-400"> at {item.application.companyName}</span>
                    </span>
                    <StatusBadge status={item.application.status} />
                  </span>
                )}
                {selected && <CornerDownLeft className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

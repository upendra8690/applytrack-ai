import { History } from 'lucide-react';
import { formatDateTime } from '../utils/formatters.js';
import { statusStyle } from '../utils/statusConfig.js';
import { cx } from '../utils/cx.js';

// Every status this application has had, newest first. The server records each change.
export default function StatusTimeline({ history = [] }) {
  if (history.length === 0) return null;
  const entries = [...history].reverse();

  return (
    <section aria-labelledby="timeline-title" className="card p-6">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
        <h2 id="timeline-title" className="text-base font-semibold text-slate-900 dark:text-white">
          Status timeline
        </h2>
      </div>
      <ol className="mt-5 space-y-4 border-l border-slate-200 pl-5 dark:border-slate-800">
        {entries.map((entry, index) => (
          <li key={`${entry.status}-${entry.changedAt}`} className="relative">
            <span
              aria-hidden="true"
              className={cx(
                'absolute top-1 -left-[1.6rem] h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-slate-900',
                statusStyle(entry.status).dot
              )}
            />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              {entry.status}
              {index === 0 && <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">current</span>}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{formatDateTime(entry.changedAt)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

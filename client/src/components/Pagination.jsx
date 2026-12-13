import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button.jsx';

export default function Pagination({ page, totalPages, total, limit, onChange, disabled = false }) {
  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav aria-label="Pagination" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing <span className="font-medium text-slate-700 dark:text-slate-200">{from}–{to}</span> of{' '}
        <span className="font-medium text-slate-700 dark:text-slate-200">{total}</span>
      </p>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <Button variant="secondary" size="sm" icon={ChevronLeft} onClick={() => onChange(page - 1)} disabled={disabled || page <= 1}>
          Previous
        </Button>
        <span className="text-sm text-slate-600 dark:text-slate-300">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(page + 1)}
          disabled={disabled || page >= totalPages}
        >
          <span className="inline-flex items-center gap-1">
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Button>
      </div>
    </nav>
  );
}

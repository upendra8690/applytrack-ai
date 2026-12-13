import { Loader } from 'lucide-react';
import { cx } from '../utils/cx.js';

// Loading placeholders keep the layout steady while data arrives.
export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={cx('animate-pulse rounded-lg bg-slate-200/80 dark:bg-slate-800', className)} />;
}

export function StatSkeleton() {
  return (
    <div className="card p-5" role="status">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-8 w-20" />
      <Skeleton className="mt-3 h-3 w-36" />
    </div>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="card flex items-center gap-4 p-5">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
          <Skeleton className="hidden h-4 w-24 md:block" />
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div role="status" className="card space-y-5 p-6">
      <span className="sr-only">Loading…</span>
      <div className="grid gap-5 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md space-y-4 px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400"
    >
      <Loader className="h-6 w-6 animate-spin text-brand-600 dark:text-brand-400" aria-hidden="true" />
      <span>Loading your workspace…</span>
    </div>
  );
}

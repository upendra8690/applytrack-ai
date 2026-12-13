// Badge classes (Tailwind) and chart colours (hex, because Recharts needs real colour values) for each status.
export const STATUS_STYLES = {
  Wishlist: {
    label: 'Wishlist',
    dot: 'bg-slate-400',
    badge: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700',
    chart: '#94a3b8',
  },
  Applied: {
    label: 'Applied',
    dot: 'bg-sky-500',
    badge: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30',
    chart: '#0ea5e9',
  },
  Assessment: {
    label: 'Assessment',
    dot: 'bg-violet-500',
    badge: 'bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30',
    chart: '#8b5cf6',
  },
  Interview: {
    label: 'Interview',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
    chart: '#f59e0b',
  },
  Offer: {
    label: 'Offer',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
    chart: '#10b981',
  },
  Rejected: {
    label: 'Rejected',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30',
    chart: '#f43f5e',
  },
};

// An unknown status should not break the screen. It keeps its own name with neutral colours.
export function statusStyle(status) {
  return STATUS_STYLES[status]
    ? STATUS_STYLES[status]
    : { ...STATUS_STYLES.Wishlist, label: String(status ?? 'Unknown') };
}

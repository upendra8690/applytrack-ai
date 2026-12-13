import { createContext, useCallback, useMemo, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { cx } from '../utils/cx.js';

export const ToastContext = createContext(null);

const TONES = {
  success: { Icon: CircleCheck, className: 'text-emerald-600 dark:text-emerald-400' },
  error: { Icon: CircleAlert, className: 'text-rose-600 dark:text-rose-400' },
  info: { Icon: Info, className: 'text-brand-600 dark:text-brand-400' },
};

const DISMISS_AFTER_MS = 4500;
const MAX_VISIBLE = 3;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const lastId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, tone = 'success') => {
      lastId.current += 1;
      const id = lastId.current;
      setToasts((items) => [...items.slice(-(MAX_VISIBLE - 1)), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), DISMISS_AFTER_MS);
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      notify,
      dismiss,
      success: (message) => notify(message, 'success'),
      error: (message) => notify(message, 'error'),
      info: (message) => notify(message, 'info'),
    }),
    [notify, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-3 p-4 sm:items-end sm:p-6"
      >
        {toasts.map((toast) => {
          const { Icon, className } = TONES[toast.tone] ?? TONES.info;
          return (
            <div
              key={toast.id}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/10 animate-fade-up motion-reduce:animate-none dark:border-slate-700 dark:bg-slate-900"
            >
              <Icon className={cx('mt-0.5 h-5 w-5 shrink-0', className)} aria-hidden="true" />
              <p className="flex-1 text-sm text-slate-700 dark:text-slate-200">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-slate-400 transition hover:text-slate-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

import logoUrl from '../assets/logo.svg';

export default function Logo({ showName = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={logoUrl} alt="" width="36" height="36" className="h-9 w-9 shrink-0 rounded-xl shadow-sm shadow-brand-600/20" />
      {showName && (
        <span className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">
          ApplyTrack <span className="text-brand-600 dark:text-brand-400">AI</span>
        </span>
      )}
    </div>
  );
}

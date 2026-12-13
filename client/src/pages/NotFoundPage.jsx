import { Link } from 'react-router';
import Logo from '../components/Logo.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { buttonClass } from '../utils/buttonStyles.js';

export default function NotFoundPage() {
  usePageTitle('Page not found');

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-slate-50 px-6 text-center dark:bg-slate-950">
      <Logo />
      <div>
        <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">This page does not exist</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The link may be out of date, or the page may have moved.</p>
      </div>
      <Link to="/" className={buttonClass()}>
        Go to dashboard
      </Link>
    </div>
  );
}

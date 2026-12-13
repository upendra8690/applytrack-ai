import { Outlet } from 'react-router';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-[32rem] bg-linear-to-b from-brand-100/80 via-brand-50/40 to-transparent blur-3xl dark:from-brand-600/20 dark:via-transparent"
      />
      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pt-4 pb-16 sm:px-6">
        <div className="w-full max-w-md animate-fade-up motion-reduce:animate-none">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

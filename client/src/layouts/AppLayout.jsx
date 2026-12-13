import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Bot, Briefcase, CalendarClock, KanbanSquare, LayoutDashboard, LogOut, Menu, Search, UserRound, X } from 'lucide-react';
import Button from '../components/Button.jsx';
import CommandPalette from '../components/CommandPalette.jsx';
import CopilotPanel from '../components/CopilotPanel.jsx';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { cx } from '../utils/cx.js';
import { initialsOf } from '../utils/formatters.js';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/board', label: 'Board', icon: KanbanSquare },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

function SidebarBody({ onNavigate, onSignOut, onSearch }) {
  const { user } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>

      <div className="px-3 pt-2">
        <button
          type="button"
          onClick={onSearch}
          className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-500 transition hover:border-slate-300 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span className="flex-1 text-left">Search…</span>
          <kbd className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold dark:bg-slate-800">Ctrl K</kbd>
        </button>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
          >
            {initialsOf(user?.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" icon={LogOut} onClick={onSignOut}>
            Sign out
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);

  // Ctrl+K (Cmd+K on a Mac) opens the command palette from anywhere in the app.
  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setNavOpen(false);
        setPaletteOpen((open) => !open);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  function openPalette() {
    setNavOpen(false);
    setPaletteOpen(true);
  }
  const { logout } = useAuth();
  const toast = useToast();

  // Escape closes the navigation drawer on small screens.
  useEffect(() => {
    if (!navOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') setNavOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navOpen]);

  function closeNav() {
    setNavOpen(false);
  }

  function signOut() {
    logout();
    toast.info('You have signed out.');
  }

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg dark:focus:bg-slate-900"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        <SidebarBody onSignOut={signOut} onSearch={openPalette} />
      </aside>

      {navOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={closeNav}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
          />
          <aside
            id="mobile-navigation"
            className="absolute inset-y-0 left-0 w-72 max-w-[85%] border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="absolute top-3 right-3 z-10">
              <Button variant="ghost" size="sm" icon={X} aria-label="Close navigation" onClick={closeNav} />
            </div>
            <SidebarBody onNavigate={closeNav} onSignOut={signOut} onSearch={openPalette} />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/85 px-4 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/85">
        <Button
          variant="ghost"
          size="sm"
          icon={Menu}
          aria-label="Open navigation"
          aria-expanded={navOpen}
          aria-controls="mobile-navigation"
          onClick={() => setNavOpen(true)}
        />
        <Logo />
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" icon={Search} aria-label="Search" onClick={openPalette} />
          <ThemeToggle />
        </div>
      </header>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenCopilot={() => setCopilotOpen(true)}
      />

      {!copilotOpen && (
        <button
          type="button"
          onClick={() => setCopilotOpen(true)}
          aria-label="Open the AI copilot"
          className="group fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/40 motion-reduce:transition-none"
        >
          <Bot className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Copilot</span>
        </button>
      )}
      <CopilotPanel open={copilotOpen} onClose={() => setCopilotOpen(false)} />

      <main id="main-content" className="px-4 py-8 sm:px-6 lg:ml-64 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl animate-fade-up motion-reduce:animate-none">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

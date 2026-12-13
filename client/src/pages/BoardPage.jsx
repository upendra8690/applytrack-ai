import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Building2, GripVertical, MapPin, Plus } from 'lucide-react';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useToast } from '../hooks/useToast.js';
import { listApplications, updateApplication } from '../services/applicationService.js';
import { buttonClass } from '../utils/buttonStyles.js';
import { APPLICATION_STATUSES } from '../utils/constants.js';
import { cx } from '../utils/cx.js';
import { formatRelative } from '../utils/formatters.js';
import { idOf } from '../utils/mappers.js';
import { statusStyle } from '../utils/statusConfig.js';

// The API returns at most 100 records per request, so the board shows the 100 most recent applications.
const BOARD_LIMIT = 100;

// A Kanban board: one column per status. Drag a card to another column, or use its "Move to" menu
// (which also works with a keyboard and on touch screens), to change its status.
export default function BoardPage() {
  usePageTitle('Board');
  const toast = useToast();
  const list = useAsync(() => listApplications({ limit: BOARD_LIMIT, sort: 'newest' }), []);
  const [cards, setCards] = useState(null);
  const [loadedFrom, setLoadedFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  // When a fresh list arrives, the board starts from it. Moves after that update "cards" locally.
  if (list.data && list.data !== loadedFrom) {
    setLoadedFrom(list.data);
    setCards(list.data.data);
  }

  const columns = useMemo(() => {
    const grouped = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, []]));
    for (const card of cards ?? []) (grouped[card.status] ??= []).push(card);
    return grouped;
  }, [cards]);

  // Optimistic: the card moves at once, and moves back if the server refuses.
  async function move(card, status) {
    if (card.status === status) return;
    const id = idOf(card);
    const previous = card.status;
    setCards((items) => items.map((item) => (idOf(item) === id ? { ...item, status } : item)));
    try {
      const saved = await updateApplication(id, { status });
      setCards((items) => items.map((item) => (idOf(item) === id ? saved : item)));
      toast.success(`${card.companyName} moved to ${status}.`);
    } catch (error) {
      setCards((items) => items.map((item) => (idOf(item) === id ? { ...item, status: previous } : item)));
      toast.error(error.message);
    }
  }

  function handleDrop(event, status) {
    event.preventDefault();
    setDragOver(null);
    const id = event.dataTransfer.getData('text/plain');
    const card = cards?.find((item) => idOf(item) === id);
    if (card) move(card, status);
  }

  const total = list.data?.pagination?.total ?? 0;

  return (
    <>
      <PageHeader
        title="Board"
        description="Drag a card to another column to change its status."
        actions={
          <Link to="/applications/new" className={buttonClass()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New application
          </Link>
        }
      />

      {list.error && <ErrorBanner message={list.error.message} onRetry={list.reload} className="mb-6" />}

      {!cards && !list.error && (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
          {APPLICATION_STATUSES.map((status) => (
            <Skeleton key={status} className="h-64 w-full" />
          ))}
        </div>
      )}

      {cards && cards.length === 0 && (
        <EmptyState
          title="Your board is empty"
          description="Add an application and it appears here in its status column."
          action={
            <Link to="/applications/new" className={buttonClass()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add an application
            </Link>
          }
        />
      )}

      {cards && cards.length > 0 && (
        <>
          {total > BOARD_LIMIT && (
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
              Showing the {BOARD_LIMIT} most recent of {total} applications. Use the Applications list to see the rest.
            </p>
          )}
          {/* Columns keep a readable width and scroll sideways; only very wide screens fit all six at once. */}
          <div className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 2xl:mx-0 2xl:grid 2xl:grid-cols-6 2xl:overflow-visible 2xl:px-0">
            {APPLICATION_STATUSES.map((status) => (
              <section
                key={status}
                aria-label={`${status} column`}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = 'move';
                  if (dragOver !== status) setDragOver(status);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setDragOver(null);
                }}
                onDrop={(event) => handleDrop(event, status)}
                className={cx(
                  'flex w-64 shrink-0 snap-start flex-col rounded-2xl border bg-slate-100/70 p-3 transition 2xl:w-auto dark:bg-slate-900/60',
                  dragOver === status
                    ? 'border-brand-400 ring-4 ring-brand-500/15'
                    : 'border-transparent'
                )}
              >
                <header className="mb-3 flex items-center justify-between px-1">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <span className={cx('h-2 w-2 rounded-full', statusStyle(status).dot)} aria-hidden="true" />
                    {status}
                  </h2>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500 tabular-nums dark:bg-slate-800 dark:text-slate-400">
                    {columns[status].length}
                  </span>
                </header>
                <ul className="flex min-h-24 flex-1 flex-col gap-2.5">
                  {columns[status].map((card) => (
                    <BoardCard key={idOf(card)} card={card} onMove={move} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function BoardCard({ card, onMove }) {
  const id = idOf(card);
  return (
    <li
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', id);
        event.dataTransfer.effectAllowed = 'move';
      }}
      className="group cursor-grab rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing motion-reduce:transition-none dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start gap-2">
        <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-400 dark:text-slate-600" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <Link
            to={`/applications/${id}/edit`}
            title={card.jobTitle}
            className="line-clamp-2 text-sm leading-snug font-semibold break-words text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
          >
            {card.jobTitle}
          </Link>
          {/* The ellipsis goes on an inner span: "truncate" has no effect on the text of a flex container. */}
          <p className="mt-1 flex min-w-0 items-center gap-1 text-xs text-slate-500 dark:text-slate-400" title={card.companyName}>
            <Building2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{card.companyName}</span>
          </p>
          {card.location && (
            <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-slate-500 dark:text-slate-400" title={card.location}>
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{card.location}</span>
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <p className="text-[11px] text-slate-400">Updated {formatRelative(card.updatedAt)}</p>
        <select
          aria-label={`Move ${card.jobTitle} at ${card.companyName} to another status`}
          value={card.status}
          onChange={(event) => onMove(card, event.target.value)}
          className="block w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === card.status ? status : `Move to ${status}`}
            </option>
          ))}
        </select>
      </div>
    </li>
  );
}

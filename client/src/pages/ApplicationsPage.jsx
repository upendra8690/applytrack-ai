import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { FileSpreadsheet, Plus, Search } from 'lucide-react';
import ApplicationTable from '../components/ApplicationTable.jsx';
import ExportButton from '../components/ExportButton.jsx';
import { exportApplicationsCsv } from '../services/exportService.js';
import Button from '../components/Button.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import { ListSkeleton } from '../components/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useToast } from '../hooks/useToast.js';
import { deleteApplication, listApplications } from '../services/applicationService.js';
import { APPLICATION_STATUSES, PAGE_SIZE, SORT_OPTIONS } from '../utils/constants.js';
import { buttonClass } from '../utils/buttonStyles.js';
import { idOf } from '../utils/mappers.js';

const EMPTY_FILTERS = { search: '', status: '', location: '', sort: 'newest' };

export default function ApplicationsPage() {
  usePageTitle('Applications');
  const toast = useToast();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Text filters wait briefly after the last keystroke, so the API is not called on every letter.
  const search = useDebounce(filters.search.trim(), 300);
  const location = useDebounce(filters.location.trim(), 300);

  const query = useMemo(
    () => ({ search, location, status: filters.status, sort: filters.sort, page, limit: PAGE_SIZE }),
    [search, location, filters.status, filters.sort, page]
  );
  const list = useAsync(() => listApplications(query), [query]);
  const pagination = list.data?.pagination;
  const applications = list.data?.data ?? [];
  const filtersActive = Boolean(filters.search.trim() || filters.location.trim() || filters.status);

  // When the last row of the last page is removed, move back to the new last page.
  useEffect(() => {
    if (pagination && page > pagination.totalPages) setPage(pagination.totalPages);
  }, [pagination, page]);

  function updateFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  async function confirmDelete() {
    const target = pendingDelete;
    setDeleting(true);
    try {
      await deleteApplication(idOf(target));
      toast.success(`Removed ${target.jobTitle} at ${target.companyName}.`);
      setPendingDelete(null);
      list.reload();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  let content;
  if (list.error) {
    content = <ErrorBanner message={list.error.message} onRetry={list.reload} />;
  } else if (!list.data) {
    content = <ListSkeleton rows={5} />;
  } else if (applications.length === 0) {
    content = filtersActive ? (
      <EmptyState
        icon={Search}
        title="No applications match these filters"
        description="Try a shorter search, or clear the filters to see everything."
        action={
          <Button variant="secondary" onClick={clearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        title="No applications yet"
        description="Add the first role you are considering. Everything on the dashboard is calculated from these records."
        action={
          <Link to="/applications/new" className={buttonClass()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add your first application
          </Link>
        }
      />
    );
  } else {
    content = (
      <div className="space-y-5">
        <ApplicationTable applications={applications} onDelete={setPendingDelete} />
        <Pagination
          page={page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={PAGE_SIZE}
          onChange={setPage}
          disabled={list.loading}
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Applications"
        description={pagination ? `${pagination.total} tracked in total.` : 'Every role you are tracking.'}
        actions={
          <>
            <ExportButton exporter={exportApplicationsCsv} icon={FileSpreadsheet} disabled={!pagination?.total}>
              Export CSV
            </ExportButton>
            <Link to="/applications/new" className={buttonClass()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New application
            </Link>
          </>
        }
      />

      <div className="card mb-6 grid gap-3 p-4 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div className="relative">
          <Search className="pointer-events-none absolute inset-y-0 left-3.5 my-auto h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search by company or job title"
            placeholder="Search company or job title"
            className="input"
            style={{ paddingLeft: '2.5rem' }}
            value={filters.search}
            maxLength={100}
            onChange={(event) => updateFilter('search', event.target.value)}
          />
        </div>
        <select
          aria-label="Filter by status"
          className="input"
          value={filters.status}
          onChange={(event) => updateFilter('status', event.target.value)}
        >
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <input
          aria-label="Filter by location"
          placeholder="Location"
          className="input"
          value={filters.location}
          maxLength={100}
          onChange={(event) => updateFilter('location', event.target.value)}
        />
        <select
          aria-label="Sort order"
          className="input"
          value={filters.sort}
          onChange={(event) => updateFilter('sort', event.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {filtersActive && (
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
          >
            Clear filters
          </button>
        </div>
      )}

      {content}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this application?"
        message={
          pendingDelete
            ? `${pendingDelete.jobTitle} at ${pendingDelete.companyName} and its interviews will be removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete application"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}

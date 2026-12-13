import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Briefcase, CalendarClock, Check, Plus, Target, TrendingUp, X } from 'lucide-react';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusDonut from '../components/StatusDonut.jsx';
import TrendChart from '../components/TrendChart.jsx';
import { Skeleton, StatSkeleton } from '../components/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getDashboardSummary, getDashboardTrends } from '../services/dashboardService.js';
import { TREND_PERIODS } from '../utils/constants.js';
import { buttonClass } from '../utils/buttonStyles.js';
import { cx } from '../utils/cx.js';
import { formatDateTime, formatPercent, formatRelative, formatTrendLabel, greetingFor } from '../utils/formatters.js';
import { idOf } from '../utils/mappers.js';

// Every figure on this page is calculated from the signed-in user's own records. Nothing here is sample data.
export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [period, setPeriod] = useState('weekly');
  const timeZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', []);

  const summary = useAsync(() => getDashboardSummary(), []);
  const trend = useAsync(() => getDashboardTrends(period, timeZone), [period, timeZone]);

  const data = summary.data;
  const trendPoints = useMemo(
    () => (trend.data?.points ?? []).map((point) => ({ ...point, display: formatTrendLabel(point.label) })),
    [trend.data]
  );
  const trendHasData = trendPoints.some((point) => point.count > 0);
  const firstName = user?.name?.split(' ')[0] ?? '';
  const greeting = firstName ? `${greetingFor()}, ${firstName}` : greetingFor();

  return (
    <>
      <PageHeader
        title={greeting}
        description="Here is where your job search stands today."
        actions={
          <Link to="/applications/new" className={buttonClass()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New application
          </Link>
        }
      />

      {summary.error && <ErrorBanner message={summary.error.message} onRetry={summary.reload} className="mb-6" />}

      {data && data.totals.total === 0 && (
        <div className="card mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Start with one application</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Add a role you are considering. The numbers below are calculated only from what you enter.
            </p>
          </div>
          <Link to="/applications/new" className={buttonClass({ variant: 'secondary' })}>
            Add an application
          </Link>
        </div>
      )}

      <section aria-label="Key numbers" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {!data && summary.loading
          ? Array.from({ length: 6 }, (_, index) => <StatSkeleton key={index} />)
          : data && (
              <>
                <StatCard label="Total applications" value={data.totals.total} icon={Briefcase} hint="Every role you have tracked" />
                <StatCard label="Applied" value={data.totals.applied} icon={Target} tone="sky" hint="Everything except Wishlist" />
                <StatCard
                  label="Interviews scheduled"
                  value={data.totals.interviewsScheduled}
                  icon={CalendarClock}
                  tone="amber"
                  hint="Upcoming and still pending"
                />
                <StatCard label="Offers" value={data.totals.offers} icon={Check} tone="emerald" hint="Roles that reached an offer" />
                <StatCard label="Rejected" value={data.totals.rejected} icon={X} tone="rose" hint="Applications marked rejected" />
                <StatCard
                  label="Success rate"
                  value={formatPercent(data.rates.successRate)}
                  icon={TrendingUp}
                  tone="emerald"
                  hint={
                    data.rates.successRate === null
                      ? 'Shows once you have applied somewhere'
                      : 'Offers out of applications sent'
                  }
                />
              </>
            )}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="trend-title" className="card p-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="trend-title" className="text-base font-semibold text-slate-900 dark:text-white">
                Applications over time
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Counted by applied date, in your time zone ({timeZone}).
              </p>
            </div>
            <div role="group" aria-label="Chart period" className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {TREND_PERIODS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={period === option.value}
                  onClick={() => setPeriod(option.value)}
                  className={cx(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30',
                    period === option.value
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            {trend.error ? (
              <ErrorBanner message={trend.error.message} onRetry={trend.reload} />
            ) : trend.loading && !trend.data ? (
              <Skeleton className="h-64 w-full" />
            ) : trendHasData ? (
              <TrendChart points={trendPoints} isDark={isDark} />
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="No applied dates in this period"
                description="Applications appear here once they have an applied date. Wishlist roles are not counted yet."
              />
            )}
          </div>
        </section>

        <section aria-labelledby="status-title" className="card p-6">
          <h2 id="status-title" className="text-base font-semibold text-slate-900 dark:text-white">
            Pipeline by status
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Where each application stands right now.</p>
          <div className="mt-6">
            {!data ? (
              summary.loading ? <Skeleton className="h-48 w-full" /> : null
            ) : data.totals.total > 0 ? (
              <StatusDonut rows={data.statusBreakdown} total={data.totals.total} isDark={isDark} />
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Nothing to chart until you add an application.</p>
            )}
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="upcoming-title" className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="upcoming-title" className="text-base font-semibold text-slate-900 dark:text-white">
              Upcoming interviews
            </h2>
            <Link to="/interviews" className="text-sm font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400">
              View all
            </Link>
          </div>
          <div className="mt-5">
            {!data ? (
              summary.loading ? <Skeleton className="h-16 w-full" /> : null
            ) : data.upcomingInterviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No upcoming interviews are pending. Schedule one from the Interviews page when you hear back.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.upcomingInterviews.map((interview) => (
                  <li key={idOf(interview)} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {interview.application?.companyName ?? 'Application'}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {[interview.application?.jobTitle, interview.interviewType].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm text-slate-700 dark:text-slate-200">{formatDateTime(interview.scheduledAt)}</p>
                      <p className="text-xs text-brand-600 dark:text-brand-400">{formatRelative(interview.scheduledAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section aria-labelledby="activity-title" className="card p-6">
          <h2 id="activity-title" className="text-base font-semibold text-slate-900 dark:text-white">
            Recent activity
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your most recently changed applications.</p>
          <div className="mt-5">
            {!data ? (
              summary.loading ? <Skeleton className="h-16 w-full" /> : null
            ) : data.recentActivity.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">Changes you make to applications will appear here.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.recentActivity.map((item) => (
                  <li key={idOf(item)} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <Link
                        to={`/applications/${idOf(item)}/edit`}
                        className="block truncate text-sm font-medium text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
                      >
                        {item.jobTitle}
                      </Link>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.companyName} · Updated {formatRelative(item.updatedAt)}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section aria-labelledby="conversion-title" className="card p-6">
          <h2 id="conversion-title" className="text-base font-semibold text-slate-900 dark:text-white">
            Conversion
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            How far applications get. Every status change is recorded, so a role that reached interview and was later
            rejected still counts as interviewed.
          </p>
          <div className="mt-5 space-y-6">
            <Rate
              label="Reached interview or offer"
              value={data?.rates.interviewConversionRate}
              hint="Out of the applications you have sent"
            />
            <Rate
              label="Offer after interview"
              value={data?.rates.offerConversionRate}
              hint="Out of the applications that reached interview or offer"
            />
            {data?.funnel && <Funnel stages={data.funnel} />}
          </div>
        </section>
      </div>
    </>
  );
}

// Applications that reached each stage or a later one. Bars are relative to the Applied stage.
function Funnel({ stages }) {
  const top = stages[0]?.count ?? 0;
  if (top === 0) return null;

  return (
    <div>
      <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">Pipeline funnel</h3>
      <ol className="mt-3 space-y-2">
        {stages.map(({ stage, count }) => (
          <li key={stage} className="grid grid-cols-[6rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
            <span className="text-slate-600 dark:text-slate-300">{stage}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="presentation">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500"
                style={{ width: `${Math.round((count / top) * 100)}%` }}
              />
            </span>
            <span className="text-right font-semibold text-slate-900 tabular-nums dark:text-white">{count}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Rate({ label, value, hint }) {
  const width = value === null || value === undefined ? 0 : Math.min(100, Math.max(0, value));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{label}</p>
        <p className="text-sm font-semibold text-slate-900 dark:text-white">{formatPercent(value)}</p>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        role="presentation"
      >
        <div className="h-full rounded-full bg-brand-500 transition-all duration-500 motion-reduce:transition-none" style={{ width: `${width}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    </div>
  );
}

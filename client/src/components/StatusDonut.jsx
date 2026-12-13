import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { cx } from '../utils/cx.js';
import { statusStyle } from '../utils/statusConfig.js';

// rows: [{ status, count }] in pipeline order. The legend beside the ring gives the same numbers as text.
export default function StatusDonut({ rows, total, isDark }) {
  const slices = rows.filter((row) => row.count > 0);
  const tooltipStyle = isDark
    ? { background: '#0f172a', border: '1px solid #1e293b', color: '#e2e8f0' }
    : { background: '#ffffff', border: '1px solid #e2e8f0', color: '#0f172a' };

  // The ring and legend sit side by side only when the card itself is wide enough (a container query).
  // A screen-width breakpoint is not enough: on large screens this card is a narrow column, and the
  // ring used to overlap the legend there.
  return (
    <div className="@container">
      <div className="grid items-center gap-6 @md:grid-cols-2">
        <div className="relative mx-auto h-48 w-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="count"
                nameKey="status"
                innerRadius="68%"
                outerRadius="100%"
                paddingAngle={slices.length > 1 ? 2 : 0}
                stroke="none"
                isAnimationActive={false}
              >
                {slices.map((slice) => (
                  <Cell key={slice.status} fill={statusStyle(slice.status).chart} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [value, statusStyle(name).label]}
                contentStyle={{ ...tooltipStyle, borderRadius: 12, fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold text-slate-900 dark:text-white">{total}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">tracked</span>
          </div>
        </div>

        <ul className="space-y-3">
          {rows.map((row) => {
            const style = statusStyle(row.status);
            const share = total ? Math.round((row.count / total) * 100) : 0;
            return (
              <li key={row.status} className="flex items-center gap-3">
                <span className={cx('h-2.5 w-2.5 shrink-0 rounded-full', style.dot)} aria-hidden="true" />
                <span className="flex-1 text-sm text-slate-600 dark:text-slate-300">{style.label}</span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">{row.count}</span>
                <span className="w-10 text-right text-xs text-slate-500 dark:text-slate-400">{share}%</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

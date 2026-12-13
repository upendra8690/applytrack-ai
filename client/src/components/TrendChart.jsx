import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// points: [{ display, count }]. "display" is the human-readable label for each bucket.
export default function TrendChart({ points, isDark }) {
  const axis = isDark ? '#94a3b8' : '#64748b';
  const grid = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = isDark
    ? { background: '#0f172a', border: '1px solid #1e293b', color: '#e2e8f0' }
    : { background: '#ffffff', border: '1px solid #e2e8f0', color: '#0f172a' };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={grid} />
          <XAxis dataKey="display" tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 12 }} minTickGap={12} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} tick={{ fill: axis, fontSize: 12 }} />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(99, 102, 241, 0.06)' }}
            contentStyle={{ ...tooltipStyle, borderRadius: 12, fontSize: 12 }}
            formatter={(value) => [value, 'Applications']}
          />
          <Bar
            dataKey="count"
            name="Applications"
            fill={isDark ? '#818cf8' : '#6366f1'}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

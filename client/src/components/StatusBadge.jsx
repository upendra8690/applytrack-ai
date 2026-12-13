import { cx } from '../utils/cx.js';
import { statusStyle } from '../utils/statusConfig.js';

export default function StatusBadge({ status }) {
  const style = statusStyle(status);
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        style.badge
      )}
    >
      <span className={cx('h-1.5 w-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {style.label}
    </span>
  );
}

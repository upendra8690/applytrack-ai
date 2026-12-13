import { Loader } from 'lucide-react';
import { buttonClass } from '../utils/buttonStyles.js';

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  busy = false,
  icon: Icon,
  type = 'button',
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={buttonClass({ variant, size, fullWidth, className })}
      {...rest}
    >
      {busy ? (
        <Loader className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon className="h-4 w-4" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}

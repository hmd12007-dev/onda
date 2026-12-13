import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightElement,
    type = 'text',
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={props.id || id}
          className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-ink-muted">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={props.id || id}
          type={resolvedType}
          className={cn(
            'w-full rounded-xl border bg-surface-elevated/75 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted/70 backdrop-blur-md transition-all duration-200',
            'border-white/10 hover:border-white/20 focus:border-brand-cyan/60 focus:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-brand-cyan/20',
            leftIcon && 'pl-10',
            (isPassword || rightElement) && 'pr-10',
            error && 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20',
            className
          )}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 text-ink-muted transition-colors hover:text-ink-primary"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        ) : (
          rightElement && <div className="absolute right-3">{rightElement}</div>
        )}
      </div>
      {error ? (
        <p className="text-xs font-medium text-rose-400">{error}</p>
      ) : (
        hint && <p className="text-xs text-ink-muted">{hint}</p>
      )}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, className = '', containerClassName = '', rows = 3, ...props },
  ref
) {
  const id = useId();
  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={props.id || id}
          className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={props.id || id}
        rows={rows}
        className={cn(
          'w-full rounded-xl border border-white/10 bg-surface-elevated/75 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted/70 backdrop-blur-md transition-all duration-200',
          'hover:border-white/20 focus:border-brand-cyan/60 focus:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-brand-cyan/20',
          error && 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20',
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-rose-400">{error}</p>
      ) : (
        hint && <p className="text-xs text-ink-muted">{hint}</p>
      )}
    </div>
  );
});

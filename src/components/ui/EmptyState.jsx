import { cn } from '@/utils/cn';

export function EmptyState({ icon, title, description, action, className = '' }) {
  return (
    <div
      className={cn(
        'glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center',
        className
      )}
    >
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.06] text-brand-mint ring-1 ring-white/10">
          {icon}
        </div>
      )}
      <h3 className="font-display text-lg font-bold text-ink-primary">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-ink-secondary">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

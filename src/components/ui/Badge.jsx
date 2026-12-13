import { cn } from '@/utils/cn';

const VARIANTS = {
  default: 'bg-white/[0.07] text-ink-secondary border-white/10',
  emerald: 'bg-brand-emerald/15 text-brand-mint border-brand-emerald/30',
  cyan: 'bg-brand-cyan/15 text-cyan-300 border-brand-cyan/30',
  violet: 'bg-brand-violet/15 text-violet-300 border-brand-violet/30',
  outline: 'bg-transparent text-ink-secondary border-white/15',
};

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide',
        VARIANTS[variant] || VARIANTS.default,
        className
      )}
    >
      {children}
    </span>
  );
}

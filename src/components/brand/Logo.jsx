import { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

const SIZES = {
  sm: { box: 'h-8 w-8', text: 'text-lg' },
  md: { box: 'h-10 w-10', text: 'text-xl' },
  lg: { box: 'h-12 w-12', text: 'text-2xl' },
  xl: { box: 'h-14 w-14', text: 'text-3xl' },
};

/**
 * Onda Brand Logo — Acoustic Pulse Ring SVG mark + optional animated ripples & wordmark.
 */
export function Logo({
  size = 'md',
  showWordmark = true,
  animated = false,
  className = '',
  wordmarkClassName = '',
}) {
  const uid = useId().replace(/:/g, '');
  const bgId = `onda-bg-${uid}`;
  const gradId = `onda-grad-${uid}`;
  const currentSize = SIZES[size] || SIZES.md;

  return (
    <div className={cn('inline-flex items-center gap-2.5 sm:gap-3 select-none', className)}>
      <div className={cn('relative shrink-0', currentSize.box)}>
        <div className="absolute inset-0 rounded-2xl bg-aurora-gradient opacity-25 blur-md" />
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative h-full w-full drop-shadow-md"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#191624" />
              <stop offset="100%" stopColor="#07070A" />
            </linearGradient>
            <linearGradient id={gradId} x1="12" y1="50" x2="54" y2="14" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF9A44" />
              <stop offset="50%" stopColor="#FF4D6D" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>
          </defs>

          <rect
            x="3"
            y="3"
            width="58"
            height="58"
            rx="17"
            fill={`url(#${bgId})`}
            stroke={`url(#${gradId})`}
            strokeOpacity="0.55"
            strokeWidth="1.75"
          />

          <circle cx="32" cy="32" r="13.5" stroke={`url(#${gradId})`} strokeWidth="4.25" />

          {animated ? (
            <motion.circle
              cx="32"
              cy="32"
              r="5"
              fill={`url(#${gradId})`}
              animate={{ scale: [1, 1.22, 1], opacity: [0.9, 1, 0.9] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '32px 32px', transformBox: 'view-box' }}
            />
          ) : (
            <circle cx="32" cy="32" r="4.8" fill={`url(#${gradId})`} />
          )}

          <path
            d="M14 25C11.8 29.5 11.8 34.5 14 39"
            stroke={`url(#${gradId})`}
            strokeWidth="2.75"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M50 25C52.2 29.5 52.2 34.5 50 39"
            stroke={`url(#${gradId})`}
            strokeWidth="2.75"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>
      </div>

      {showWordmark && (
        <div className={cn('flex flex-col leading-none', wordmarkClassName)}>
          <span
            className={cn(
              'font-display font-extrabold tracking-tight text-ink-primary',
              currentSize.text
            )}
          >
            Onda
          </span>
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-mint/90">
            Studio Audio
          </span>
        </div>
      )}
    </div>
  );
}

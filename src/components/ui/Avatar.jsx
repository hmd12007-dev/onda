import { useState } from 'react';
import { getOptimizedImageUrl } from '@/lib/cloudinary';
import { cn } from '@/utils/cn';

const SIZES = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  src,
  name = 'Onda Listener',
  size = 'md',
  ring = false,
  className = '',
}) {
  const [hasError, setHasError] = useState(false);
  const optimizedSrc = src ? getOptimizedImageUrl(src, { width: 256, height: 256 }) : '';
  const showImage = Boolean(optimizedSrc) && !hasError;

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-card font-display font-bold text-ink-primary select-none',
        ring && 'ring-2 ring-brand-emerald/60 ring-offset-2 ring-offset-surface-void',
        SIZES[size] || SIZES.md,
        className
      )}
    >
      {showImage ? (
        <img
          src={optimizedSrc}
          alt={name}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-emerald/30 via-brand-cyan/25 to-brand-violet/35 text-ink-primary">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}

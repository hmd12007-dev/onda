import { Link } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { TiltCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

export function MediaCard({
  to,
  title,
  subtitle,
  imageUrl,
  badge = '',
  circular = false,
  isActivePlaying = false,
  onPlay = null,
}) {
  return (
    <TiltCard className="group p-3.5 sm:p-4">
      <div className="relative">
        <Link to={to} className="block">
          <div
            className={cn(
              'relative aspect-square w-full overflow-hidden bg-surface-card ring-1 ring-white/10',
              circular ? 'rounded-full' : 'rounded-xl'
            )}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="h-full w-full bg-aurora-gradient opacity-70" />
            )}
            {badge && !circular && (
              <Badge variant="outline" className="absolute left-2.5 top-2.5 bg-black/50">
                {badge}
              </Badge>
            )}
          </div>
        </Link>

        {onPlay && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onPlay();
            }}
            aria-label={isActivePlaying ? `Pause ${title}` : `Play ${title}`}
            className={cn(
              'absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-brand-emerald text-white shadow-glow-emerald transition-all duration-200 hover:scale-105 active:scale-95',
              isActivePlaying
                ? 'opacity-100 translate-y-0'
                : 'opacity-90 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0'
            )}
          >
            {isActivePlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
        )}
      </div>

      <Link to={to} className="mt-3 block">
        <h3 className={cn('truncate font-display text-sm sm:text-base font-bold text-ink-primary', circular && 'text-center')}>
          {title}
        </h3>
        {subtitle && (
          <p className={cn('mt-0.5 truncate text-xs text-ink-secondary', circular && 'text-center')}>
            {subtitle}
          </p>
        )}
      </Link>
    </TiltCard>
  );
}

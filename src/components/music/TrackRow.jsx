import { Link } from 'react-router-dom';
import { Heart, ListPlus, Pause, Play, PlusCircle, Trash2 } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { useLibrary } from '@/context/LibraryContext';
import { formatDuration } from '@/utils/formatTime';
import { cn } from '@/utils/cn';
import { OptimizedImage } from '@/components/ui/OptimizedImage';

export function TrackRow({
  track,
  index,
  trackList = null,
  showAlbum = true,
  onRemoveFromPlaylist = null,
}) {
  const { currentTrack, isPlaying, playTrack, togglePlay, addToQueue } = usePlayer();
  const { isTrackLiked, toggleLike, openAddToPlaylistModal } = useLibrary();

  const isCurrent = currentTrack?.id === track.id;
  const isCurrentPlaying = isCurrent && isPlaying;
  const liked = isTrackLiked(track.id);

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track, trackList);
    }
  };

  return (
    <div
      className={cn(
        'group flex items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-white/[0.06] sm:px-3.5',
        isCurrent && 'bg-white/[0.07]'
      )}
    >
      {/* Left: Index/Play + Artwork + Title/Artist */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={handlePlay}
          aria-label={isCurrentPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:text-ink-primary"
        >
          {isCurrentPlaying ? (
            <Pause className="h-4 w-4 fill-current text-brand-mint" />
          ) : (
            <>
              <span className="font-mono text-xs group-hover:hidden">
                {index + 1}
              </span>
              <Play className="hidden h-4 w-4 fill-current text-ink-primary group-hover:block" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handlePlay}
          className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-card ring-1 ring-white/10"
        >
          {track.cover_url ? (
            <OptimizedImage
              src={track.cover_url}
              alt={track.title}
              className="h-full w-full object-cover"
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="h-full w-full bg-aurora-gradient opacity-65" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <Link
            to={`/app/song/${track.id}`}
            className={cn(
              'block truncate text-sm font-semibold hover:underline',
              isCurrent ? 'text-brand-mint' : 'text-ink-primary'
            )}
          >
            {track.title}
          </Link>
          <div className="flex items-center gap-1.5 truncate text-xs text-ink-secondary">
            {track.artist_id ? (
              <Link
                to={`/app/artist/${track.artist_id}`}
                className="truncate hover:text-ink-primary hover:underline"
              >
                {track.artist_name}
              </Link>
            ) : (
              <span className="truncate">{track.artist_name}</span>
            )}
            {showAlbum && track.album_title && (
              <>
                <span className="hidden sm:inline text-ink-muted">•</span>
                {track.album_id ? (
                  <Link
                    to={`/app/album/${track.album_id}`}
                    className="hidden truncate hover:text-ink-primary hover:underline sm:inline"
                  >
                    {track.album_title}
                  </Link>
                ) : (
                  <span className="hidden truncate sm:inline">{track.album_title}</span>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right: Actions + Duration */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => toggleLike(track)}
          aria-label={liked ? 'Unlike' : 'Like'}
          className={cn(
            'rounded-lg p-1.5 transition-colors',
            liked
              ? 'text-brand-emerald'
              : 'text-ink-muted hover:bg-white/10 hover:text-ink-primary'
          )}
        >
          <Heart className={cn('h-4 w-4', liked && 'fill-current')} />
        </button>

        <button
          type="button"
          onClick={() => addToQueue(track)}
          aria-label="Add to queue"
          title="Add to queue"
          className="hidden rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-primary sm:inline-flex"
        >
          <ListPlus className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => openAddToPlaylistModal(track)}
          aria-label="Add to playlist"
          title="Add to playlist"
          className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-primary"
        >
          <PlusCircle className="h-4 w-4" />
        </button>

        {onRemoveFromPlaylist && (
          <button
            type="button"
            onClick={() => onRemoveFromPlaylist(track.id)}
            aria-label="Remove from playlist"
            title="Remove from playlist"
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-rose-500/15 hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        <span className="w-10 text-right font-mono text-xs text-ink-muted">
          {formatDuration(track.duration_seconds)}
        </span>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import {
  Heart,
  ListMusic,
  Loader2,
  Maximize2,
  Pause,
  Play,
  PlusCircle,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { useLibrary } from '@/context/LibraryContext';
import { formatDuration } from '@/utils/formatTime';
import { cn } from '@/utils/cn';

export function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeatMode,
    isQueueOpen,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    toggleQueueDrawer,
    openFullScreen,
  } = usePlayer();

  const { isTrackLiked, toggleLike, openAddToPlaylistModal } = useLibrary();

  if (!currentTrack) return null;

  const liked = isTrackLiked(currentTrack.id);
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="fixed inset-x-3 bottom-[70px] z-20 overflow-hidden rounded-2xl glass-panel-strong lg:static lg:inset-auto lg:rounded-none lg:border-x-0 lg:border-b-0 lg:border-t lg:border-white/[0.07]">
      {/* Mobile ultra-thin progress indicator along top edge */}
      <div className="h-0.5 w-full bg-white/10 lg:hidden">
        <div
          className="h-full bg-aurora-gradient transition-[width] duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-3 px-3 py-2.5 lg:grid lg:grid-cols-12 lg:gap-4 lg:px-6 lg:py-3">
        {/* Left: Track Info */}
        <div className="flex min-w-0 flex-1 items-center gap-3 lg:col-span-4">
          <button
            type="button"
            onClick={openFullScreen}
            aria-label="Open full screen player"
            className="group relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-surface-card ring-1 ring-white/10"
          >
            {currentTrack.cover_url ? (
              <img
                src={currentTrack.cover_url}
                alt={currentTrack.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="h-full w-full bg-aurora-gradient opacity-60" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <Link
              to={`/app/song/${currentTrack.id}`}
              className="block truncate text-xs font-bold text-ink-primary hover:underline sm:text-sm"
            >
              {currentTrack.title}
            </Link>
            <Link
              to={
                currentTrack.artist_id
                  ? `/app/artist/${currentTrack.artist_id}`
                  : '/app/explore'
              }
              className="block truncate text-[11px] text-ink-secondary hover:text-ink-primary sm:text-xs"
            >
              {currentTrack.artist_name}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => toggleLike(currentTrack)}
            aria-label={liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
            className={cn(
              'shrink-0 rounded-lg p-1.5 transition-colors',
              liked
                ? 'text-brand-emerald'
                : 'text-ink-muted hover:bg-white/10 hover:text-ink-primary'
            )}
          >
            <Heart className={cn('h-4 w-4', liked && 'fill-current')} />
          </button>
        </div>

        {/* Mobile Quick Controls */}
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={toggleQueueDrawer}
            aria-label="Toggle queue"
            className="rounded-lg p-2 text-ink-secondary hover:bg-white/10 hover:text-ink-primary"
          >
            <ListMusic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-surface-void shadow-md active:scale-95"
          >
            {isBuffering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next track"
            className="rounded-lg p-2 text-ink-secondary hover:bg-white/10 hover:text-ink-primary"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop Center: Transport Controls + Seek Bar */}
        <div className="hidden lg:col-span-5 lg:flex lg:flex-col lg:items-center lg:gap-1.5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Toggle shuffle"
              className={cn(
                'rounded-lg p-1.5 transition-colors',
                shuffle
                  ? 'text-brand-mint'
                  : 'text-ink-muted hover:text-ink-primary'
              )}
            >
              <Shuffle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              className="rounded-lg p-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
            >
              <SkipBack className="h-4 w-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-surface-void shadow-md transition-transform hover:scale-105 active:scale-95"
            >
              {isBuffering ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="rounded-lg p-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
            >
              <SkipForward className="h-4 w-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat mode: ${repeatMode}`}
              className={cn(
                'rounded-lg p-1.5 transition-colors',
                repeatMode !== 'off'
                  ? 'text-brand-mint'
                  : 'text-ink-muted hover:text-ink-primary'
              )}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="flex w-full max-w-md items-center gap-2.5">
            <span className="w-9 text-right font-mono text-[11px] text-ink-muted">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek track position"
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-brand-emerald"
              style={{
                background: `linear-gradient(to right, #FF4D6D ${progressPct}%, rgba(255,255,255,0.14) ${progressPct}%)`,
              }}
            />
            <span className="w-9 font-mono text-[11px] text-ink-muted">
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        {/* Desktop Right: Playlist, Queue, Volume, Fullscreen */}
        <div className="hidden lg:col-span-3 lg:flex lg:items-center lg:justify-end lg:gap-2">
          <button
            type="button"
            onClick={() => openAddToPlaylistModal(currentTrack)}
            aria-label="Add to playlist"
            title="Add to playlist"
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-primary"
          >
            <PlusCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleQueueDrawer}
            aria-label="Toggle queue"
            title="Queue"
            className={cn(
              'rounded-lg p-1.5 transition-colors hover:bg-white/10',
              isQueueOpen ? 'text-brand-mint' : 'text-ink-muted hover:text-ink-primary'
            )}
          >
            <ListMusic className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="rounded-lg p-1.5 text-ink-muted transition-colors hover:text-ink-primary"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-white/15 accent-brand-mint"
            />
          </div>

          <button
            type="button"
            onClick={openFullScreen}
            aria-label="Full screen player"
            title="Full screen player"
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-primary"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

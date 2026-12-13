import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Heart,
  ListMusic,
  Loader2,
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
import { Badge } from '@/components/ui/Badge';
import { usePlayer } from '@/context/PlayerContext';
import { useLibrary } from '@/context/LibraryContext';
import { formatDuration } from '@/utils/formatTime';
import { cn } from '@/utils/cn';

export function FullScreenPlayer() {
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
    isFullScreenOpen,
    closeFullScreen,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    toggleQueueDrawer,
  } = usePlayer();

  const { isTrackLiked, toggleLike, openAddToPlaylistModal } = useLibrary();

  useEffect(() => {
    if (!isFullScreenOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeFullScreen();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullScreenOpen, closeFullScreen]);

  if (!currentTrack) return null;

  const liked = isTrackLiked(currentTrack.id);
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <AnimatePresence>
      {isFullScreenOpen && (
        <motion.div
          initial={{ opacity: 0, y: '6%' }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '6%' }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-surface-void px-5 py-6 sm:px-10 sm:py-8"
        >
          {/* Ambient Blurred Artwork Backdrop */}
          {currentTrack.cover_url && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 opacity-25 blur-[90px] scale-110 bg-cover bg-center"
              style={{ backgroundImage: `url(${currentTrack.cover_url})` }}
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-gradient-to-b from-surface-void/65 via-surface-void/80 to-surface-void"
          />

          {/* Top Bar */}
          <div className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between">
            <button
              type="button"
              onClick={closeFullScreen}
              aria-label="Minimize player"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-ink-primary hover:bg-white/10"
            >
              <ChevronDown className="h-5 w-5" />
            </button>

            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                Now Playing
              </p>
              <p className="text-xs font-semibold text-ink-primary">
                {currentTrack.album_title || 'Onda Studio'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                closeFullScreen();
                toggleQueueDrawer();
              }}
              aria-label="Open queue"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-ink-primary hover:bg-white/10"
            >
              <ListMusic className="h-5 w-5" />
            </button>
          </div>

          {/* Center Artwork & Track Controls */}
          <div className="relative z-10 mx-auto my-auto flex w-full max-w-md flex-col items-center py-6">
            <motion.div
              animate={{ scale: isPlaying ? 1 : 0.95 }}
              transition={{ duration: 0.35 }}
              className="relative aspect-square w-full max-w-[340px] overflow-hidden rounded-3xl bg-surface-card shadow-2xl ring-1 ring-white/15"
            >
              {currentTrack.cover_url ? (
                <img
                  src={currentTrack.cover_url}
                  alt={currentTrack.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-aurora-gradient opacity-75" />
              )}
            </motion.div>

            <div className="mt-7 flex w-full items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center gap-2">
                  <Badge variant="emerald">{currentTrack.audio_quality || 'Hi-Fi'}</Badge>
                  {currentTrack.genre && <Badge variant="outline">{currentTrack.genre}</Badge>}
                </div>
                <Link
                  to={`/app/song/${currentTrack.id}`}
                  onClick={closeFullScreen}
                  className="block truncate font-display text-2xl font-extrabold text-ink-primary hover:underline"
                >
                  {currentTrack.title}
                </Link>
                <Link
                  to={
                    currentTrack.artist_id
                      ? `/app/artist/${currentTrack.artist_id}`
                      : '/app/explore'
                  }
                  onClick={closeFullScreen}
                  className="mt-0.5 block truncate text-sm font-medium text-ink-secondary hover:text-ink-primary"
                >
                  {currentTrack.artist_name}
                </Link>
              </div>

              <div className="flex items-center gap-1 pt-5">
                <button
                  type="button"
                  onClick={() => openAddToPlaylistModal(currentTrack)}
                  aria-label="Add to playlist"
                  className="rounded-xl p-2 text-ink-secondary hover:bg-white/10 hover:text-ink-primary"
                >
                  <PlusCircle className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleLike(currentTrack)}
                  aria-label={liked ? 'Unlike track' : 'Like track'}
                  className={cn(
                    'rounded-xl p-2 transition-colors',
                    liked
                      ? 'text-brand-emerald'
                      : 'text-ink-secondary hover:bg-white/10 hover:text-ink-primary'
                  )}
                >
                  <Heart className={cn('h-5 w-5', liked && 'fill-current')} />
                </button>
              </div>
            </div>

            {/* Progress Scrubber */}
            <div className="mt-6 w-full space-y-2">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={Math.min(currentTime, duration || 1)}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek track position"
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-brand-emerald"
                style={{
                  background: `linear-gradient(to right, #FF4D6D ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                }}
              />
              <div className="flex justify-between font-mono text-xs text-ink-muted">
                <span>{formatDuration(currentTime)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            {/* Transport Controls */}
            <div className="mt-5 flex w-full items-center justify-between px-2">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Shuffle"
                className={cn(
                  'rounded-xl p-2 transition-colors',
                  shuffle ? 'text-brand-mint' : 'text-ink-muted hover:text-ink-primary'
                )}
              >
                <Shuffle className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={prevTrack}
                aria-label="Previous track"
                className="rounded-xl p-2 text-ink-primary hover:bg-white/10"
              >
                <SkipBack className="h-6 w-6 fill-current" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-surface-void shadow-2xl transition-transform hover:scale-105 active:scale-95"
              >
                {isBuffering ? (
                  <Loader2 className="h-7 w-7 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-7 w-7 fill-current" />
                ) : (
                  <Play className="ml-1 h-7 w-7 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next track"
                className="rounded-xl p-2 text-ink-primary hover:bg-white/10"
              >
                <SkipForward className="h-6 w-6 fill-current" />
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                aria-label="Repeat"
                className={cn(
                  'rounded-xl p-2 transition-colors',
                  repeatMode !== 'off'
                    ? 'text-brand-mint'
                    : 'text-ink-muted hover:text-ink-primary'
                )}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="h-5 w-5" />
                ) : (
                  <Repeat className="h-5 w-5" />
                )}
              </button>
            </div>

            {/* Volume Control */}
            <div className="mt-7 flex w-full max-w-xs items-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="text-ink-muted hover:text-ink-primary"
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
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-brand-mint"
              />
            </div>
          </div>

          <div className="relative z-10 h-2" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, ListMusic, Play, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { usePlayer } from '@/context/PlayerContext';
import { formatDuration } from '@/utils/formatTime';
import { cn } from '@/utils/cn';

export function QueueDrawer() {
  const {
    queue,
    queueIndex,
    isPlaying,
    isQueueOpen,
    setIsQueueOpen,
    playQueueAt,
    moveQueueItem,
    removeFromQueue,
    clearUpcomingQueue,
  } = usePlayer();

  const currentTrack = queue[queueIndex];

  return (
    <AnimatePresence>
      {isQueueOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsQueueOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="glass-panel-strong relative z-10 flex h-full w-full max-w-sm flex-col border-l border-white/10"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ListMusic className="h-5 w-5 text-brand-mint" />
                <h2 className="font-display text-base font-bold text-ink-primary">
                  Play Queue
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsQueueOpen(false)}
                aria-label="Close queue"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-ink-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {currentTrack && (
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-brand-mint">
                    Now Playing
                  </p>
                  <div className="flex items-center gap-3 rounded-2xl border border-brand-emerald/35 bg-white/[0.06] p-3">
                    <img
                      src={currentTrack.cover_url}
                      alt={currentTrack.title}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink-primary">
                        {currentTrack.title}
                      </p>
                      <p className="truncate text-xs text-ink-secondary">
                        {currentTrack.artist_name}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-brand-mint">
                      {isPlaying ? 'Playing' : 'Paused'}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-ink-muted">
                    Queue ({queue.length})
                  </p>
                  {queue.length > 1 && (
                    <Button variant="ghost" size="sm" onClick={clearUpcomingQueue}>
                      Clear
                    </Button>
                  )}
                </div>

                <div className="space-y-1.5">
                  {queue.map((track, idx) => {
                    const isCurrent = idx === queueIndex;
                    return (
                      <div
                        key={`${track.id}-${idx}`}
                        className={cn(
                          'group flex items-center gap-2.5 rounded-xl p-2 transition-colors hover:bg-white/[0.06]',
                          isCurrent && 'bg-white/[0.08]'
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => playQueueAt(idx)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-card">
                            {track.cover_url && (
                              <img
                                src={track.cover_url}
                                alt={track.title}
                                className="h-full w-full object-cover"
                              />
                            )}
                            <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                              <Play className="h-4 w-4 fill-white text-white" />
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                'truncate text-xs font-semibold',
                                isCurrent ? 'text-brand-mint' : 'text-ink-primary'
                              )}
                            >
                              {track.title}
                            </p>
                            <p className="truncate text-[11px] text-ink-secondary">
                              {track.artist_name} • {formatDuration(track.duration_seconds)}
                            </p>
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveQueueItem(idx, idx - 1)}
                            aria-label="Move up"
                            className="rounded p-1 text-ink-muted hover:bg-white/10 hover:text-ink-primary disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === queue.length - 1}
                            onClick={() => moveQueueItem(idx, idx + 1)}
                            aria-label="Move down"
                            className="rounded p-1 text-ink-muted hover:bg-white/10 hover:text-ink-primary disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          {queue.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeFromQueue(idx)}
                              aria-label="Remove from queue"
                              className="rounded p-1 text-ink-muted hover:bg-rose-500/15 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

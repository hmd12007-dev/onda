import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Disc3, Heart, ListPlus, Pause, Play, PlusCircle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/Card';
import { Skeleton, TrackRowSkeleton } from '@/components/ui/Skeleton';
import { TrackRow } from '@/components/music/TrackRow';
import { usePlayer } from '@/context/PlayerContext';
import { useLibrary } from '@/context/LibraryContext';
import { useAuth } from '@/context/AuthContext';
import { fetchRecommendations, fetchTrackById } from '@/services/musicService';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatCompactNumber, formatDuration } from '@/utils/formatTime';
import { cn } from '@/utils/cn';

export function SongPage() {
  const { id } = useParams();
  const { profile } = useAuth();
  const { currentTrack, isPlaying, playTrack, togglePlay, addToQueue } = usePlayer();
  const { isTrackLiked, toggleLike, openAddToPlaylistModal } = useLibrary();

  const [track, setTrack] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: track?.title,
    description: track ? `${track.title} by ${track.artist_name} — stream on Onda.` : undefined,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      fetchTrackById(id),
      fetchRecommendations({
        favoriteGenres: profile?.favorite_genres || [],
        excludeIds: [id],
        limit: 5,
      }),
    ])
      .then(([trackData, recs]) => {
        if (!active) return;
        setTrack(trackData);
        setRecommended(recs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, profile?.favorite_genres]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 rounded-3xl" />
        <div className="space-y-2">
          <TrackRowSkeleton />
          <TrackRowSkeleton />
          <TrackRowSkeleton />
        </div>
      </div>
    );
  }

  if (!track) {
    return (
      <EmptyState
        icon={<Disc3 className="h-6 w-6" />}
        title="Song not found"
        description="This track may have been removed or the link is incorrect."
        action={
          <Link to="/app/home">
            <Button>Back Home</Button>
          </Link>
        }
      />
    );
  }

  const isCurrent = currentTrack?.id === track.id;
  const isCurrentPlaying = isCurrent && isPlaying;
  const liked = isTrackLiked(track.id);

  return (
    <div className="space-y-8">
      <GlassCard className="aurora-border-glow p-5 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end">
          <div className="h-44 w-44 sm:h-52 sm:w-52 shrink-0 overflow-hidden rounded-2xl bg-surface-card shadow-2xl ring-1 ring-white/15">
            {track.cover_url ? (
              <img
                src={track.cover_url}
                alt={track.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-aurora-gradient opacity-75" />
            )}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="emerald">{track.audio_quality || 'Hi-Fi'}</Badge>
              {track.genre && <Badge variant="outline">{track.genre}</Badge>}
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              {track.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
              {track.artist_id ? (
                <Link
                  to={`/app/artist/${track.artist_id}`}
                  className="font-semibold text-ink-primary hover:underline"
                >
                  {track.artist_name}
                </Link>
              ) : (
                <span className="font-semibold text-ink-primary">{track.artist_name}</span>
              )}
              <span>•</span>
              {track.album_id ? (
                <Link
                  to={`/app/album/${track.album_id}`}
                  className="hover:text-ink-primary hover:underline"
                >
                  {track.album_title}
                </Link>
              ) : (
                <span>{track.album_title || 'Single'}</span>
              )}
              <span>•</span>
              <span className="font-mono">{formatDuration(track.duration_seconds)}</span>
              <span>•</span>
              <span>{formatCompactNumber(track.play_count || 0)} plays</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                size="lg"
                onClick={() =>
                  isCurrent ? togglePlay() : playTrack(track, [track, ...recommended])
                }
                leftIcon={
                  isCurrentPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" />
                  )
                }
              >
                {isCurrentPlaying ? 'Pause' : 'Play Now'}
              </Button>

              <Button
                variant="glass"
                onClick={() => toggleLike(track)}
                leftIcon={
                  <Heart
                    className={cn(
                      'h-4 w-4',
                      liked && 'fill-brand-emerald text-brand-emerald'
                    )}
                  />
                }
              >
                {liked ? 'Liked' : 'Like'}
              </Button>

              <Button
                variant="secondary"
                onClick={() => addToQueue(track)}
                leftIcon={<ListPlus className="h-4 w-4" />}
              >
                Queue
              </Button>

              <Button
                variant="secondary"
                onClick={() => openAddToPlaylistModal(track)}
                leftIcon={<PlusCircle className="h-4 w-4" />}
              >
                Add to Playlist
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {recommended.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold sm:text-xl">
            Recommended Next
          </h2>
          <GlassCard className="p-2">
            {recommended.map((item, idx) => (
              <TrackRow
                key={item.id}
                track={item}
                index={idx}
                trackList={recommended}
              />
            ))}
          </GlassCard>
        </section>
      )}
    </div>
  );
}

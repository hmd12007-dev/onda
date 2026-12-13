import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Disc3, Play, Shuffle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/Card';
import { Skeleton, TrackRowSkeleton } from '@/components/ui/Skeleton';
import { TrackRow } from '@/components/music/TrackRow';
import { usePlayer } from '@/context/PlayerContext';
import { fetchAlbumById } from '@/services/musicService';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatDuration } from '@/utils/formatTime';

export function AlbumPage() {
  const { id } = useParams();
  const { playTrack } = usePlayer();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: data?.album?.title,
    description: data?.album ? `${data.album.title} by ${data.album.artist_name} — stream on Onda.` : undefined,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAlbumById(id)
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-60 rounded-3xl" />
        <TrackRowSkeleton />
        <TrackRowSkeleton />
        <TrackRowSkeleton />
      </div>
    );
  }

  if (!data?.album) {
    return (
      <EmptyState
        icon={<Disc3 className="h-6 w-6" />}
        title="Album not found"
        description="This album does not exist or has moved."
        action={
          <Link to="/app/explore">
            <Button>Explore Catalog</Button>
          </Link>
        }
      />
    );
  }

  const { album, tracks } = data;
  const totalSeconds = tracks.reduce((sum, t) => sum + (t.duration_seconds || 0), 0);

  const handlePlay = (shuffled = false) => {
    if (tracks.length === 0) return;
    const list = shuffled ? [...tracks].sort(() => Math.random() - 0.5) : tracks;
    playTrack(list[0], list);
  };

  return (
    <div className="space-y-8">
      <GlassCard className="aurora-border-glow p-5 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end">
          <div className="h-44 w-44 sm:h-52 sm:w-52 shrink-0 overflow-hidden rounded-2xl bg-surface-card shadow-2xl ring-1 ring-white/15">
            {album.cover_url ? (
              <img
                src={album.cover_url}
                alt={album.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-aurora-gradient opacity-75" />
            )}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="violet">Album</Badge>
              {album.genre && <Badge variant="outline">{album.genre}</Badge>}
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              {album.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
              {album.artist_id ? (
                <Link
                  to={`/app/artist/${album.artist_id}`}
                  className="font-semibold text-ink-primary hover:underline"
                >
                  {album.artist_name}
                </Link>
              ) : (
                <span className="font-semibold text-ink-primary">{album.artist_name}</span>
              )}
              <span>•</span>
              <span>{album.release_year || 2026}</span>
              <span>•</span>
              <span>{tracks.length} songs</span>
              <span>•</span>
              <span className="font-mono">{formatDuration(totalSeconds)}</span>
            </div>

            {tracks.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  size="lg"
                  onClick={() => handlePlay(false)}
                  leftIcon={<Play className="h-4 w-4 fill-current" />}
                >
                  Play Album
                </Button>
                <Button
                  variant="glass"
                  size="lg"
                  onClick={() => handlePlay(true)}
                  leftIcon={<Shuffle className="h-4 w-4" />}
                >
                  Shuffle
                </Button>
              </div>
            )}
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-2">
        {tracks.length === 0 ? (
          <EmptyState title="No tracks in this album yet" />
        ) : (
          tracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              trackList={tracks}
              showAlbum={false}
            />
          ))
        )}
      </GlassCard>
    </div>
  );
}

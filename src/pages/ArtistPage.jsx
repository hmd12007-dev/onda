import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, Bell, BellOff, Mic2, Play, Shuffle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/Card';
import { CardSkeleton, Skeleton, TrackRowSkeleton } from '@/components/ui/Skeleton';
import { MediaCard } from '@/components/music/MediaCard';
import { TrackRow } from '@/components/music/TrackRow';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { usePlayer } from '@/context/PlayerContext';
import { fetchArtistById } from '@/services/musicService';
import { fetchFollowedArtistIds, toggleFollowArtist } from '@/services/socialService';
import { formatCompactNumber } from '@/utils/formatTime';
import { usePageMeta } from '@/hooks/usePageMeta';

export function ArtistPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useUI();
  const { playTrack } = usePlayer();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isTogglingFollow, setIsTogglingFollow] = useState(false);

  usePageMeta({
    title: data?.artist?.name,
    description: data?.artist?.bio || `Stream ${data?.artist?.name}'s top tracks on Onda.`,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchArtistById(id)
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (!user?.id || !id) return;
    fetchFollowedArtistIds(user.id).then((ids) => {
      setIsFollowing(ids.includes(id));
    });
  }, [user?.id, id]);

  const handleToggleFollow = async () => {
    if (!user) {
      toast.info('Sign in required', 'Sign in to follow artists.');
      return;
    }
    setIsTogglingFollow(true);
    try {
      const nowFollowing = await toggleFollowArtist(user.id, id, isFollowing);
      setIsFollowing(nowFollowing);
      toast.success(
        nowFollowing ? `Following ${data?.artist?.name}` : `Unfollowed ${data?.artist?.name}`,
        nowFollowing ? 'You\'ll see their new releases first.' : ''
      );
    } catch (err) {
      toast.error('Could not update follow', err.message);
    } finally {
      setIsTogglingFollow(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-60 rounded-3xl" />
        <TrackRowSkeleton />
        <TrackRowSkeleton />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!data?.artist) {
    return (
      <EmptyState
        icon={<Mic2 className="h-6 w-6" />}
        title="Artist not found"
        description="We couldn't find this artist profile."
        action={
          <Link to="/app/explore">
            <Button>Explore Artists</Button>
          </Link>
        }
      />
    );
  }

  const { artist, tracks, albums } = data;

  const handlePlayTop = (shuffled = false) => {
    if (tracks.length === 0) return;
    const list = shuffled ? [...tracks].sort(() => Math.random() - 0.5) : tracks;
    playTrack(list[0], list);
  };

  return (
    <div className="space-y-8">
      <GlassCard className="aurora-border-glow p-5 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <div className="h-36 w-36 sm:h-44 sm:w-44 shrink-0 overflow-hidden rounded-full bg-surface-card shadow-2xl ring-2 ring-brand-mint/50">
            {artist.image_url ? (
              <img
                src={artist.image_url}
                alt={artist.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-aurora-gradient opacity-75" />
            )}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {artist.verified && (
                <Badge variant="cyan">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified Artist
                </Badge>
              )}
              {(artist.genres || []).map((g) => (
                <Badge key={g} variant="outline">
                  {g}
                </Badge>
              ))}
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              {artist.name}
            </h1>

            <p className="text-sm text-ink-secondary max-w-2xl">
              {artist.bio || 'Curated studio artist on Onda.'}
            </p>

            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {formatCompactNumber(artist.monthly_listeners || 0)} monthly listeners
            </p>

            {tracks.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  size="lg"
                  onClick={() => handlePlayTop(false)}
                  leftIcon={<Play className="h-4 w-4 fill-current" />}
                >
                  Play Top Tracks
                </Button>
                <Button
                  variant="glass"
                  size="lg"
                  onClick={() => handlePlayTop(true)}
                  leftIcon={<Shuffle className="h-4 w-4" />}
                >
                  Shuffle
                </Button>
                <Button
                  variant={isFollowing ? 'secondary' : 'glass'}
                  size="lg"
                  isLoading={isTogglingFollow}
                  onClick={handleToggleFollow}
                  leftIcon={
                    isFollowing
                      ? <BellOff className="h-4 w-4" />
                      : <Bell className="h-4 w-4" />
                  }
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Popular Songs */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold sm:text-xl">Popular Tracks</h2>
        {tracks.length === 0 ? (
          <EmptyState title="No tracks available yet" />
        ) : (
          <GlassCard className="p-2">
            {tracks.map((track, idx) => (
              <TrackRow key={track.id} track={track} index={idx} trackList={tracks} />
            ))}
          </GlassCard>
        )}
      </section>

      {/* Albums */}
      {albums.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold sm:text-xl">Discography</h2>
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
            {albums.map((album) => (
              <MediaCard
                key={album.id}
                to={`/app/album/${album.id}`}
                title={album.title}
                subtitle={`${album.release_year || '2026'} • ${album.genre || 'Album'}`}
                imageUrl={album.cover_url}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

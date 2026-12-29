import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, History, Pause, Play, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/Card';
import { CardSkeleton, TrackRowSkeleton } from '@/components/ui/Skeleton';
import { MediaCard } from '@/components/music/MediaCard';
import { TrackRow } from '@/components/music/TrackRow';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { useLibrary } from '@/context/LibraryContext';
import {
  fetchAlbums,
  fetchNewReleases,
  fetchRecommendations,
  fetchTrendingTracks,
} from '@/services/musicService';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/utils/cn';
import { staggerContainer, staggerItem } from '@/utils/motion';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomePage() {
  const { user, profile } = useAuth();
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const { recentlyPlayed } = useLibrary();

  usePageMeta({
    title: 'Home',
    description: 'Your personalized music feed — trending tracks, new releases, and recommendations.',
    noIndex: true,
  });

  const [trending, setTrending] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  const displayName =
    profile?.display_name || user?.user_metadata?.display_name || 'Listener';

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      fetchTrendingTracks(6),
      fetchNewReleases(4),
      fetchRecommendations({
        favoriteGenres: profile?.favorite_genres || [],
        limit: 5,
      }),
      fetchAlbums(),
    ])
      .then(([trendingRes, releasesRes, recsRes, albumsRes]) => {
        if (!active) return;
        setTrending(trendingRes);
        setNewReleases(releasesRes);
        setRecommendations(recsRes);
        setAlbums(albumsRes);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [profile?.favorite_genres]);

  const handleTrackCardPlay = (track, list) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track, list);
    }
  };

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-8"
    >
      {/* Hero Greeting Banner */}
      <motion.section variants={staggerItem}>
        <GlassCard className="aurora-border-glow relative overflow-hidden p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <Badge variant="emerald">
                <Sparkles className="h-3.5 w-3.5" />
                Onda Live Streaming
              </Badge>
              <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
                {getGreeting()}, <span className="aurora-text">{displayName}</span>
              </h1>
              <p className="mt-2 max-w-xl text-xs sm:text-sm text-ink-secondary">
                Stream trending hits, explore fresh releases, and tune your personal
                recommendations.
              </p>
            </div>

            {trending[0] && (
              <button
                type="button"
                onClick={() => handleTrackCardPlay(trending[0], trending)}
                className="flex items-center gap-3 self-start rounded-2xl border border-white/10 bg-surface-void/70 px-4 py-3 text-left transition-colors hover:bg-white/[0.08] md:self-center"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white shadow-glow-emerald">
                  {currentTrack?.id === trending[0].id && isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </span>
                <div>
                  <p className="text-xs font-bold text-ink-primary">
                    Quick Play #{1}: {trending[0].title}
                  </p>
                  <p className="text-[11px] text-ink-muted">{trending[0].artist_name}</p>
                </div>
              </button>
            )}
          </div>
        </GlassCard>
      </motion.section>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <motion.section variants={staggerItem} className="space-y-3.5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-brand-cyan" />
            <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
              Recently Played
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyPlayed.slice(0, 6).map((track) => {
              const active = currentTrack?.id === track.id && isPlaying;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleTrackCardPlay(track, recentlyPlayed)}
                  className={cn(
                    'group glass-card flex items-center justify-between overflow-hidden rounded-2xl p-2.5 pr-3.5 text-left transition-colors hover:bg-white/[0.08]',
                    active && 'border-brand-emerald/45 bg-white/[0.07]'
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <OptimizedImage
                      src={track.cover_url}
                      alt={track.title}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-ink-primary">
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-ink-secondary">
                        {track.artist_name}
                      </p>
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white shadow-glow-emerald">
                    {active ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* New Releases */}
      <motion.section variants={staggerItem} className="space-y-3.5">
        <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
          New Releases
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            {newReleases.map((track) => (
              <MediaCard
                key={track.id}
                to={`/app/song/${track.id}`}
                title={track.title}
                subtitle={`${track.artist_name} • ${track.genre}`}
                imageUrl={track.cover_url}
                badge="New"
                isActivePlaying={currentTrack?.id === track.id && isPlaying}
                onPlay={() => handleTrackCardPlay(track, newReleases)}
              />
            ))}
          </div>
        )}
      </motion.section>

      {/* Trending Songs */}
      <motion.section variants={staggerItem} className="space-y-3.5">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-brand-emerald" />
          <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
            Trending Songs
          </h2>
        </div>

        <GlassCard className="p-2">
          {loading ? (
            <div className="space-y-2">
              <TrackRowSkeleton />
              <TrackRowSkeleton />
              <TrackRowSkeleton />
            </div>
          ) : (
            trending.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                trackList={trending}
              />
            ))
          )}
        </GlassCard>
      </motion.section>

      {/* Featured Albums */}
      {albums.length > 0 && (
        <motion.section variants={staggerItem} className="space-y-3.5">
          <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
            Featured Albums
          </h2>
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            {albums.map((album) => (
              <MediaCard
                key={album.id}
                to={`/app/album/${album.id}`}
                title={album.title}
                subtitle={`${album.artist_name} • ${album.release_year || ''}`}
                imageUrl={album.cover_url}
                badge={album.genre}
              />
            ))}
          </div>
        </motion.section>
      )}

      {/* Recommended For You */}
      {recommendations.length > 0 && (
        <motion.section variants={staggerItem} className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">
              Recommended For You
            </h2>
            {profile?.favorite_genres?.length > 0 && (
              <span className="text-xs text-brand-mint">
                Tuned to {profile.favorite_genres.slice(0, 2).join(' & ')}
              </span>
            )}
          </div>
          <GlassCard className="p-2">
            {recommendations.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                trackList={recommendations}
              />
            ))}
          </GlassCard>
        </motion.section>
      )}
    </motion.div>
  );
}

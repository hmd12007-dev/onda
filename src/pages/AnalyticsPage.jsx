import { useEffect, useState } from 'react';
import { BarChart2, Clock, Flame, Heart, Mic2, Music } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { fetchListeningStats } from '@/services/socialService';
import { fetchFollowedArtists } from '@/services/socialService';
import { staggerContainer, staggerItem } from '@/utils/motion';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/utils/cn';

function StatCard({ icon: Icon, label, value, accent = 'text-brand-mint' }) {
  return (
    <GlassCard className="flex items-center gap-4 p-5">
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] ring-1 ring-white/10', accent)}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs text-ink-muted">{label}</p>
        <p className="mt-0.5 font-display text-2xl font-extrabold text-ink-primary">{value}</p>
      </div>
    </GlassCard>
  );
}

function MiniBar({ value, max, label }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="truncate text-ink-secondary">{label}</span>
        <span className="ml-2 shrink-0 font-semibold text-ink-primary">{value}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-aurora-gradient transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function AnalyticsPage() {
  const { user, isSupabaseConfigured } = useAuth();
  const [stats, setStats] = useState(null);
  const [followedArtists, setFollowedArtists] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Analytics',
    description: 'Your personal listening dashboard — plays, top genres, and followed artists.',
    noIndex: true,
  });

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all([
      fetchListeningStats(user.id),
      fetchFollowedArtists(user.id),
    ]).then(([statsData, artists]) => {
      if (!active) return;
      setStats(statsData);
      setFollowedArtists(artists);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [user?.id]);

  const maxDailyPlays = stats
    ? Math.max(...(stats.dailyPlays?.map((d) => d.plays) || [1]), 1)
    : 1;

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={staggerItem}>
        <Badge variant="violet">
          <BarChart2 className="h-3.5 w-3.5" />
          Listener Portal
        </Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Your Analytics
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          A personal view of your listening habits, top genres, and followed artists.
        </p>
      </motion.div>

      {!isSupabaseConfigured && (
        <GlassCard className="p-5 text-sm text-amber-200 border border-amber-500/30 bg-amber-500/10">
          Connect Supabase to unlock full analytics. Showing local data only.
        </GlassCard>
      )}

      {/* Stat Cards */}
      {loading ? (
        <motion.div variants={staggerItem} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </motion.div>
      ) : (
        <motion.div variants={staggerItem} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Music} label="Total Plays" value={stats?.totalPlays ?? 0} accent="text-brand-mint" />
          <StatCard icon={Heart} label="Liked Songs" value={stats?.totalLikes ?? 0} accent="text-brand-emerald" />
          <StatCard icon={Clock} label="Minutes Listened" value={stats?.totalMinutes ?? 0} accent="text-brand-cyan" />
          <StatCard icon={Mic2} label="Artists Followed" value={followedArtists.length} accent="text-brand-violet" />
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Plays — last 7 days */}
        <motion.div variants={staggerItem}>
          <GlassCard className="p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-brand-emerald" />
              <h2 className="font-display text-base font-bold">Plays This Week</h2>
            </div>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-6 rounded-lg" />)}
              </div>
            ) : !stats?.dailyPlays?.length ? (
              <EmptyState title="No play history yet" description="Start listening to see your daily stats." />
            ) : (
              <div className="space-y-3">
                {stats.dailyPlays.map(({ day, plays }) => (
                  <MiniBar key={day} label={day} value={plays} max={maxDailyPlays} />
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Top Genres */}
        <motion.div variants={staggerItem}>
          <GlassCard className="p-6 space-y-5">
            <div className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-brand-cyan" />
              <h2 className="font-display text-base font-bold">Top Genres</h2>
            </div>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-6 rounded-lg" />)}
              </div>
            ) : !stats?.topGenres?.length ? (
              <EmptyState title="No genre data yet" description="Play more tracks to see your taste profile." />
            ) : (
              <div className="space-y-3">
                {stats.topGenres.map(({ genre, count }) => (
                  <MiniBar key={genre} label={genre} value={count} max={stats.topGenres[0].count} />
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>

      {/* Followed Artists */}
      <motion.div variants={staggerItem} className="space-y-4">
        <h2 className="font-display text-lg font-bold">Followed Artists</h2>
        {loading ? (
          <div className="flex gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-24 rounded-full" />
            ))}
          </div>
        ) : followedArtists.length === 0 ? (
          <EmptyState
            icon={<Mic2 className="h-5 w-5" />}
            title="No followed artists yet"
            description="Follow artists from their pages to see them here."
          />
        ) : (
          <div className="flex flex-wrap gap-4">
            {followedArtists.map((artist) => (
              <a
                key={artist.id}
                href={`/app/artist/${artist.id}`}
                className="group flex flex-col items-center gap-2 text-center"
              >
                <div className="h-20 w-20 overflow-hidden rounded-full bg-surface-card ring-2 ring-white/10 transition-all group-hover:ring-brand-mint/50">
                  {artist.image_url ? (
                    <img src={artist.image_url} alt={artist.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-aurora-gradient opacity-60" />
                  )}
                </div>
                <p className="max-w-[80px] truncate text-xs font-semibold text-ink-secondary group-hover:text-ink-primary">
                  {artist.name}
                </p>
              </a>
            ))}
          </div>
        )}
      </motion.div>

      {/* Recent Tracks */}
      {stats?.recentTracks?.length > 0 && (
        <motion.div variants={staggerItem} className="space-y-4">
          <h2 className="font-display text-lg font-bold">Recently Played</h2>
          <GlassCard className="divide-y divide-white/[0.06]">
            {stats.recentTracks.map((track, i) => (
              <div key={`${track?.title}-${i}`} className="flex items-center gap-3 p-3">
                <span className="w-5 shrink-0 text-center text-xs text-ink-muted">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-primary">{track?.title}</p>
                  <p className="truncate text-xs text-ink-muted">{track?.artist_name}</p>
                </div>
                {track?.genre && (
                  <Badge variant="outline" className="hidden sm:inline-flex">{track.genre}</Badge>
                )}
              </div>
            ))}
          </GlassCard>
        </motion.div>
      )}
    </motion.div>
  );
}

/**
 * Social features: follow/unfollow artists, fetch followed artist IDs.
 * Falls back to localStorage when Supabase is not configured.
 */

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { normalizeError } from '@/utils/errors';
import { logWarning } from '@/utils/logger';

const FOLLOWS_KEY = (userId) => `onda_follows_${userId || 'guest'}`;

function readLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* ignore */ }
}

const isUuid = (id) =>
  typeof id === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/** Returns the list of artist IDs the user follows. */
export async function fetchFollowedArtistIds(userId) {
  const local = readLocal(FOLLOWS_KEY(userId));

  if (isSupabaseConfigured && supabase && userId) {
    try {
      const { data, error } = await supabase
        .from('artist_follows')
        .select('artist_id')
        .eq('user_id', userId);

      if (!error && data) {
        const dbIds = data.map((r) => r.artist_id);
        return Array.from(new Set([...dbIds, ...local]));
      }
    } catch (err) {
      logWarning('fetchFollowedArtistIds fallback', err);
    }
  }

  return local;
}

/** Toggle follow/unfollow. Returns the new followed state (true = now following). */
export async function toggleFollowArtist(userId, artistId, isCurrentlyFollowing) {
  const local = readLocal(FOLLOWS_KEY(userId));
  const next = isCurrentlyFollowing
    ? local.filter((id) => id !== artistId)
    : [artistId, ...local.filter((id) => id !== artistId)];
  writeLocal(FOLLOWS_KEY(userId), next);

  if (isSupabaseConfigured && supabase && userId && isUuid(artistId)) {
    try {
      if (isCurrentlyFollowing) {
        const { error } = await supabase
          .from('artist_follows')
          .delete()
          .eq('user_id', userId)
          .eq('artist_id', artistId);
        if (error) throw new Error(normalizeError(error));
      } else {
        const { error } = await supabase
          .from('artist_follows')
          .upsert({ user_id: userId, artist_id: artistId });
        if (error) throw new Error(normalizeError(error));
      }
    } catch (err) {
      logWarning('toggleFollowArtist sync error', err);
      // Don't rethrow — optimistic local update already happened
    }
  }

  return !isCurrentlyFollowing;
}

/** Fetch full artist objects for all artists the user follows. */
export async function fetchFollowedArtists(userId) {
  const ids = await fetchFollowedArtistIds(userId);
  if (ids.length === 0) return [];

  if (isSupabaseConfigured && supabase) {
    const uuids = ids.filter(isUuid);
    if (uuids.length > 0) {
      try {
        const { data, error } = await supabase
          .from('artists')
          .select('*')
          .in('id', uuids);
        if (!error && data) return data;
      } catch (err) {
        logWarning('fetchFollowedArtists fallback', err);
      }
    }
  }

  // Fallback: return stubs so the UI still renders
  return ids.map((id) => ({ id, name: id, image_url: '', genres: [] }));
}

/** Analytics helpers --------------------------------------------------- */

/** Fetch aggregate listening stats for the current user from Supabase. */
export async function fetchListeningStats(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;

  try {
    const [historyRes, likesRes] = await Promise.all([
      supabase
        .from('listening_history')
        .select('track_id, played_at, tracks(title, artist_name, genre, duration_seconds)')
        .eq('user_id', userId)
        .order('played_at', { ascending: false })
        .limit(200),
      supabase
        .from('liked_tracks')
        .select('track_id, liked_at')
        .eq('user_id', userId),
    ]);

    const history = historyRes.data || [];
    const likes = likesRes.data || [];

    // Plays per genre
    const genreCounts = {};
    let totalMinutes = 0;
    for (const row of history) {
      const genre = row.tracks?.genre || 'Unknown';
      genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      totalMinutes += (row.tracks?.duration_seconds || 0) / 60;
    }

    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }));

    // Plays per day (last 7 days)
    const now = Date.now();
    const dailyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      dailyMap[d.toLocaleDateString('en-US', { weekday: 'short' })] = 0;
    }
    for (const row of history) {
      const d = new Date(row.played_at);
      if (now - d.getTime() <= 7 * 86400000) {
        const label = d.toLocaleDateString('en-US', { weekday: 'short' });
        if (label in dailyMap) dailyMap[label]++;
      }
    }
    const dailyPlays = Object.entries(dailyMap).map(([day, plays]) => ({ day, plays }));

    return {
      totalPlays: history.length,
      totalLikes: likes.length,
      totalMinutes: Math.round(totalMinutes),
      topGenres,
      dailyPlays,
      recentTracks: history.slice(0, 5).map((r) => r.tracks).filter(Boolean),
    };
  } catch (err) {
    logWarning('fetchListeningStats error', err);
    return null;
  }
}

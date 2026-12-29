import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { getPlaylistCover, resolveFallbackTracks, sanitizeCoverUrl } from '@/data/catalogFallback';
import { normalizeError } from '@/utils/errors';

function withCoverFallback(playlist, index = 0) {
  if (!playlist) return playlist;
  return {
    ...playlist,
    cover_url: getPlaylistCover(playlist, index),
  };
}

const LIKES_KEY = (userId) => `onda_likes_${userId || 'guest'}`;
const PLAYLISTS_KEY = (userId) => `onda_playlists_${userId || 'guest'}`;
const RECENT_KEY = (userId) => `onda_recent_${userId || 'guest'}`;

const isUuid = (id) =>
  typeof id === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export async function fetchLikedTrackIds(userId) {
  const localLikes = readLocalJson(LIKES_KEY(userId), []);

  if (isSupabaseConfigured && supabase && userId) {
    try {
      const { data, error } = await supabase
        .from('liked_tracks')
        .select('track_id')
        .eq('user_id', userId);

      if (!error && data) {
        const dbIds = data.map((row) => row.track_id);
        return Array.from(new Set([...dbIds, ...localLikes]));
      }
    } catch (err) {
      console.warn('Likes fetch fallback:', err);
    }
  }
  return localLikes;
}

export async function fetchLikedTracks(userId) {
  const likedIds = await fetchLikedTrackIds(userId);
  if (likedIds.length === 0) return [];

  const fallbackMap = new Map(resolveFallbackTracks().map((t) => [t.id, t]));
  const dbTracks = [];

  if (isSupabaseConfigured && supabase) {
    const uuidLikes = likedIds.filter(isUuid);
    if (uuidLikes.length > 0) {
      try {
        const { data } = await supabase
          .from('tracks')
          .select('*, albums(title, cover_url)')
          .in('id', uuidLikes);
        if (data) {
          dbTracks.push(
            ...data.map((row) => ({
              ...row,
              album_title: row.albums?.title || 'Single',
              cover_url: sanitizeCoverUrl(row.cover_url || row.albums?.cover_url || '', row.id || row.title),
            }))
          );
        }
      } catch (err) {
        console.warn('Liked tracks fetch fallback:', err);
      }
    }
  }

  const dbMap = new Map(dbTracks.map((t) => [t.id, t]));
  return likedIds
    .map((id) => dbMap.get(id) || fallbackMap.get(id))
    .filter(Boolean);
}

export async function toggleLikeTrack(userId, trackId, isCurrentlyLiked) {
  const localLikes = readLocalJson(LIKES_KEY(userId), []);
  const nextLikes = isCurrentlyLiked
    ? localLikes.filter((id) => id !== trackId)
    : [trackId, ...localLikes.filter((id) => id !== trackId)];
  writeLocalJson(LIKES_KEY(userId), nextLikes);

  if (isSupabaseConfigured && supabase && userId && isUuid(trackId)) {
    try {
      if (isCurrentlyLiked) {
        await supabase
          .from('liked_tracks')
          .delete()
          .eq('user_id', userId)
          .eq('track_id', trackId);
      } else {
        await supabase
          .from('liked_tracks')
          .upsert({ user_id: userId, track_id: trackId });
      }
    } catch (err) {
      console.warn('Toggle like sync warning:', err);
    }
  }

  return !isCurrentlyLiked;
}

export async function fetchRecentlyPlayed(userId, limit = 10) {
  const localIds = readLocalJson(RECENT_KEY(userId), []);
  const fallbackMap = new Map(resolveFallbackTracks().map((t) => [t.id, t]));

  if (isSupabaseConfigured && supabase && userId) {
    try {
      const { data, error } = await supabase
        .from('listening_history')
        .select('track_id, played_at, tracks(*, albums(title, cover_url))')
        .eq('user_id', userId)
        .order('played_at', { ascending: false })
        .limit(limit * 2);

      if (!error && data && data.length > 0) {
        const seen = new Set();
        const unique = [];
        for (const row of data) {
          if (row.tracks && !seen.has(row.track_id)) {
            seen.add(row.track_id);
            unique.push({
              ...row.tracks,
              album_title: row.tracks.albums?.title || 'Single',
              cover_url: sanitizeCoverUrl(row.tracks.cover_url || row.tracks.albums?.cover_url || '', row.tracks.id || row.tracks.title),
            });
          }
          if (unique.length >= limit) break;
        }
        if (unique.length > 0) return unique;
      }
    } catch (err) {
      console.warn('Recently played fallback:', err);
    }
  }

  return localIds
    .map((id) => fallbackMap.get(id))
    .filter(Boolean)
    .slice(0, limit);
}

export async function fetchUserPlaylists(userId) {
  const localPlaylists = readLocalJson(PLAYLISTS_KEY(userId), []);

  if (isSupabaseConfigured && supabase && userId) {
    try {
      const { data, error } = await supabase
        .from('playlists')
        .select('*, playlist_tracks(track_id)')
        .eq('owner_id', userId)
        .order('updated_at', { ascending: false });

      if (!error && data) {
        return data.map((p, idx) =>
          withCoverFallback(
            {
              ...p,
              trackIds: (p.playlist_tracks || []).map((pt) => pt.track_id),
            },
            idx
          )
        );
      }
    } catch (err) {
      console.warn('Playlists fetch fallback:', err);
    }
  }
  return localPlaylists.map((p, idx) => withCoverFallback(p, idx));
}

export async function fetchPlaylistById(playlistId, userId) {
  const localPlaylists = readLocalJson(PLAYLISTS_KEY(userId), []);
  const localMatch = localPlaylists.find((p) => p.id === playlistId);

  const fallbackMap = new Map(resolveFallbackTracks().map((t) => [t.id, t]));

  if (isSupabaseConfigured && supabase && isUuid(playlistId)) {
    try {
      const { data: playlist, error } = await supabase
        .from('playlists')
        .select('*')
        .eq('id', playlistId)
        .maybeSingle();

      if (!error && playlist) {
        const { data: items } = await supabase
          .from('playlist_tracks')
          .select('position, tracks(*, albums(title, cover_url))')
          .eq('playlist_id', playlistId)
          .order('position', { ascending: true });

        const tracks = (items || [])
          .map((item) => item.tracks)
          .filter(Boolean)
          .map((t) => ({
            ...t,
            album_title: t.albums?.title || 'Single',
            cover_url: t.cover_url || t.albums?.cover_url || '',
          }));

        return { playlist: withCoverFallback(playlist, 0), tracks };
      }
    } catch (err) {
      console.warn('Playlist detail fallback:', err);
    }
  }

  if (!localMatch) return null;
  const tracks = (localMatch.trackIds || [])
    .map((id) => fallbackMap.get(id))
    .filter(Boolean);

  return { playlist: withCoverFallback(localMatch, 0), tracks };
}

export async function createPlaylist({
  ownerId,
  title,
  description = '',
  coverUrl = '',
  isPublic = true,
}) {
  if (!title?.trim()) throw new Error('Playlist title is required.');
  const resolvedCover = coverUrl || getPlaylistCover({ title: title.trim() }, 0);

  if (isSupabaseConfigured && supabase && ownerId) {
    const { data, error } = await supabase
      .from('playlists')
      .insert({
        owner_id: ownerId,
        title: title.trim(),
        description: description.trim(),
        cover_url: resolvedCover,
        is_public: isPublic,
      })
      .select()
      .single();

    if (error) throw new Error(normalizeError(error));
    return { ...data, trackIds: [] };
  }

  const localPlaylists = readLocalJson(PLAYLISTS_KEY(ownerId), []);
  const created = {
    id: `pl-${Date.now()}`,
    owner_id: ownerId || 'guest',
    title: title.trim(),
    description: description.trim(),
    cover_url: resolvedCover,
    is_public: isPublic,
    trackIds: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  writeLocalJson(PLAYLISTS_KEY(ownerId), [created, ...localPlaylists]);
  return created;
}

export async function updatePlaylist(playlistId, ownerId, updates) {
  if (isSupabaseConfigured && supabase && isUuid(playlistId)) {
    const { data, error } = await supabase
      .from('playlists')
      .update({
        title: updates.title?.trim(),
        description: updates.description?.trim(),
        cover_url: updates.cover_url,
        is_public: updates.is_public,
      })
      .eq('id', playlistId)
      .select()
      .single();

    if (error) throw new Error(normalizeError(error));
    return data;
  }

  const localPlaylists = readLocalJson(PLAYLISTS_KEY(ownerId), []);
  const next = localPlaylists.map((p) =>
    p.id === playlistId
      ? { ...p, ...updates, updated_at: new Date().toISOString() }
      : p
  );
  writeLocalJson(PLAYLISTS_KEY(ownerId), next);
  return next.find((p) => p.id === playlistId);
}

export async function deletePlaylist(playlistId, ownerId) {
  if (isSupabaseConfigured && supabase && isUuid(playlistId)) {
    const { error } = await supabase.from('playlists').delete().eq('id', playlistId);
    if (error) throw new Error(normalizeError(error));
    return;
  }

  const localPlaylists = readLocalJson(PLAYLISTS_KEY(ownerId), []);
  writeLocalJson(
    PLAYLISTS_KEY(ownerId),
    localPlaylists.filter((p) => p.id !== playlistId)
  );
}

export async function addTrackToPlaylist(playlistId, trackId, ownerId) {
  if (isSupabaseConfigured && supabase && isUuid(playlistId) && isUuid(trackId)) {
    const { data: existing } = await supabase
      .from('playlist_tracks')
      .select('position')
      .eq('playlist_id', playlistId)
      .order('position', { ascending: false })
      .limit(1);

    const nextPos = existing?.[0] ? existing[0].position + 1 : 0;

    const { error } = await supabase.from('playlist_tracks').upsert(
      {
        playlist_id: playlistId,
        track_id: trackId,
        position: nextPos,
      },
      { onConflict: 'playlist_id,track_id' }
    );
    if (error) throw new Error(normalizeError(error));
    return;
  }

  const localPlaylists = readLocalJson(PLAYLISTS_KEY(ownerId), []);
  const next = localPlaylists.map((p) => {
    if (p.id !== playlistId) return p;
    const trackIds = Array.from(new Set([...(p.trackIds || []), trackId]));
    return { ...p, trackIds, updated_at: new Date().toISOString() };
  });
  writeLocalJson(PLAYLISTS_KEY(ownerId), next);
}

export async function removeTrackFromPlaylist(playlistId, trackId, ownerId) {
  if (isSupabaseConfigured && supabase && isUuid(playlistId) && isUuid(trackId)) {
    const { error } = await supabase
      .from('playlist_tracks')
      .delete()
      .eq('playlist_id', playlistId)
      .eq('track_id', trackId);
    if (error) throw new Error(normalizeError(error));
    return;
  }

  const localPlaylists = readLocalJson(PLAYLISTS_KEY(ownerId), []);
  const next = localPlaylists.map((p) => {
    if (p.id !== playlistId) return p;
    return {
      ...p,
      trackIds: (p.trackIds || []).filter((id) => id !== trackId),
      updated_at: new Date().toISOString(),
    };
  });
  writeLocalJson(PLAYLISTS_KEY(ownerId), next);
}
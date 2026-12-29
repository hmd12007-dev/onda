import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { getOptimizedAudioUrl } from '@/lib/cloudinary';
import {
  FALLBACK_ALBUMS,
  FALLBACK_ARTISTS,
  resolveFallbackTracks,
  sanitizeCoverUrl,
} from '@/data/catalogFallback';
import { normalizeError } from '@/utils/errors';

function mapDbTrack(row) {
  return {
    ...row,
    album_title: row.albums?.title || row.album_title || 'Single',
    cover_url: sanitizeCoverUrl(
      row.cover_url || row.albums?.cover_url || '',
      row.id || row.title
    ),
    audio_url: getOptimizedAudioUrl(row.audio_url),
  };
}

function mergeUniqueByKey(primary = [], secondary = [], keyFn) {
  const seen = new Set();
  const merged = [];
  for (const item of [...primary, ...secondary]) {
    const key = keyFn(item);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }
  return merged;
}

const trackKey = (t) => `${(t.title || '').toLowerCase()}::${(t.artist_name || '').toLowerCase()}`;

async function searchItunesSongs(query, limit = 12) {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&country=IN&limit=${limit}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || [])
      .filter((r) => r.previewUrl)
      .map((r) => ({
        id: `itunes-${r.trackId}`,
        title: r.trackName,
        artist_name: r.artistName,
        album_title: r.collectionName || 'Single',
        genre: r.primaryGenreName || 'Bollywood',
        duration_seconds: Math.round((r.trackTimeMillis || 210000) / 1000),
        cover_url: (r.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
        audio_url: r.previewUrl,
        play_count: 500000,
        audio_quality: 'iTunes Preview',
        created_at: r.releaseDate || new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

export async function fetchAllTracks({ limit = 40 } = {}) {
  const curated = resolveFallbackTracks();
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select('*, albums(title, cover_url)')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (!error && data && data.length > 0) {
        return mergeUniqueByKey(data.map(mapDbTrack), curated, trackKey).slice(0, limit);
      }
    } catch (err) {
      console.warn('Falling back to local catalog tracks:', err);
    }
  }
  return curated.slice(0, limit);
}

export async function fetchTrendingTracks(limit = 8) {
  const curated = [...resolveFallbackTracks()].sort(
    (a, b) => (b.play_count || 0) - (a.play_count || 0)
  );
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select('*, albums(title, cover_url)')
        .order('play_count', { ascending: false })
        .limit(limit);

      if (!error && data && data.length > 0) {
        return mergeUniqueByKey(curated, data.map(mapDbTrack), trackKey)
          .sort((a, b) => (b.play_count || 0) - (a.play_count || 0))
          .slice(0, limit);
      }
    } catch (err) {
      console.warn('Trending query fallback:', err);
    }
  }

  return curated.slice(0, limit);
}

export async function fetchNewReleases(limit = 8) {
  const curated = [...resolveFallbackTracks()].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select('*, albums(title, cover_url)')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (!error && data && data.length > 0) {
        return mergeUniqueByKey(data.map(mapDbTrack), curated, trackKey)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, limit);
      }
    } catch (err) {
      console.warn('New releases query fallback:', err);
    }
  }

  return curated.slice(0, limit);
}

export async function fetchRecommendations({ favoriteGenres = [], excludeIds = [], limit = 6 } = {}) {
  const all = await fetchAllTracks({ limit: 50 });
  const excludeSet = new Set(excludeIds);
  const genreSet = new Set(favoriteGenres.map((g) => g.toLowerCase()));

  const scored = all
    .filter((t) => !excludeSet.has(t.id))
    .map((track) => {
      const matchesGenre = genreSet.has((track.genre || '').toLowerCase());
      return {
        track,
        score: (matchesGenre ? 1000 : 0) + Math.log10((track.play_count || 10) + 1) * 10,
      };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((item) => item.track);
}

export async function fetchTrackById(trackId) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select('*, albums(id, title, cover_url, release_year), artists(id, name, image_url, verified)')
        .eq('id', trackId)
        .maybeSingle();

      if (!error && data) {
        return {
          ...mapDbTrack(data),
          artist: data.artists || null,
          album: data.albums || null,
        };
      }
    } catch (err) {
      console.warn('Track detail fallback:', err);
    }
  }

  const tracks = resolveFallbackTracks();
  const track = tracks.find((t) => t.id === trackId) || null;
  if (!track) return null;

  return {
    ...track,
    artist: FALLBACK_ARTISTS.find((a) => a.id === track.artist_id) || null,
    album: FALLBACK_ALBUMS.find((al) => al.id === track.album_id) || null,
  };
}

export async function fetchArtists() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('artists')
        .select('*')
        .order('name', { ascending: true });

      if (!error && data && data.length > 0) {
        const dbArtists = data.map((a) => ({
          ...a,
          image_url: sanitizeCoverUrl(a.image_url, a.id || a.name),
        }));
        return mergeUniqueByKey(FALLBACK_ARTISTS, dbArtists, (a) => (a.name || '').toLowerCase());
      }
    } catch (err) {
      console.warn('Artists fallback:', err);
    }
  }
  return FALLBACK_ARTISTS;
}

export async function fetchArtistById(artistId) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: artist, error } = await supabase
        .from('artists')
        .select('*')
        .eq('id', artistId)
        .maybeSingle();

      if (!error && artist) {
        const [{ data: tracks }, { data: albums }] = await Promise.all([
          supabase
            .from('tracks')
            .select('*, albums(title, cover_url)')
            .eq('artist_id', artistId)
            .order('play_count', { ascending: false }),
          supabase
            .from('albums')
            .select('*')
            .eq('artist_id', artistId)
            .order('release_year', { ascending: false }),
        ]);

        return {
          artist,
          tracks: (tracks || []).map(mapDbTrack),
          albums: albums || [],
        };
      }
    } catch (err) {
      console.warn('Artist detail fallback:', err);
    }
  }

  const artist = FALLBACK_ARTISTS.find((a) => a.id === artistId) || null;
  if (!artist) return null;

  const tracks = resolveFallbackTracks().filter((t) => t.artist_id === artistId);
  const albums = FALLBACK_ALBUMS.filter((al) => al.artist_id === artistId);
  return { artist, tracks, albums };
}

export async function fetchAlbums() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('albums')
        .select('*, artists(name)')
        .order('release_year', { ascending: false });

      if (!error && data && data.length > 0) {
        const dbAlbums = data.map((al) => ({
          ...al,
          artist_name: al.artists?.name || 'Various Artists',
          cover_url: sanitizeCoverUrl(al.cover_url, al.id || al.title),
        }));
        return mergeUniqueByKey(FALLBACK_ALBUMS, dbAlbums, (a) => (a.title || '').toLowerCase());
      }
    } catch (err) {
      console.warn('Albums fallback:', err);
    }
  }
  return FALLBACK_ALBUMS;
}

export async function fetchAlbumById(albumId) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: album, error } = await supabase
        .from('albums')
        .select('*, artists(id, name, image_url)')
        .eq('id', albumId)
        .maybeSingle();

      if (!error && album) {
        const { data: tracks } = await supabase
          .from('tracks')
          .select('*')
          .eq('album_id', albumId)
          .order('created_at', { ascending: true });

        return {
          album: { ...album, artist_name: album.artists?.name || 'Artist' },
          tracks: (tracks || []).map((t) => ({
            ...mapDbTrack(t),
            album_title: album.title,
            cover_url: t.cover_url || album.cover_url,
          })),
        };
      }
    } catch (err) {
      console.warn('Album detail fallback:', err);
    }
  }

  const album = FALLBACK_ALBUMS.find((a) => a.id === albumId) || null;
  if (!album) return null;
  const tracks = resolveFallbackTracks().filter((t) => t.album_id === albumId);
  return { album, tracks };
}

export async function searchCatalog(rawQuery) {
  const query = (rawQuery || '').trim();
  if (!query) {
    return { tracks: [], artists: [], albums: [], playlists: [] };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const pattern = `%${query}%`;
      const [tracksRes, artistsRes, albumsRes, playlistsRes] = await Promise.all([
        supabase
          .from('tracks')
          .select('*, albums(title, cover_url)')
          .or(`title.ilike.${pattern},artist_name.ilike.${pattern},genre.ilike.${pattern}`)
          .limit(20),
        supabase
          .from('artists')
          .select('*')
          .ilike('name', pattern)
          .limit(10),
        supabase
          .from('albums')
          .select('*, artists(name)')
          .ilike('title', pattern)
          .limit(10),
        supabase
          .from('playlists')
          .select('*')
          .eq('is_public', true)
          .ilike('title', pattern)
          .limit(10),
      ]);

      const hasDbResults =
        (tracksRes.data?.length || 0) +
          (artistsRes.data?.length || 0) +
          (albumsRes.data?.length || 0) +
          (playlistsRes.data?.length || 0) >
        0;

      if (hasDbResults) {
        return {
          tracks: (tracksRes.data || []).map(mapDbTrack),
          artists: artistsRes.data || [],
          albums: (albumsRes.data || []).map((a) => ({
            ...a,
            artist_name: a.artists?.name || 'Artist',
          })),
          playlists: playlistsRes.data || [],
        };
      }
    } catch (err) {
      console.warn('Search query fallback:', err);
    }
  }

  const q = query.toLowerCase();
  const localTracks = resolveFallbackTracks().filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.artist_name.toLowerCase().includes(q) ||
      (t.genre || '').toLowerCase().includes(q)
  );
  const itunesTracks = await searchItunesSongs(query, 12);

  return {
    tracks: mergeUniqueByKey(localTracks, itunesTracks, trackKey),
    artists: FALLBACK_ARTISTS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.genres || []).some((g) => g.toLowerCase().includes(q))
    ),
    albums: FALLBACK_ALBUMS.filter(
      (al) =>
        al.title.toLowerCase().includes(q) ||
        al.artist_name.toLowerCase().includes(q)
    ),
    playlists: [],
  };
}

export async function recordTrackPlay(userId, trackId) {
  if (!trackId) return;

  // Always keep local recently played fallback updated for instant UX
  try {
    const key = `onda_recent_${userId || 'guest'}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const next = [trackId, ...existing.filter((id) => id !== trackId)].slice(0, 20);
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }

  if (!isSupabaseConfigured || !supabase) return;

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    trackId
  );
  if (!isUuid) return;

  try {
    await supabase.rpc('increment_track_play_count', { track_uuid: trackId });
    if (userId) {
      await supabase.from('listening_history').insert({
        user_id: userId,
        track_id: trackId,
      });
    }
  } catch (err) {
    console.warn('Play telemetry warning:', err);
  }
}

export async function createUploadedTrack({
  title,
  artistName,
  genre,
  durationSeconds,
  audioUrl,
  coverUrl,
  cloudinaryPublicId,
}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Connect Supabase in .env to persist uploaded tracks.');
  }

  const { data, error } = await supabase
    .from('tracks')
    .insert({
      title: title.trim(),
      artist_name: artistName.trim(),
      genre: genre || 'Electronic',
      duration_seconds: Math.max(1, Number(durationSeconds) || 180),
      audio_url: audioUrl,
      cover_url: coverUrl || '',
      cloudinary_public_id: cloudinaryPublicId || '',
      audio_quality: 'Studio Upload',
    })
    .select()
    .single();

  if (error) throw new Error(normalizeError(error));
  return mapDbTrack(data);
}

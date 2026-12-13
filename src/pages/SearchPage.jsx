import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/Card';
import { CardSkeleton, TrackRowSkeleton } from '@/components/ui/Skeleton';
import { MediaCard } from '@/components/music/MediaCard';
import { TrackRow } from '@/components/music/TrackRow';
import { useUI } from '@/context/UIContext';
import { useDebounce } from '@/hooks/useDebounce';
import { searchCatalog } from '@/services/musicService';
import { GENRE_MOODS } from '@/data/mockCatalog';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/utils/cn';

const FILTERS = ['all', 'songs', 'artists', 'albums', 'playlists'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { searchQuery, setSearchQuery } = useUI();

  const urlQuery = searchParams.get('q') || '';
  const effectiveQuery = searchQuery || urlQuery;
  const debouncedQuery = useDebounce(effectiveQuery.trim(), 220);

  const [filter, setFilter] = useState('all');
  const [results, setResults] = useState({ tracks: [], artists: [], albums: [], playlists: [] });
  const [searching, setSearching] = useState(false);

  usePageMeta({
    title: debouncedQuery ? `"${debouncedQuery}"` : 'Search',
    description: 'Search songs, artists, albums, and playlists on Onda.',
  });

  useEffect(() => {
    if (urlQuery && !searchQuery) {
      setSearchQuery(urlQuery);
    }
  }, [urlQuery, searchQuery, setSearchQuery]);

  useEffect(() => {
    if (debouncedQuery) {
      setSearchParams({ q: debouncedQuery }, { replace: true });
    } else if (searchParams.has('q')) {
      setSearchParams({}, { replace: true });
    }
  }, [debouncedQuery, searchParams, setSearchParams]);

  useEffect(() => {
    let active = true;
    if (!debouncedQuery) {
      setResults({ tracks: [], artists: [], albums: [], playlists: [] });
      setSearching(false);
      return undefined;
    }

    setSearching(true);
    searchCatalog(debouncedQuery)
      .then((res) => {
        if (active) setResults(res);
      })
      .finally(() => {
        if (active) setSearching(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const totalMatches = useMemo(
    () =>
      results.tracks.length +
      results.artists.length +
      results.albums.length +
      results.playlists.length,
    [results]
  );

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="cyan">
          <SearchIcon className="h-3.5 w-3.5" />
          Real-Time Search
        </Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          {debouncedQuery ? `Results for "${debouncedQuery}"` : 'Search Onda'}
        </h1>
      </div>

      {/* Filter Pills */}
      {debouncedQuery && (
        <div className="flex max-w-full overflow-x-auto no-scrollbar gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={cn(
                'rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition-colors whitespace-nowrap',
                filter === item
                  ? 'border-brand-emerald/50 bg-brand-emerald/20 text-brand-mint'
                  : 'border-white/10 bg-white/[0.04] text-ink-secondary hover:text-ink-primary'
              )}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {!debouncedQuery ? (
        <section className="space-y-4">
          <p className="text-sm text-ink-secondary">
            Start typing in the search bar above or pick a mood to explore:
          </p>
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
            {GENRE_MOODS.map((genre) => (
              <button
                key={genre.id}
                type="button"
                onClick={() => setSearchQuery(genre.name.split(' ')[0])}
                className="glass-card rounded-2xl p-5 text-left transition-transform hover:-translate-y-0.5"
              >
                <div
                  className={`mb-3 h-16 rounded-xl bg-gradient-to-br ${genre.color} ring-1 ring-white/10`}
                />
                <p className="font-display text-base font-bold text-ink-primary">
                  {genre.name}
                </p>
                <p className="text-xs text-ink-muted">{genre.count}</p>
              </button>
            ))}
          </div>
        </section>
      ) : searching ? (
        <div className="space-y-4">
          <TrackRowSkeleton />
          <TrackRowSkeleton />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      ) : totalMatches === 0 ? (
        <EmptyState
          icon={<SearchIcon className="h-6 w-6" />}
          title="No matches found"
          description={`No songs, artists, albums, or playlists matched "${debouncedQuery}".`}
        />
      ) : (
        <div className="space-y-8">
          {(filter === 'all' || filter === 'songs') && results.tracks.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold">Songs</h2>
              <GlassCard className="p-2">
                {results.tracks.map((track, idx) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    index={idx}
                    trackList={results.tracks}
                  />
                ))}
              </GlassCard>
            </section>
          )}

          {(filter === 'all' || filter === 'artists') && results.artists.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold">Artists</h2>
              <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
                {results.artists.map((artist) => (
                  <MediaCard
                    key={artist.id}
                    to={`/app/artist/${artist.id}`}
                    title={artist.name}
                    subtitle="Artist"
                    imageUrl={artist.image_url}
                    circular
                  />
                ))}
              </div>
            </section>
          )}

          {(filter === 'all' || filter === 'albums') && results.albums.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold">Albums</h2>
              <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
                {results.albums.map((album) => (
                  <MediaCard
                    key={album.id}
                    to={`/app/album/${album.id}`}
                    title={album.title}
                    subtitle={`${album.artist_name} • ${album.release_year || ''}`}
                    imageUrl={album.cover_url}
                  />
                ))}
              </div>
            </section>
          )}

          {(filter === 'all' || filter === 'playlists') &&
            results.playlists.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-lg font-bold">Playlists</h2>
                <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
                  {results.playlists.map((pl) => (
                    <MediaCard
                      key={pl.id}
                      to={`/app/playlist/${pl.id}`}
                      title={pl.title}
                      subtitle={pl.description || 'Public Playlist'}
                      imageUrl={pl.cover_url}
                    />
                  ))}
                </div>
              </section>
            )}
        </div>
      )}
    </div>
  );
}

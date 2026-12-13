import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { TiltCard } from '@/components/ui/Card';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { MediaCard } from '@/components/music/MediaCard';
import { GENRE_MOODS } from '@/data/mockCatalog';
import { useUI } from '@/context/UIContext';
import { fetchAlbums, fetchArtists } from '@/services/musicService';
import { usePageMeta } from '@/hooks/usePageMeta';

export function ExplorePage() {
  const navigate = useNavigate();
  const { setSearchQuery } = useUI();

  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Explore',
    description: 'Browse artists, albums, and genre moods on Onda.',
  });

  useEffect(() => {
    let active = true;
    Promise.all([fetchArtists(), fetchAlbums()])
      .then(([artistsData, albumsData]) => {
        if (!active) return;
        setArtists(artistsData);
        setAlbums(albumsData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="cyan">
          <Compass className="h-3.5 w-3.5" />
          Browse Catalog
        </Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Explore Artists, Albums & Moods
        </h1>
      </div>

      {/* Artists */}
      <section className="space-y-3.5">
        <h2 className="font-display text-lg font-bold sm:text-xl">Featured Artists</h2>
        {loading ? (
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
            {artists.map((artist) => (
              <MediaCard
                key={artist.id}
                to={`/app/artist/${artist.id}`}
                title={artist.name}
                subtitle={(artist.genres || []).join(' • ') || 'Artist'}
                imageUrl={artist.image_url}
                circular
              />
            ))}
          </div>
        )}
      </section>

      {/* Albums */}
      <section className="space-y-3.5">
        <h2 className="font-display text-lg font-bold sm:text-xl">Albums</h2>
        <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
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
      </section>

      {/* Moods */}
      <section className="space-y-3.5">
        <h2 className="font-display text-lg font-bold sm:text-xl">Browse by Mood</h2>
        <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
          {GENRE_MOODS.map((genre) => (
            <TiltCard
              key={genre.id}
              onClick={() => {
                setSearchQuery(genre.name.split(' ')[0]);
                navigate('/app/search');
              }}
              className="cursor-pointer p-5"
            >
              <div
                className={`mb-4 flex h-24 items-end rounded-xl bg-gradient-to-br ${genre.color} p-4 ring-1 ring-white/10`}
              >
                <span className="font-mono text-xs text-ink-primary/90">
                  {genre.count}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-ink-primary">
                {genre.name}
              </h3>
            </TiltCard>
          ))}
        </div>
      </section>
    </div>
  );
}

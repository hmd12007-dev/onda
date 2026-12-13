import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Edit3, ListMusic, Play, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Skeleton, TrackRowSkeleton } from '@/components/ui/Skeleton';
import { PlaylistModal } from '@/components/music/PlaylistModal';
import { TrackRow } from '@/components/music/TrackRow';
import { useAuth } from '@/context/AuthContext';
import { useLibrary } from '@/context/LibraryContext';
import { usePlayer } from '@/context/PlayerContext';
import { fetchPlaylistById } from '@/services/libraryService';
import { fetchAllTracks } from '@/services/musicService';

export function PlaylistPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { playTrack } = usePlayer();
  const {
    editPlaylist,
    removePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
  } = useLibrary();

  const [playlist, setPlaylist] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadPlaylist = useCallback(async () => {
    setLoading(true);
    try {
      const [res, allTracks] = await Promise.all([
        fetchPlaylistById(id, user?.id),
        fetchAllTracks({ limit: 12 }),
      ]);
      if (res) {
        setPlaylist(res.playlist);
        setTracks(res.tracks);
        const existingIds = new Set(res.tracks.map((t) => t.id));
        setSuggested(allTracks.filter((t) => !existingIds.has(t.id)).slice(0, 5));
      } else {
        setPlaylist(null);
      }
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    loadPlaylist();
  }, [loadPlaylist]);

  const handleEditSubmit = async ({ title, description, coverUrl, isPublic }) => {
    const updated = await editPlaylist(id, {
      title,
      description,
      cover_url: coverUrl,
      is_public: isPublic,
    });
    setPlaylist((prev) => ({ ...prev, ...updated }));
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await removePlaylist(id);
      navigate('/app/library', { replace: true });
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveTrack = async (trackId) => {
    await removeSongFromPlaylist(id, trackId);
    setTracks((prev) => prev.filter((t) => t.id !== trackId));
  };

  const handleQuickAdd = async (track) => {
    await addSongToPlaylist(id, track);
    setTracks((prev) => [...prev, track]);
    setSuggested((prev) => prev.filter((t) => t.id !== track.id));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-56 rounded-3xl" />
        <TrackRowSkeleton />
        <TrackRowSkeleton />
      </div>
    );
  }

  if (!playlist) {
    return (
      <EmptyState
        icon={<ListMusic className="h-6 w-6" />}
        title="Playlist not found"
        description="This playlist may have been deleted."
        action={
          <Link to="/app/library">
            <Button>Back to Library</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <GlassCard className="aurora-border-glow p-5 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end">
          <div className="flex h-40 w-40 sm:h-48 sm:w-48 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-surface-card shadow-2xl ring-1 ring-white/15">
            {playlist.cover_url ? (
              <img
                src={playlist.cover_url}
                alt={playlist.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <ListMusic className="h-14 w-14 text-brand-mint" />
            )}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="emerald">Playlist</Badge>
              <Badge variant="outline">
                {playlist.is_public ? 'Public' : 'Private'}
              </Badge>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              {playlist.title}
            </h1>

            {playlist.description && (
              <p className="text-sm text-ink-secondary max-w-2xl">
                {playlist.description}
              </p>
            )}

            <p className="text-xs font-medium text-ink-muted">
              {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                size="lg"
                disabled={tracks.length === 0}
                onClick={() => playTrack(tracks[0], tracks)}
                leftIcon={<Play className="h-4 w-4 fill-current" />}
              >
                Play All
              </Button>
              <Button
                variant="glass"
                onClick={() => setIsEditOpen(true)}
                leftIcon={<Edit3 className="h-4 w-4" />}
              >
                Edit
              </Button>
              <Button
                variant="danger"
                onClick={() => setIsDeleteOpen(true)}
                leftIcon={<Trash2 className="h-4 w-4" />}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Playlist Tracks */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold">Tracks</h2>
        {tracks.length === 0 ? (
          <EmptyState
            icon={<ListMusic className="h-6 w-6" />}
            title="This playlist is empty"
            description="Add songs from the recommendations below or from anywhere in Onda."
          />
        ) : (
          <GlassCard className="p-2">
            {tracks.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                trackList={tracks}
                onRemoveFromPlaylist={handleRemoveTrack}
              />
            ))}
          </GlassCard>
        )}
      </section>

      {/* Quick Add Songs */}
      {suggested.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold">Recommended to Add</h2>
          <GlassCard className="divide-y divide-white/[0.06] p-2">
            {suggested.map((track) => (
              <div
                key={track.id}
                className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-white/[0.04]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={track.cover_url}
                    alt={track.title}
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-primary">
                      {track.title}
                    </p>
                    <p className="truncate text-xs text-ink-secondary">
                      {track.artist_name}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleQuickAdd(track)}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Add
                </Button>
              </div>
            ))}
          </GlassCard>
        </section>
      )}

      <PlaylistModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        initialPlaylist={playlist}
        onSubmit={handleEditSubmit}
      />

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Playlist?"
        description={`Are you sure you want to permanently delete "${playlist.title}"?`}
        maxWidth="max-w-sm"
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={() => setIsDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={deleting} onClick={handleDelete}>
            Delete Playlist
          </Button>
        </div>
      </Modal>
    </div>
  );
}

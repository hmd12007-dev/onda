import { useState } from 'react';
import { ListMusic, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { useLibrary } from '@/context/LibraryContext';
import { useUI } from '@/context/UIContext';

export function AddToPlaylistModal() {
  const {
    playlists,
    addToPlaylistTrack,
    closeAddToPlaylistModal,
    addSongToPlaylist,
    createNewPlaylist,
  } = useLibrary();
  const { toast } = useUI();

  const [newTitle, setNewTitle] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [creating, setCreating] = useState(false);

  const handleSelectPlaylist = async (playlistId) => {
    if (!addToPlaylistTrack) return;
    setBusyId(playlistId);
    try {
      await addSongToPlaylist(playlistId, addToPlaylistTrack);
      closeAddToPlaylistModal();
    } catch (err) {
      toast.error('Failed to add song', err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !addToPlaylistTrack) return;

    setCreating(true);
    try {
      const created = await createNewPlaylist({ title: newTitle.trim() });
      await addSongToPlaylist(created.id, addToPlaylistTrack);
      setNewTitle('');
      closeAddToPlaylistModal();
    } catch (err) {
      toast.error('Could not create playlist', err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(addToPlaylistTrack)}
      onClose={closeAddToPlaylistModal}
      title="Add to Playlist"
      description={
        addToPlaylistTrack
          ? `Choose a playlist for "${addToPlaylistTrack.title}"`
          : ''
      }
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <form onSubmit={handleQuickCreate} className="flex gap-2">
          <Input
            placeholder="New playlist name..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            containerClassName="flex-1"
          />
          <Button
            type="submit"
            size="md"
            isLoading={creating}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create
          </Button>
        </form>

        <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
          {playlists.length === 0 ? (
            <p className="py-4 text-center text-xs text-ink-muted">
              No playlists yet. Create your first one above.
            </p>
          ) : (
            playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                disabled={busyId === pl.id}
                onClick={() => handleSelectPlaylist(pl.id)}
                className="flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.08]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-card">
                  {pl.cover_url ? (
                    <OptimizedImage
                      src={pl.cover_url}
                      alt={pl.title}
                      className="h-full w-full object-cover"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ListMusic className="h-4 w-4 text-brand-mint" />
                  )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-primary">
                      {pl.title}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {(pl.trackIds || []).length} songs
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-brand-mint">
                  {busyId === pl.id ? 'Adding...' : 'Add'}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}

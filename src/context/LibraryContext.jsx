import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import {
  addTrackToPlaylist,
  createPlaylist,
  deletePlaylist,
  fetchLikedTrackIds,
  fetchLikedTracks,
  fetchRecentlyPlayed,
  fetchUserPlaylists,
  removeTrackFromPlaylist,
  toggleLikeTrack,
  updatePlaylist,
} from '@/services/libraryService';

const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useUI();

  const [likedTrackIds, setLikedTrackIds] = useState([]);
  const [likedTracks, setLikedTracks] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);

  // Modal targets managed globally so any TrackRow can open Add-To-Playlist
  const [addToPlaylistTrack, setAddToPlaylistTrack] = useState(null);

  const refreshLibrary = useCallback(async () => {
    setIsLoadingLibrary(true);
    try {
      const [ids, likes, recent, userPlaylists] = await Promise.all([
        fetchLikedTrackIds(user?.id),
        fetchLikedTracks(user?.id),
        fetchRecentlyPlayed(user?.id, 12),
        fetchUserPlaylists(user?.id),
      ]);
      setLikedTrackIds(ids);
      setLikedTracks(likes);
      setRecentlyPlayed(recent);
      setPlaylists(userPlaylists);
    } catch (err) {
      console.error('Library refresh error:', err);
    } finally {
      setIsLoadingLibrary(false);
    }
  }, [user?.id]);

  const refreshRecentlyPlayed = useCallback(async () => {
    const recent = await fetchRecentlyPlayed(user?.id, 12);
    setRecentlyPlayed(recent);
  }, [user?.id]);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  useEffect(() => {
    const handler = () => refreshRecentlyPlayed();
    window.addEventListener('onda:track-played', handler);
    return () => window.removeEventListener('onda:track-played', handler);
  }, [refreshRecentlyPlayed]);

  const isTrackLiked = useCallback(
    (trackId) => likedTrackIds.includes(trackId),
    [likedTrackIds]
  );

  const toggleLike = useCallback(
    async (track) => {
      if (!track) return;
      const currentlyLiked = likedTrackIds.includes(track.id);

      // Optimistic update
      setLikedTrackIds((prev) =>
        currentlyLiked ? prev.filter((id) => id !== track.id) : [track.id, ...prev]
      );
      setLikedTracks((prev) =>
        currentlyLiked
          ? prev.filter((item) => item.id !== track.id)
          : [track, ...prev.filter((item) => item.id !== track.id)]
      );

      try {
        await toggleLikeTrack(user?.id, track.id, currentlyLiked);
        toast.success(
          currentlyLiked ? 'Removed from Liked Songs' : 'Saved to Liked Songs',
          track.title
        );
      } catch (err) {
        toast.error('Could not update like', err.message);
        refreshLibrary();
      }
    },
    [likedTrackIds, user?.id, toast, refreshLibrary]
  );

  const handleCreatePlaylist = useCallback(
    async (payload) => {
      const created = await createPlaylist({
        ownerId: user?.id,
        ...payload,
      });
      setPlaylists((prev) => [created, ...prev]);
      toast.success('Playlist created', created.title);
      return created;
    },
    [user?.id, toast]
  );

  const handleUpdatePlaylist = useCallback(
    async (playlistId, updates) => {
      const updated = await updatePlaylist(playlistId, user?.id, updates);
      setPlaylists((prev) =>
        prev.map((p) => (p.id === playlistId ? { ...p, ...updated } : p))
      );
      toast.success('Playlist updated', updated.title);
      return updated;
    },
    [user?.id, toast]
  );

  const handleDeletePlaylist = useCallback(
    async (playlistId) => {
      await deletePlaylist(playlistId, user?.id);
      setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      toast.info('Playlist deleted');
    },
    [user?.id, toast]
  );

  const handleAddTrackToPlaylist = useCallback(
    async (playlistId, track) => {
      await addTrackToPlaylist(playlistId, track.id, user?.id);
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId
            ? {
                ...p,
                trackIds: Array.from(new Set([...(p.trackIds || []), track.id])),
              }
            : p
        )
      );
      toast.success('Added to playlist', track.title);
    },
    [user?.id, toast]
  );

  const handleRemoveTrackFromPlaylist = useCallback(
    async (playlistId, trackId) => {
      await removeTrackFromPlaylist(playlistId, trackId, user?.id);
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId
            ? { ...p, trackIds: (p.trackIds || []).filter((id) => id !== trackId) }
            : p
        )
      );
      toast.info('Removed from playlist');
    },
    [user?.id, toast]
  );

  const value = useMemo(
    () => ({
      likedTrackIds,
      likedTracks,
      recentlyPlayed,
      playlists,
      isLoadingLibrary,
      isTrackLiked,
      toggleLike,
      refreshLibrary,
      refreshRecentlyPlayed,
      createNewPlaylist: handleCreatePlaylist,
      editPlaylist: handleUpdatePlaylist,
      removePlaylist: handleDeletePlaylist,
      addSongToPlaylist: handleAddTrackToPlaylist,
      removeSongFromPlaylist: handleRemoveTrackFromPlaylist,
      addToPlaylistTrack,
      openAddToPlaylistModal: setAddToPlaylistTrack,
      closeAddToPlaylistModal: () => setAddToPlaylistTrack(null),
    }),
    [
      likedTrackIds,
      likedTracks,
      recentlyPlayed,
      playlists,
      isLoadingLibrary,
      isTrackLiked,
      toggleLike,
      refreshLibrary,
      refreshRecentlyPlayed,
      handleCreatePlaylist,
      handleUpdatePlaylist,
      handleDeletePlaylist,
      handleAddTrackToPlaylist,
      handleRemoveTrackFromPlaylist,
      addToPlaylistTrack,
    ]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return ctx;
}

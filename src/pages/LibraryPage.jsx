import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Heart, History, ListMusic, Play, Plus, UploadCloud } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/Card';
import { MediaCard } from '@/components/music/MediaCard';
import { PlaylistModal } from '@/components/music/PlaylistModal';
import { TrackRow } from '@/components/music/TrackRow';
import { UploadTrackModal } from '@/components/music/UploadTrackModal';
import { useLibrary } from '@/context/LibraryContext';
import { usePlayer } from '@/context/PlayerContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/utils/cn';

const TABS = [
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'liked', label: 'Liked Songs', icon: Heart },
  { id: 'recent', label: 'Recently Played', icon: History },
];

export function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'playlists';
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) ? initialTab : 'playlists'
  );
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const { playlists, likedTracks, recentlyPlayed, createNewPlaylist } = useLibrary();
  const { playTrack } = usePlayer();

  usePageMeta({ title: 'Library', description: 'Your playlists, liked songs, and listening history.', noIndex: true });

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="violet">Your Vault</Badge>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Personal Library
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage playlists, liked songs, listening history, and studio uploads.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="glass"
            leftIcon={<UploadCloud className="h-4 w-4" />}
            onClick={() => setIsUploadOpen(true)}
          >
            Upload Audio
          </Button>
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setIsPlaylistModalOpen(true)}
          >
            New Playlist
          </Button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex max-w-full overflow-x-auto no-scrollbar">
        <div className="inline-flex shrink-0 rounded-2xl border border-white/10 bg-surface-elevated/70 p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectTab(id)}
              className={cn(
                'inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm',
                activeTab === id
                  ? 'bg-white/10 text-ink-primary shadow-sm'
                  : 'text-ink-muted hover:text-ink-primary'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'playlists' && (
        playlists.length === 0 ? (
          <EmptyState
            icon={<ListMusic className="h-6 w-6" />}
            title="Create your first playlist"
            description="Organize your favorite tracks with custom cover art and shareable collections."
            action={
              <Button
                onClick={() => setIsPlaylistModalOpen(true)}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Create Playlist
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
            {playlists.map((pl) => (
              <MediaCard
                key={pl.id}
                to={`/app/playlist/${pl.id}`}
                title={pl.title}
                subtitle={`${(pl.trackIds || []).length} songs • ${
                  pl.is_public ? 'Public' : 'Private'
                }`}
                imageUrl={pl.cover_url}
              />
            ))}
          </div>
        )
      )}

      {activeTab === 'liked' && (
        likedTracks.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="No liked songs yet"
            description="Tap the heart icon on any song or in the player to save it here."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => playTrack(likedTracks[0], likedTracks)}
                leftIcon={<Play className="h-3.5 w-3.5 fill-current" />}
              >
                Play All ({likedTracks.length})
              </Button>
            </div>
            <GlassCard className="p-2">
              {likedTracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  trackList={likedTracks}
                />
              ))}
            </GlassCard>
          </div>
        )
      )}

      {activeTab === 'recent' && (
        recentlyPlayed.length === 0 ? (
          <EmptyState
            icon={<History className="h-6 w-6" />}
            title="No listening history yet"
            description="Play any song from Home or Explore and it will appear here automatically."
          />
        ) : (
          <GlassCard className="p-2">
            {recentlyPlayed.map((track, idx) => (
              <TrackRow
                key={`${track.id}-${idx}`}
                track={track}
                index={idx}
                trackList={recentlyPlayed}
              />
            ))}
          </GlassCard>
        )
      )}

      <PlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
        onSubmit={createNewPlaylist}
      />

      <UploadTrackModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploaded={(track) => playTrack(track, [track])}
      />
    </div>
  );
}

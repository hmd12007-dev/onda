import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  Home,
  Library,
  ListMusic,
  Plus,
  Search,
  User,
} from 'lucide-react';
import { OptimizedImage } from '@/components/ui/OptimizedImage';
import { Logo } from '@/components/brand/Logo';
import { PlaylistModal } from '@/components/music/PlaylistModal';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/context/AuthContext';
import { useLibrary } from '@/context/LibraryContext';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { to: '/app/home', label: 'Home', icon: Home },
  { to: '/app/search', label: 'Search', icon: Search },
  { to: '/app/explore', label: 'Explore', icon: Compass },
  { to: '/app/library', label: 'Library', icon: Library },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/app/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  const { isSidebarCollapsed, toggleSidebar } = useUI();
  const { profile } = useAuth();
  const { playlists, likedTrackIds, createNewPlaylist } = useLibrary();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <>
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-white/[0.07] bg-surface-base/95 transition-[width] duration-200 ease-out',
          isSidebarCollapsed ? 'w-[82px]' : 'w-[264px]'
        )}
      >
        {/* Top Logo & Collapse Toggle */}
        <div className="flex h-[68px] items-center justify-between px-4 border-b border-white/[0.05]">
          <NavLink to="/app/home" className="overflow-hidden">
            <Logo size="sm" showWordmark={!isSidebarCollapsed} animated />
          </NavLink>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-primary"
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Primary Navigation */}
        <nav className="space-y-1 p-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={isSidebarCollapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-white/[0.09] text-ink-primary shadow-sm ring-1 ring-white/10'
                    : 'text-ink-secondary hover:bg-white/[0.05] hover:text-ink-primary',
                  isSidebarCollapsed && 'justify-center px-0'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-5 w-5 shrink-0 transition-colors',
                      isActive ? 'text-brand-mint' : 'text-ink-muted group-hover:text-ink-primary'
                    )}
                  />
                  {!isSidebarCollapsed && <span className="truncate">{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Live Playlists & Liked Songs */}
        <div className="mt-1 flex-1 overflow-y-auto px-3 py-2">
          <div
            className={cn(
              'mb-2 flex items-center justify-between px-2',
              isSidebarCollapsed && 'justify-center px-0'
            )}
          >
            {!isSidebarCollapsed && (
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                Playlists
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              title="Create playlist"
              aria-label="Create playlist"
              className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-primary"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-1">
            <NavLink
              to="/app/library?tab=liked"
              title={isSidebarCollapsed ? 'Liked Songs' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/[0.05]',
                isSidebarCollapsed && 'justify-center px-0'
              )}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500/35 to-amber-500/25 ring-1 ring-white/10">
                <Heart className="h-4 w-4 fill-brand-emerald text-brand-emerald" />
              </div>
              {!isSidebarCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-primary">Liked Songs</p>
                  <p className="truncate text-xs text-ink-muted">
                    {likedTrackIds.length} saved
                  </p>
                </div>
              )}
            </NavLink>

            {playlists.map((pl) => (
              <NavLink
                key={pl.id}
                to={`/app/playlist/${pl.id}`}
                title={isSidebarCollapsed ? pl.title : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/[0.05]',
                    isActive && 'bg-white/[0.08]',
                    isSidebarCollapsed && 'justify-center px-0'
                  )
                }
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/[0.06] ring-1 ring-white/10">
                  {pl.cover_url ? (
                    <OptimizedImage
                      src={pl.cover_url}
                      alt={pl.title}
                      className="h-full w-full object-cover"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ListMusic className="h-4 w-4 text-brand-cyan" />
                  )}
                </div>
                {!isSidebarCollapsed && (
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-primary">{pl.title}</p>
                    <p className="truncate text-xs text-ink-muted">
                      {(pl.trackIds || []).length} songs
                    </p>
                  </div>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Bottom Tier Card */}
        {!isSidebarCollapsed && (
          <div className="p-3">
            <div className="glass-card rounded-2xl p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-mint">
                  {profile?.subscription_tier || 'Free'} Tier
                </span>
                <span className="h-2 w-2 rounded-full bg-brand-emerald shadow-glow-emerald" />
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
                Streaming, playlists, and Cloudinary media active.
              </p>
            </div>
          </div>
        )}
      </aside>

      <PlaylistModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={createNewPlaylist}
      />
    </>
  );
}

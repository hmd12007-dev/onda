import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { MobileBottomNav, MobileDrawer } from './MobileNav';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { FullScreenPlayer } from '@/components/player/FullScreenPlayer';
import { QueueDrawer } from '@/components/player/QueueDrawer';
import { AddToPlaylistModal } from '@/components/music/AddToPlaylistModal';

export function AppShell() {
  return (
    <div className="relative flex h-[100dvh] w-full overflow-hidden bg-surface-void text-ink-primary">
      {/* Subtle Ambient Background Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-aurora-subtle opacity-80"
      />

      <Sidebar />
      <MobileDrawer />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar />

        <main
          id="main-content"
          aria-label="Main content"
          className="flex-1 overflow-y-auto overscroll-y-contain px-4 py-5 pb-40 sm:px-6 sm:py-6 sm:pb-36 lg:px-8 lg:pb-8"
        >
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>

        <MiniPlayer />
      </div>

      <MobileBottomNav />
      <QueueDrawer />
      <FullScreenPlayer />
      <AddToPlaylistModal />
    </div>
  );
}

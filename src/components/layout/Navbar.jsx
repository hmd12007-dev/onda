import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Dropdown } from '@/components/ui/Dropdown';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, signOut } = useAuth();
  const { openMobileDrawer, searchQuery, setSearchQuery, toast } = useUI();

  const displayName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'Listener';

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.info('Signed out', 'See you on your next listening session.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error('Sign out failed', err.message);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between gap-2.5 border-b border-white/[0.06] bg-surface-base/85 px-3.5 backdrop-blur-md sm:gap-3 sm:px-6">
      {/* Left: Mobile Menu + History Controls + Search */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={openMobileDrawer}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-ink-primary transition-colors hover:bg-white/10 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-ink-secondary transition-colors hover:bg-white/10 hover:text-ink-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate(1)}
            aria-label="Go forward"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-ink-secondary transition-colors hover:bg-white/10 hover:text-ink-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Search Pill */}
        <div className="relative min-w-0 flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => {
              if (!location.pathname.startsWith('/app/search')) {
                navigate('/app/search');
              }
            }}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (!location.pathname.startsWith('/app/search')) {
                navigate('/app/search');
              }
            }}
            placeholder="Search songs, artists, albums..."
            className="h-10 w-full rounded-full border border-white/10 bg-white/[0.05] pl-10 pr-9 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-brand-mint/60 focus:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-brand-emerald/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:bg-white/10 hover:text-ink-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Phase Badge + Notifications + Profile Dropdown */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Badge variant="emerald" className="hidden md:inline-flex py-1">
          <Sparkles className="h-3.5 w-3.5" />
          Onda Studio
        </Badge>

        <button
          type="button"
          onClick={() =>
            toast.info('Notifications', 'You are all caught up. Release alerts arrive in Phase 2.')
          }
          aria-label="Notifications"
          className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-ink-secondary transition-colors hover:bg-white/10 hover:text-ink-primary"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-brand-emerald" />
        </button>

        <Dropdown
          trigger={
            <button
              type="button"
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] p-1 sm:pr-3 transition-colors hover:border-white/20 hover:bg-white/[0.09]"
            >
              <Avatar src={profile?.avatar_url} name={displayName} size="xs" />
              <span className="hidden max-w-[115px] truncate text-xs font-semibold text-ink-primary sm:inline">
                {displayName}
              </span>
            </button>
          }
          items={[
            {
              label: 'Your Profile',
              icon: <User className="h-4 w-4" />,
              onClick: () => navigate('/app/profile'),
            },
            {
              label: 'Public Landing',
              icon: <ExternalLink className="h-4 w-4" />,
              onClick: () => navigate('/'),
            },
            { divider: true },
            {
              label: 'Sign Out',
              icon: <LogOut className="h-4 w-4" />,
              danger: true,
              onClick: handleSignOut,
            },
          ]}
        />
      </div>
    </header>
  );
}

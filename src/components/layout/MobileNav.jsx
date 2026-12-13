import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart2, Bell, Compass, Home, Library, LogOut, Search, User, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { to: '/app/home', label: 'Home', icon: Home },
  { to: '/app/search', label: 'Search', icon: Search },
  { to: '/app/explore', label: 'Explore', icon: Compass },
  { to: '/app/library', label: 'Library', icon: Library },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/app/profile', label: 'Profile', icon: User },
];

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="glass-panel-strong fixed inset-x-0 bottom-0 z-30 flex h-[64px] items-center justify-around border-t border-white/10 px-2 lg:hidden"
    >
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'flex min-w-[52px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-medium transition-colors',
              isActive ? 'text-brand-mint' : 'text-ink-muted hover:text-ink-primary'
            )
          }
        >
          <Icon className="h-5 w-5" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function MobileDrawer() {
  const { isMobileDrawerOpen, closeMobileDrawer, toast } = useUI();
  const { signOut, profile } = useAuth();

  return (
    <AnimatePresence>
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeMobileDrawer}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="glass-panel-strong relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between border-r border-white/10 p-5"
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <Logo size="sm" animated />
                <button
                  type="button"
                  onClick={closeMobileDrawer}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-ink-primary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-5 space-y-1.5">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={closeMobileDrawer}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-white/10 text-ink-primary ring-1 ring-white/10'
                          : 'text-ink-secondary hover:bg-white/[0.05] hover:text-ink-primary'
                      )
                    }
                  >
                    <Icon className="h-5 w-5 text-brand-mint" />
                    <span>{label}</span>
                  </NavLink>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    closeMobileDrawer();
                    toast.info('Notifications', 'You are all caught up.');
                  }}
                  className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-white/[0.05] hover:text-ink-primary"
                >
                  <Bell className="h-5 w-5 text-brand-cyan" />
                  <span>Notifications</span>
                </button>
              </nav>
            </div>

            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="rounded-xl bg-white/[0.04] p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-mint">
                  {profile?.subscription_tier || 'Free'} Plan
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Onda Studio Foundation
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  closeMobileDrawer();
                  signOut();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/15"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

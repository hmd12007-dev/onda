import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const UIContext = createContext(null);

let toastCounter = 0;

const DEFAULT_PREVIEW = {
  id: 'preview-default',
  title: 'Glass Horizon',
  subtitle: 'Kaelen Vey • Studio Preview',
  duration: '3:48',
};

export function UIProvider({ children }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTrack, setPreviewTrack] = useState(DEFAULT_PREVIEW);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const openMobileDrawer = useCallback(() => setIsMobileDrawerOpen(true), []);
  const closeMobileDrawer = useCallback(() => setIsMobileDrawerOpen(false), []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, description = '', type = 'info', duration = 3600 }) => {
      const id = ++toastCounter;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, type }]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const toast = useMemo(
    () => ({
      info: (title, description) => pushToast({ title, description, type: 'info' }),
      success: (title, description) => pushToast({ title, description, type: 'success' }),
      error: (title, description) => pushToast({ title, description, type: 'error', duration: 5000 }),
    }),
    [pushToast]
  );

  const playPreview = useCallback((item) => {
    setPreviewTrack({
      id: item.id || 'preview',
      title: item.title,
      subtitle: item.subtitle || item.artist || item.meta || 'Onda Editorial',
      duration: item.duration || '3:48',
    });
    setIsPreviewPlaying(true);
  }, []);

  const togglePreviewPlay = useCallback(() => {
    setIsPreviewPlaying((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      theme: 'dark',
      isSidebarCollapsed,
      setIsSidebarCollapsed,
      toggleSidebar,
      isMobileDrawerOpen,
      openMobileDrawer,
      closeMobileDrawer,
      toasts,
      dismissToast,
      toast,
      searchQuery,
      setSearchQuery,
      previewTrack,
      isPreviewPlaying,
      playPreview,
      togglePreviewPlay,
    }),
    [
      isSidebarCollapsed,
      toggleSidebar,
      isMobileDrawerOpen,
      openMobileDrawer,
      closeMobileDrawer,
      toasts,
      dismissToast,
      toast,
      searchQuery,
      previewTrack,
      isPreviewPlaying,
      playPreview,
      togglePreviewPlay,
    ]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return ctx;
}

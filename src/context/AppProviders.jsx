import { AuthProvider } from './AuthContext';
import { LibraryProvider } from './LibraryContext';
import { PlayerProvider } from './PlayerContext';
import { UIProvider } from './UIContext';

export function AppProviders({ children }) {
  return (
    <UIProvider>
      <AuthProvider>
        <LibraryProvider>
          <PlayerProvider>{children}</PlayerProvider>
        </LibraryProvider>
      </AuthProvider>
    </UIProvider>
  );
}

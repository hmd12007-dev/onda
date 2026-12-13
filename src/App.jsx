import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { LoadingScreen } from '@/components/common/LoadingScreen';
import { ProtectedRoute, PublicOnlyRoute } from '@/components/common/ProtectedRoute';
import { ToastContainer } from '@/components/common/ToastContainer';
import { AppShell } from '@/components/layout/AppShell';
import { AppProviders } from '@/context/AppProviders';

const LandingPage = lazy(() =>
  import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(() =>
  import('@/pages/auth/SignupPage').then((m) => ({ default: m.SignupPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const AuthCallbackPage = lazy(() =>
  import('@/pages/auth/AuthCallbackPage').then((m) => ({
    default: m.AuthCallbackPage,
  }))
);
const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const ExplorePage = lazy(() =>
  import('@/pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const SearchPage = lazy(() =>
  import('@/pages/SearchPage').then((m) => ({ default: m.SearchPage }))
);
const SongPage = lazy(() =>
  import('@/pages/SongPage').then((m) => ({ default: m.SongPage }))
);
const ArtistPage = lazy(() =>
  import('@/pages/ArtistPage').then((m) => ({ default: m.ArtistPage }))
);
const AlbumPage = lazy(() =>
  import('@/pages/AlbumPage').then((m) => ({ default: m.AlbumPage }))
);
const PlaylistPage = lazy(() =>
  import('@/pages/PlaylistPage').then((m) => ({ default: m.PlaylistPage }))
);
const LibraryPage = lazy(() =>
  import('@/pages/LibraryPage').then((m) => ({ default: m.LibraryPage }))
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const AnalyticsPage = lazy(() =>
  import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AppProviders>
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              {/* Public Marketing Landing */}
              <Route path="/" element={<LandingPage />} />

              {/* Public-Only Auth Routes */}
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* OAuth / Email Confirmation Callback */}
              <Route path="/auth/callback" element={<AuthCallbackPage />} />

              {/* Protected Authenticated App Shell */}
              <Route element={<ProtectedRoute />}>
                <Route path="/app" element={<AppShell />}>
                  <Route index element={<Navigate to="/app/home" replace />} />
                  <Route path="home" element={<HomePage />} />
                  <Route path="search" element={<SearchPage />} />
                  <Route path="explore" element={<ExplorePage />} />
                  <Route path="library" element={<LibraryPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="song/:id" element={<SongPage />} />
                  <Route path="artist/:id" element={<ArtistPage />} />
                  <Route path="album/:id" element={<AlbumPage />} />
                  <Route path="playlist/:id" element={<PlaylistPage />} />
                </Route>
              </Route>

              {/* 404 Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          <ToastContainer />
        </AppProviders>
      </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { LoadingScreen } from '@/components/common/LoadingScreen';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [callbackError, setCallbackError] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    async function handleCallback() {
      const searchParams = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

      const errorMsg =
        searchParams.get('error_description') ||
        hashParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error');

      if (errorMsg) {
        if (active) {
          setCallbackError(decodeURIComponent(errorMsg.replace(/\+/g, ' ')));
          setCheckingSession(false);
        }
        return;
      }

      if (supabase) {
        // Supabase client (detectSessionInUrl: true) automatically processes #access_token and ?code=.
        // Awaiting getSession() waits for that single initialization without double-consuming the code.
        const { error } = await supabase.auth.getSession();
        if (error && active) {
          setCallbackError(error.message);
        }
      }

      if (active) {
        setCheckingSession(false);
      }
    }

    handleCallback();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (callbackError || isLoading || checkingSession) return;

    if (isAuthenticated) {
      navigate('/app/home', { replace: true });
      return;
    }

    const timer = setTimeout(() => {
      navigate('/login', { replace: true });
    }, 1200);

    return () => clearTimeout(timer);
  }, [callbackError, checkingSession, isAuthenticated, isLoading, navigate]);

  if (callbackError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-void bg-aurora-subtle px-4">
        <div className="glass-panel-strong max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-ink-primary">
            Authentication failed
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">{callbackError}</p>
          <div className="mt-6">
            <Link to="/login">
              <Button>Back to Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <LoadingScreen message="Completing authentication..." />;
}

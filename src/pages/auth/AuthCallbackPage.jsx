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
        if (active) setCallbackError(errorMsg);
        return;
      }

      // Check if session already detected by detectSessionInUrl
      if (supabase && active) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          if (active) navigate('/app/home', { replace: true });
          return;
        }
      }

      // Implicit flow: access_token in hash fragment
      const accessToken = hashParams.get('access_token');
      if (accessToken && supabase && active) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: hashParams.get('refresh_token') || '',
        });
        if (error) {
          console.error('setSession error:', error);
          if (active) setCallbackError(error.message);
        } else if (active) {
          navigate('/app/home', { replace: true });
        }
        return;
      }

      // Auth code flow: code in search params
      const code = searchParams.get('code');
      if (code && supabase && active) {
        try {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            console.error('exchangeCodeForSession error:', error);
            // If code already consumed (detectSessionInUrl handled it), check session again
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
              if (active) navigate('/app/home', { replace: true });
            } else {
              if (active) setCallbackError(error.message);
            }
          } else {
            if (active) navigate('/app/home', { replace: true });
          }
        } catch (err) {
          console.error('exchangeCodeForSession exception:', err);
          if (active) setCallbackError(err.message || 'Authentication failed');
        }
        return;
      }
    }

    handleCallback();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (callbackError || isLoading) return;
    if (isAuthenticated) {
      navigate('/app/home', { replace: true });
      return;
    }
  }, [callbackError, isAuthenticated, isLoading, navigate]);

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

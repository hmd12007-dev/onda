import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signInWithOAuth } = useAuth();
  const { toast } = useUI();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState(null);

  const redirectTo = location.state?.from?.pathname || '/app/home';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email.trim() || !password) {
      setFormError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      toast.success('Welcome back to Onda');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider) => {
    setFormError('');
    setOauthProvider(provider);
    try {
      await signInWithOAuth(provider);
    } catch (err) {
      setFormError(err.message);
      setOauthProvider(null);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your Onda profile and soundscape."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
            {formError}
          </div>
        )}

        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="current-password"
          required
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-brand-mint hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" isLoading={submitting} className="w-full" size="lg">
          Sign In
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Or continue with
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          isLoading={oauthProvider === 'google'}
          disabled={Boolean(oauthProvider) || submitting}
          onClick={() => handleOAuth('google')}
        >
          Google
        </Button>
        <Button
          variant="secondary"
          isLoading={oauthProvider === 'github'}
          disabled={Boolean(oauthProvider) || submitting}
          onClick={() => handleOAuth('github')}
        >
          GitHub
        </Button>
      </div>

      <p className="mt-6 text-center text-xs text-ink-secondary">
        New to Onda?{' '}
        <Link to="/signup" className="font-semibold text-brand-mint hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

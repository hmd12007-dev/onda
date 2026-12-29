import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AtSign, Lock, Mail, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { AuthLayout } from './AuthLayout';

export function SignupPage() {
  const navigate = useNavigate();
  const { signUp, signInWithOAuth } = useAuth();
  const { toast } = useUI();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await signUp({
        email: email.trim(),
        password,
        displayName,
        username,
      });

      if (data?.session) {
        toast.success('Account created!', 'Welcome to Onda.');
        navigate('/app/home', { replace: true });
      } else {
        setVerificationSent(true);
        toast.success('Check your inbox', 'Confirm your email to activate your account.');
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async () => {
    setFormError('');
    setOauthLoading(true);
    try {
      await signInWithOAuth('google');
    } catch (err) {
      setFormError(err.message);
      setOauthLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle="One quick step before entering Onda."
      >
        <div className="space-y-4 text-sm text-ink-secondary">
          <p>
            We sent a confirmation link to{' '}
            <span className="font-semibold text-ink-primary">{email}</span>. Click
            the link in your inbox to complete registration.
          </p>
          <Link to="/login" className="block">
            <Button className="w-full" size="lg">
              Return to Sign In
            </Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Onda and build your dark-mode audio sanctuary."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
            {formError}
          </div>
        )}
        

        <Input
          label="Display Name"
          placeholder="Aria Vance"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          leftIcon={<User className="h-4 w-4" />}
          required
        />

        <Input
          label="Username"
          placeholder="ariavance"
          value={username}
          onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
          leftIcon={<AtSign className="h-4 w-4" />}
          hint="Letters, numbers, and underscores only."
        />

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
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
          required
        />

        <Button type="submit" isLoading={submitting} className="w-full" size="lg">
          Create Account
        </Button>
      </form>
      <div className="my-6 flex items-center gap-3">
  <div className="h-px flex-1 bg-white/10" />
  <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
    Or continue with
  </span>
  <div className="h-px flex-1 bg-white/10" />
</div>

<Button
  type="button"
  variant="secondary"
  isLoading={oauthLoading}
  disabled={oauthLoading || submitting}
  onClick={handleOAuth}
  className="w-full"
>
  Continue with Google
</Button>

      <p className="mt-6 text-center text-xs text-ink-secondary">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-mint hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

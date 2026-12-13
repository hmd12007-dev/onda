import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { AuthLayout } from './AuthLayout';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const { toast } = useUI();

  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await resetPassword(email.trim());
      setSent(true);
      toast.success('Reset link sent', 'Check your inbox for recovery instructions.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Enter your email and we will send a recovery link."
    >
      {sent ? (
        <div className="space-y-4 text-sm text-ink-secondary">
          <p>
            If an account exists for{' '}
            <span className="font-semibold text-ink-primary">{email}</span>, a
            password reset link is on its way.
          </p>
          <Link to="/login" className="block">
            <Button className="w-full" size="lg">
              Back to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
            required
          />

          <Button type="submit" isLoading={submitting} className="w-full" size="lg">
            Send Recovery Link
          </Button>

          <p className="pt-2 text-center text-xs text-ink-secondary">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-brand-mint hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}

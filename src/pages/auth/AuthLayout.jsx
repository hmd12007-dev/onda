import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/context/AuthContext';
import { fadeInUp } from '@/utils/motion';

export function AuthLayout({ title, subtitle, children }) {
  const { isSupabaseConfigured } = useAuth();

  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-surface-void bg-aurora-subtle px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/">
            <Logo size="md" animated />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-ink-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold">Supabase environment keys missing</p>
              <p className="mt-1 text-amber-200/80">
                Copy <code className="font-mono">.env.example</code> to{' '}
                <code className="font-mono">.env</code> and add your{' '}
                <code className="font-mono">VITE_SUPABASE_URL</code> &{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to enable authentication.
              </p>
            </div>
          </div>
        )}

        <motion.div
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="glass-panel-strong rounded-3xl p-6 sm:p-8"
        >
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-sm text-ink-secondary">{subtitle}</p>
            )}
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
}

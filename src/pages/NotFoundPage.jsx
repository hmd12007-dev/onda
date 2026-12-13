import { Link } from 'react-router-dom';
import { ArrowLeft, Disc3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-void bg-aurora-subtle px-4 text-center">
      <div className="glass-panel-strong max-w-md rounded-3xl p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.06] text-brand-cyan ring-1 ring-white/10">
          <Disc3 className="h-7 w-7" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-mint">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-ink-primary">
          Track not found
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          The page you are looking for does not exist or has moved to another frequency.
        </p>
        <div className="mt-6">
          <Link to="/">
            <Button leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Onda
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

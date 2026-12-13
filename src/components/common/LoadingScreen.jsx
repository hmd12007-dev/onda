import { motion } from 'framer-motion';
import { Logo } from '@/components/brand/Logo';

export function LoadingScreen({ message = 'Tuning your soundscape...' }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-surface-void bg-aurora-subtle px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col items-center gap-5"
      >
        <Logo size="xl" animated showWordmark={false} />
        <div className="text-center">
          <p className="font-display text-lg font-bold tracking-tight text-ink-primary">
            Onda
          </p>
          <p className="mt-1 text-xs font-medium tracking-wider text-ink-secondary uppercase">
            {message}
          </p>
        </div>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full w-1/2 rounded-full bg-aurora-gradient"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </div>
  );
}

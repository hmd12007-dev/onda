import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useUI } from '@/context/UIContext';
import { cn } from '@/utils/cn';

const TYPE_STYLES = {
  success: {
    icon: <CheckCircle2 className="h-5 w-5 text-brand-mint" />,
    border: 'border-brand-emerald/35',
  },
  error: {
    icon: <AlertCircle className="h-5 w-5 text-rose-400" />,
    border: 'border-rose-500/35',
  },
  info: {
    icon: <Info className="h-5 w-5 text-brand-cyan" />,
    border: 'border-brand-cyan/35',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useUI();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      role="status"
      className="pointer-events-none fixed bottom-20 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
    >
      <AnimatePresence>
        {toasts.map((item) => {
          const style = TYPE_STYLES[item.type] || TYPE_STYLES.info;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={cn(
                'glass-panel-strong pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl',
                style.border
              )}
            >
              <span className="mt-0.5 shrink-0">{style.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-primary">{item.title}</p>
                {item.description && (
                  <p className="mt-0.5 text-xs text-ink-secondary">{item.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-ink-muted hover:bg-white/10 hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/**
 * Lightweight error logger.
 * In production, errors are sent to the console in a structured format and
 * stored in Supabase `error_logs` when the client is available.
 * Extend this to forward to Sentry or LogRocket by replacing the `report` body.
 */

import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const IS_DEV = import.meta.env.DEV;

function getContext() {
  return {
    url: window.location.href,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Log an error. Safe to call anywhere — never throws.
 * @param {Error|string} error
 * @param {{ userId?: string, context?: Record<string,unknown> }} [meta]
 */
export function logError(error, meta = {}) {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  const payload = {
    message,
    stack,
    userId: meta.userId || null,
    context: { ...getContext(), ...(meta.context || {}) },
  };

  if (IS_DEV) {
    console.error('[Onda Error]', payload);
  }

  // Best-effort Supabase logging — fire-and-forget, never awaited
  if (isSupabaseConfigured && supabase) {
    supabase
      .from('error_logs')
      .insert({
        message: payload.message.slice(0, 500),
        stack: payload.stack?.slice(0, 2000) || null,
        user_id: payload.userId,
        context: payload.context,
      })
      .then(({ error: dbErr }) => {
        if (dbErr && IS_DEV) {
          console.warn('[logger] Could not persist error log:', dbErr.message);
        }
      });
  }
}

/**
 * Log a non-fatal warning (console only, no DB write).
 */
export function logWarning(message, details) {
  if (IS_DEV) {
    console.warn('[Onda Warning]', message, details || '');
  }
}

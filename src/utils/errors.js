/**
 * Centralized error normalization for Supabase, Cloudinary, and network failures.
 */

export class AppError extends Error {
  constructor(message, { code = 'UNKNOWN_ERROR', status = 500, cause = null } = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

const SUPABASE_ERROR_MAP = {
  invalid_credentials: 'Incorrect email or password. Please try again.',
  email_not_confirmed: 'Please verify your email address before signing in.',
  user_already_exists: 'An account with this email already exists.',
  weak_password: 'Password must be at least 6 characters long.',
  over_email_send_rate_limit: 'Too many requests. Please wait a moment before trying again.',
  same_password: 'Your new password must be different from the current password.',
  '23505': 'That username is already taken. Please choose another.',
};

/**
 * Converts unknown error shapes into clean user-facing messages.
 */
export function normalizeError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (typeof error === 'string') return error;

  const code = error.code || error.error_code;
  if (code && SUPABASE_ERROR_MAP[code]) {
    return SUPABASE_ERROR_MAP[code];
  }

  const rawMessage = error.message || error.error_description || '';

  if (rawMessage.toLowerCase().includes('invalid login credentials')) {
    return SUPABASE_ERROR_MAP.invalid_credentials;
  }
  if (rawMessage.toLowerCase().includes('email not confirmed')) {
    return SUPABASE_ERROR_MAP.email_not_confirmed;
  }
  if (rawMessage.toLowerCase().includes('user already registered')) {
    return SUPABASE_ERROR_MAP.user_already_exists;
  }
  if (rawMessage.toLowerCase().includes('failed to fetch') || rawMessage.toLowerCase().includes('network')) {
    return 'Network error. Check your internet connection and try again.';
  }

  return rawMessage || fallback;
}

// src/utils/errors.js
export function normalizeError(err) {
  if (!err) return null;

  // Handle Supabase specific auth errors
  const message = err.message || '';
  
  if (message.includes('Invalid login credentials')) {
    return 'Invalid email or password. Please try again.';
  }
  if (message.includes('User already registered')) {
    return 'An account with this email already exists. Please log in.';
  }
  if (message.includes('Password should be at least')) {
    return 'Password must be at least 6 characters long.';
  }

  // Return the default message if no specific match is found
  return message || 'An unexpected error occurred. Please try again.';
}

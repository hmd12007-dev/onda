/**
 * Input validation utilities — used across auth forms, profile updates, and uploads.
 * Returns { valid: true } or { valid: false, message: string }.
 */

export function validateEmail(email) {
  if (!email || !email.trim()) return { valid: false, message: 'Email is required.' };
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!re.test(email.trim())) return { valid: false, message: 'Enter a valid email address.' };
  return { valid: true };
}

export function validatePassword(password) {
  if (!password) return { valid: false, message: 'Password is required.' };
  if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters.' };
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Include at least one uppercase letter.' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Include at least one number.' };
  return { valid: true };
}

export function validateDisplayName(name) {
  if (!name || !name.trim()) return { valid: false, message: 'Display name is required.' };
  if (name.trim().length < 2) return { valid: false, message: 'Display name must be at least 2 characters.' };
  if (name.trim().length > 60) return { valid: false, message: 'Display name must be 60 characters or less.' };
  return { valid: true };
}

export function validateUsername(username) {
  if (!username || !username.trim()) return { valid: true }; // optional field
  const cleaned = username.trim();
  if (cleaned.length < 3) return { valid: false, message: 'Username must be at least 3 characters.' };
  if (cleaned.length > 30) return { valid: false, message: 'Username must be 30 characters or less.' };
  if (!/^[a-zA-Z0-9_]+$/.test(cleaned)) return { valid: false, message: 'Only letters, numbers, and underscores are allowed.' };
  return { valid: true };
}

export function validateBio(bio) {
  if (bio && bio.length > 240) return { valid: false, message: 'Bio must be 240 characters or less.' };
  return { valid: true };
}

export function validatePlaylistTitle(title) {
  if (!title || !title.trim()) return { valid: false, message: 'Playlist title is required.' };
  if (title.trim().length > 80) return { valid: false, message: 'Title must be 80 characters or less.' };
  return { valid: true };
}

/** Sanitize a plain string — strips leading/trailing whitespace and removes control characters. */
export function sanitizeText(str) {
  if (typeof str !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return str.trim().replace(/[\x00-\x1F\x7F]/g, '');
}

/** Validate and sanitize track title */
export function validateTrackTitle(title) {
  if (!title || !title.trim()) return { valid: false, message: 'Track title is required.' };
  const cleaned = sanitizeText(title);
  if (cleaned.length < 1) return { valid: false, message: 'Track title is required.' };
  if (cleaned.length > 200) return { valid: false, message: 'Track title must be 200 characters or less.' };
  return { valid: true, sanitized: cleaned };
}

/** Validate URL format */
export function validateUrl(url) {
  if (!url || !url.trim()) return { valid: false, message: 'URL is required.' };
  try {
    const urlObj = new URL(url);
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return { valid: false, message: 'Only HTTP and HTTPS URLs are allowed.' };
    }
    return { valid: true };
  } catch {
    return { valid: false, message: 'Enter a valid URL.' };
  }
}

/** Validate file size */
export function validateFileSize(file, maxSizeMB = 50) {
  if (!file) return { valid: false, message: 'File is required.' };
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, message: `File size must be ${maxSizeMB}MB or less.` };
  }
  return { valid: true };
}

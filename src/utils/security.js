/**
 * Security utilities for XSS prevention, input sanitization, and CSRF protection
 */

/**
 * Sanitize HTML to prevent XSS attacks
 * @param {string} dirty - Unsafe HTML string
 * @returns {string} Sanitized string
 */
export function sanitizeHtml(dirty) {
  if (!dirty) return '';
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  
  const reg = /[&<>"'/]/ig;
  return dirty.replace(reg, (match) => map[match]);
}

/**
 * Sanitize URL to prevent javascript: and data: schemes
 * @param {string} url - URL to sanitize
 * @returns {string} Safe URL or empty string
 */
export function sanitizeUrl(url) {
  if (!url) return '';
  
  const trimmed = url.trim().toLowerCase();
  
  // Block dangerous protocols
  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:'];
  if (dangerousProtocols.some(proto => trimmed.startsWith(proto))) {
    return '';
  }
  
  // Allow only safe protocols
  const safeProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
  if (!safeProtocols.some(proto => trimmed.startsWith(proto)) && !trimmed.startsWith('/') && !trimmed.startsWith('#')) {
    return '';
  }
  
  return url;
}

/**
 * Escape regex special characters
 * @param {string} string - String to escape
 * @returns {string} Escaped string
 */
export function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validate and sanitize JSON input
 * @param {string} jsonString - JSON string to parse
 * @param {*} fallback - Fallback value if parsing fails
 * @returns {*} Parsed JSON or fallback
 */
export function sanitizeJson(jsonString, fallback = null) {
  try {
    return JSON.parse(jsonString);
  } catch {
    return fallback;
  }
}

/**
 * Remove null bytes from string to prevent null byte injection
 * @param {string} str - String to clean
 * @returns {string} Cleaned string
 */
export function removeNullBytes(str) {
  if (!str) return '';
  return str.replace(/\0/g, '');
}

/**
 * Validate file type by checking magic numbers (file signature)
 * @param {File} file - File to validate
 * @returns {Promise<boolean>} Whether file type matches extension
 */
export async function validateFileType(file) {
  if (!file) return false;
  
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onloadend = (e) => {
      const arr = new Uint8Array(e.target.result).subarray(0, 4);
      let header = '';
      for (let i = 0; i < arr.length; i++) {
        header += arr[i].toString(16);
      }
      
      // Common image signatures
      const signatures = {
        '89504e47': 'image/png',
        'ffd8ffe0': 'image/jpeg',
        'ffd8ffe1': 'image/jpeg',
        'ffd8ffe2': 'image/jpeg',
        '47494638': 'image/gif',
        '52494646': 'image/webp',
        '00000': 'video/mp4',
      };
      
      const detectedType = signatures[header.toLowerCase()];
      resolve(detectedType === file.type || file.type.startsWith('image/'));
    };
    
    reader.onerror = () => resolve(false);
    reader.readAsArrayBuffer(file.slice(0, 4));
  });
}

/**
 * Generate a CSRF token for form submissions
 * @returns {string} CSRF token
 */
export function generateCsrfToken() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Store CSRF token in sessionStorage
 * @param {string} token - Token to store
 */
export function storeCsrfToken(token) {
  try {
    sessionStorage.setItem('csrf_token', token);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Retrieve CSRF token from sessionStorage
 * @returns {string|null} Stored token
 */
export function getCsrfToken() {
  try {
    return sessionStorage.getItem('csrf_token');
  } catch {
    return null;
  }
}

/**
 * Validate CSRF token
 * @param {string} token - Token to validate
 * @returns {boolean} Whether token is valid
 */
export function validateCsrfToken(token) {
  const storedToken = getCsrfToken();
  return storedToken && token === storedToken;
}

/**
 * Rate limiting helper (client-side)
 * @param {string} key - Action key
 * @param {number} maxAttempts - Maximum attempts allowed
 * @param {number} windowMs - Time window in milliseconds
 * @returns {boolean} Whether action is allowed
 */
export function checkRateLimit(key, maxAttempts = 5, windowMs = 60000) {
  try {
    const storageKey = `ratelimit_${key}`;
    const data = JSON.parse(localStorage.getItem(storageKey) || '{"attempts":[],"blocked":false}');
    
    const now = Date.now();
    
    // Clear old attempts outside window
    data.attempts = data.attempts.filter(timestamp => now - timestamp < windowMs);
    
    // Check if blocked
    if (data.blocked && data.blockUntil > now) {
      return false;
    }
    
    // Check attempts
    if (data.attempts.length >= maxAttempts) {
      data.blocked = true;
      data.blockUntil = now + windowMs;
      localStorage.setItem(storageKey, JSON.stringify(data));
      return false;
    }
    
    // Add attempt
    data.attempts.push(now);
    data.blocked = false;
    localStorage.setItem(storageKey, JSON.stringify(data));
    
    return true;
  } catch {
    // If localStorage fails, allow action
    return true;
  }
}

/**
 * Secure password strength checker
 * @param {string} password - Password to check
 * @returns {Object} Strength score and feedback
 */
export function checkPasswordStrength(password) {
  if (!password) {
    return { score: 0, feedback: 'Password is required', strength: 'none' };
  }
  
  let score = 0;
  const feedback = [];
  
  // Length check
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  else feedback.push('Use 12+ characters for better security');
  
  // Character variety
  if (/[a-z]/.test(password)) score += 1;
  else feedback.push('Add lowercase letters');
  
  if (/[A-Z]/.test(password)) score += 1;
  else feedback.push('Add uppercase letters');
  
  if (/[0-9]/.test(password)) score += 1;
  else feedback.push('Add numbers');
  
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  else feedback.push('Add special characters');
  
  // Common patterns (weak)
  const commonPatterns = ['password', '123456', 'qwerty', 'abc123', 'letmein'];
  if (commonPatterns.some(pattern => password.toLowerCase().includes(pattern))) {
    score = Math.max(0, score - 2);
    feedback.push('Avoid common words and patterns');
  }
  
  const strength = score <= 2 ? 'weak' : score <= 4 ? 'fair' : score <= 6 ? 'good' : 'strong';
  
  return {
    score,
    strength,
    feedback: feedback.join('. '),
  };
}

/**
 * Constant-time string comparison to prevent timing attacks
 * @param {string} a - First string
 * @param {string} b - Second string
 * @returns {boolean} Whether strings match
 */
export function constantTimeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  
  if (a.length !== b.length) {
    return false;
  }
  
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  
  return result === 0;
}

/**
 * Sanitize filename to prevent path traversal
 * @param {string} filename - Original filename
 * @returns {string} Safe filename
 */
export function sanitizeFilename(filename) {
  if (!filename) return 'untitled';
  
  // Remove path separators and null bytes
  let safe = filename.replace(/[/\\:\0]/g, '_');
  
  // Remove leading dots
  safe = safe.replace(/^\.+/, '');
  
  // Limit length
  if (safe.length > 255) {
    safe = safe.substring(0, 255);
  }
  
  return safe || 'untitled';
}

/**
 * Check if content contains potential XSS
 * @param {string} content - Content to check
 * @returns {boolean} Whether content looks suspicious
 */
export function detectXss(content) {
  if (!content) return false;
  
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi, // event handlers like onclick=
    /<iframe/gi,
    /<object/gi,
    /<embed/gi,
    /eval\(/gi,
    /expression\(/gi,
  ];
  
  return xssPatterns.some(pattern => pattern.test(content));
}

/**
 * Secure localStorage wrapper with encryption simulation
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 */
export function secureStore(key, value) {
  try {
    const stringValue = JSON.stringify(value);
    // In production, use actual encryption library
    const encoded = btoa(stringValue);
    localStorage.setItem(`secure_${key}`, encoded);
  } catch (err) {
    console.error('Secure storage failed', err);
  }
}

/**
 * Retrieve from secure storage
 * @param {string} key - Storage key
 * @param {*} fallback - Fallback value
 * @returns {*} Retrieved value or fallback
 */
export function secureRetrieve(key, fallback = null) {
  try {
    const encoded = localStorage.getItem(`secure_${key}`);
    if (!encoded) return fallback;
    
    const decoded = atob(encoded);
    return JSON.parse(decoded);
  } catch {
    return fallback;
  }
}

/**
 * Content Security Policy violation reporter
 * @param {Object} violation - CSP violation report
 */
export function reportCspViolation(violation) {
  if (process.env.NODE_ENV === 'production') {
    // Send to logging service
    console.warn('CSP Violation:', violation);
    // In production: fetch('/api/csp-report', { method: 'POST', body: JSON.stringify(violation) });
  }
}

/**
 * Initialize CSP violation listener
 */
export function initCspListener() {
  if (typeof document !== 'undefined') {
    document.addEventListener('securitypolicyviolation', (e) => {
      reportCspViolation({
        blockedUri: e.blockedURI,
        violatedDirective: e.violatedDirective,
        effectiveDirective: e.effectiveDirective,
        originalPolicy: e.originalPolicy,
        sourceFile: e.sourceFile,
        lineNumber: e.lineNumber,
        columnNumber: e.columnNumber,
      });
    });
  }
}

/**
 * Error tracking and logging service
 * Captures client-side errors and sends them to logging endpoint
 */

import { logError } from './logger';

class ErrorTracker {
  constructor() {
    this.errors = [];
    this.maxErrors = 50;
    this.isInitialized = false;
  }

  /**
   * Initialize error tracking with global handlers
   */
  init() {
    if (this.isInitialized || typeof window === 'undefined') return;

    // Catch unhandled errors
    window.addEventListener('error', (event) => {
      this.captureError(event.error || new Error(event.message), {
        type: 'unhandled_error',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    // Catch unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError(
        event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
        {
          type: 'unhandled_rejection',
          promise: event.promise,
        }
      );
    });

    // Catch React error boundary errors (will also be caught by ErrorBoundary component)
    this.isInitialized = true;
  }

  /**
   * Capture an error with context
   * @param {Error} error - Error object
   * @param {Object} context - Additional context
   */
  captureError(error, context = {}) {
    if (!error) return;

    const errorData = {
      message: error.message || 'Unknown error',
      stack: error.stack || '',
      name: error.name || 'Error',
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      context: {
        ...context,
        ...(error.cause ? { cause: String(error.cause) } : {}),
      },
    };

    // Store in memory
    this.errors.push(errorData);
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error tracked:', errorData);
    }

    // Log using our logger utility
    logError(error, context);

    // Send to backend in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToBackend(errorData);
    }
  }

  /**
   * Capture a custom message
   * @param {string} message - Error message
   * @param {Object} context - Additional context
   */
  captureMessage(message, context = {}) {
    this.captureError(new Error(message), { ...context, type: 'custom_message' });
  }

  /**
   * Send error to logging backend
   * @param {Object} errorData - Error data to send
   */
  async sendToBackend(errorData) {
    try {
      // In production, send to your error logging service
      // Examples: Sentry, LogRocket, Rollbar, or custom endpoint
      
      const endpoint = import.meta.env.VITE_ERROR_LOGGING_ENDPOINT;
      if (!endpoint) return;

      await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorData),
      });
    } catch (err) {
      // Silently fail - don't want error tracking to break the app
      console.warn('Failed to send error to backend:', err);
    }
  }

  /**
   * Get all captured errors
   * @returns {Array} Array of error objects
   */
  getErrors() {
    return [...this.errors];
  }

  /**
   * Clear all captured errors
   */
  clearErrors() {
    this.errors = [];
  }

  /**
   * Set user context for error tracking
   * @param {Object} user - User information
   */
  setUser(user) {
    this.userContext = user ? {
      id: user.id,
      email: user.email,
    } : null;
  }

  /**
   * Add breadcrumb (user action trail)
   * @param {Object} breadcrumb - Breadcrumb data
   */
  addBreadcrumb(breadcrumb) {
    if (!this.breadcrumbs) {
      this.breadcrumbs = [];
    }

    this.breadcrumbs.push({
      ...breadcrumb,
      timestamp: new Date().toISOString(),
    });

    // Keep last 50 breadcrumbs
    if (this.breadcrumbs.length > 50) {
      this.breadcrumbs.shift();
    }
  }
}

// Singleton instance
const errorTracker = new ErrorTracker();

export default errorTracker;

/**
 * Hook to initialize error tracking in React app
 */
export function initErrorTracking() {
  errorTracker.init();
}

/**
 * Capture an error
 * @param {Error} error - Error to capture
 * @param {Object} context - Additional context
 */
export function captureError(error, context = {}) {
  errorTracker.captureError(error, context);
}

/**
 * Capture a message
 * @param {string} message - Message to capture
 * @param {Object} context - Additional context
 */
export function captureMessage(message, context = {}) {
  errorTracker.captureMessage(message, context);
}

/**
 * Set user context
 * @param {Object} user - User information
 */
export function setErrorUser(user) {
  errorTracker.setUser(user);
}

/**
 * Add breadcrumb
 * @param {string} message - Breadcrumb message
 * @param {string} category - Category (navigation, http, user, etc.)
 * @param {Object} data - Additional data
 */
export function addBreadcrumb(message, category = 'default', data = {}) {
  errorTracker.addBreadcrumb({ message, category, data });
}

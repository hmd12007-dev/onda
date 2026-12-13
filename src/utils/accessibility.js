/**
 * Accessibility utilities for ARIA, keyboard navigation, and screen readers
 */

/**
 * Trap focus within a modal or dialog
 * @param {HTMLElement} element - Container element
 * @returns {Function} Cleanup function
 */
export function trapFocus(element) {
  if (!element) return () => {};

  const focusableElements = element.querySelectorAll(
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );

  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];

  function handleKeyDown(e) {
    const isTabPressed = e.key === 'Tab';

    if (!isTabPressed) return;

    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable?.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable?.focus();
      }
    }
  }

  element.addEventListener('keydown', handleKeyDown);

  // Focus first element
  firstFocusable?.focus();

  return () => {
    element.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 * @param {string} priority - 'polite' or 'assertive'
 */
export function announceToScreenReader(message, priority = 'polite') {
  if (typeof document === 'undefined') return;

  let announcer = document.getElementById('sr-announcer');

  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'sr-announcer';
    announcer.setAttribute('role', 'status');
    announcer.setAttribute('aria-live', priority);
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    document.body.appendChild(announcer);
  } else {
    announcer.setAttribute('aria-live', priority);
  }

  // Clear and update
  announcer.textContent = '';
  setTimeout(() => {
    announcer.textContent = message;
  }, 100);
}

/**
 * Get accessible label for time duration
 * @param {number} seconds - Duration in seconds
 * @returns {string} Accessible label
 */
export function getAccessibleDuration(seconds) {
  if (!seconds || seconds < 0) return 'unknown duration';

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts = [];
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
  if (minutes > 0) parts.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs} ${secs === 1 ? 'second' : 'seconds'}`);

  return parts.join(', ');
}

/**
 * Generate ARIA label for play count
 * @param {number} count - Number of plays
 * @returns {string} Accessible label
 */
export function getAccessiblePlayCount(count) {
  if (!count || count < 0) return 'no plays';
  if (count === 1) return '1 play';

  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)} million plays`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)} thousand plays`;
  }

  return `${count} plays`;
}

/**
 * Check if user prefers reduced motion
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Check if user prefers dark color scheme
 * @returns {boolean}
 */
export function prefersDarkMode() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Check if user prefers high contrast
 * @returns {boolean}
 */
export function prefersHighContrast() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-contrast: high)').matches;
}

/**
 * Handle escape key to close modals/dialogs
 * @param {Function} onEscape - Callback when escape is pressed
 * @returns {Function} Cleanup function
 */
export function handleEscapeKey(onEscape) {
  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      onEscape();
    }
  }

  document.addEventListener('keydown', handleKeyDown);

  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * Set up keyboard navigation for a list
 * @param {HTMLElement} container - List container
 * @param {string} itemSelector - Selector for list items
 * @returns {Function} Cleanup function
 */
export function setupKeyboardNav(container, itemSelector) {
  if (!container) return () => {};

  function handleKeyDown(e) {
    const items = Array.from(container.querySelectorAll(itemSelector));
    const currentIndex = items.indexOf(document.activeElement);

    let nextIndex = currentIndex;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
        break;
      case 'ArrowUp':
        e.preventDefault();
        nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        break;
      case 'Home':
        e.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        nextIndex = items.length - 1;
        break;
      default:
        return;
    }

    items[nextIndex]?.focus();
  }

  container.addEventListener('keydown', handleKeyDown);

  return () => {
    container.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * Generate unique ID for ARIA relationships
 * @param {string} prefix - ID prefix
 * @returns {string} Unique ID
 */
export function generateAriaId(prefix = 'aria') {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if element is visible to screen readers
 * @param {HTMLElement} element - Element to check
 * @returns {boolean}
 */
export function isVisibleToScreenReader(element) {
  if (!element) return false;

  const style = window.getComputedStyle(element);
  const ariaHidden = element.getAttribute('aria-hidden') === 'true';

  return (
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    style.opacity !== '0' &&
    !ariaHidden
  );
}

/**
 * Focus first error in a form
 * @param {HTMLElement} form - Form element
 */
export function focusFirstError(form) {
  if (!form) return;

  const errorElement = form.querySelector('[aria-invalid="true"], .error-input, [data-error]');
  errorElement?.focus();
}

/**
 * Add skip link to main content
 */
export function ensureSkipLink() {
  if (typeof document === 'undefined') return;

  if (document.getElementById('skip-to-main')) return;

  const skipLink = document.createElement('a');
  skipLink.id = 'skip-to-main';
  skipLink.href = '#main-content';
  skipLink.textContent = 'Skip to main content';
  skipLink.className = 'sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:bg-white focus:text-black focus:px-4 focus:py-2 focus:rounded-lg';

  document.body.insertBefore(skipLink, document.body.firstChild);
}

/**
 * Manage focus when route changes (for screen readers)
 * @param {string} newRoute - New route path
 */
export function handleRouteChange(newRoute) {
  // Announce page change
  const pageName = newRoute.split('/').pop() || 'home';
  announceToScreenReader(`Navigated to ${pageName} page`);

  // Focus main content area
  const main = document.getElementById('main-content');
  if (main) {
    main.focus();
    main.scrollIntoView();
  }
}

/**
 * Create accessible loading announcement
 * @param {boolean} isLoading - Loading state
 * @param {string} message - Custom message
 */
export function announceLoadingState(isLoading, message = 'Loading') {
  if (isLoading) {
    announceToScreenReader(`${message}...`, 'polite');
  } else {
    announceToScreenReader('Content loaded', 'polite');
  }
}

/**
 * Enhance button accessibility
 * @param {HTMLElement} button - Button element
 * @param {Object} options - Accessibility options
 */
export function enhanceButtonAccessibility(button, options = {}) {
  if (!button) return;

  const {
    label,
    describedBy,
    pressed,
    expanded,
    controls,
  } = options;

  if (label) button.setAttribute('aria-label', label);
  if (describedBy) button.setAttribute('aria-describedby', describedBy);
  if (pressed !== undefined) button.setAttribute('aria-pressed', String(pressed));
  if (expanded !== undefined) button.setAttribute('aria-expanded', String(expanded));
  if (controls) button.setAttribute('aria-controls', controls);
}

/**
 * Performance monitoring and optimization utilities
 */

/**
 * Debounce function to limit execution rate
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function to limit execution frequency
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(func, limit = 100) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Request idle callback polyfill
 * @param {Function} callback - Function to call when idle
 * @param {Object} options - Options object
 * @returns {number} Request ID
 */
export function requestIdleCallback(callback, options = {}) {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    return window.requestIdleCallback(callback, options);
  }
  // Polyfill
  const start = Date.now();
  return setTimeout(() => {
    callback({
      didTimeout: false,
      timeRemaining: () => Math.max(0, 50 - (Date.now() - start)),
    });
  }, 1);
}

/**
 * Cancel idle callback polyfill
 * @param {number} id - Request ID to cancel
 */
export function cancelIdleCallback(id) {
  if (typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
    return window.cancelIdleCallback(id);
  }
  clearTimeout(id);
}

/**
 * Measure component render time
 * @param {string} componentName - Name of the component
 * @param {Function} callback - Callback to execute after measurement
 */
export function measurePerformance(componentName, callback) {
  if (typeof window === 'undefined' || !window.performance) return;

  const startMark = `${componentName}-start`;
  const endMark = `${componentName}-end`;
  const measureName = `${componentName}-render`;

  performance.mark(startMark);
  
  if (callback) {
    requestAnimationFrame(() => {
      performance.mark(endMark);
      performance.measure(measureName, startMark, endMark);
      
      const measure = performance.getEntriesByName(measureName)[0];
      if (measure) {
        callback(measure.duration);
        performance.clearMarks(startMark);
        performance.clearMarks(endMark);
        performance.clearMeasures(measureName);
      }
    });
  }
}

/**
 * Report Web Vitals (CLS, FID, LCP, FCP, TTFB)
 * @param {Function} onReport - Callback with vitals data
 */
export function reportWebVitals(onReport) {
  if (typeof window === 'undefined') return;

  // Use web-vitals library if available
  if (typeof window.webVitals !== 'undefined') {
    const { getCLS, getFID, getFCP, getLCP, getTTFB } = window.webVitals;
    getCLS(onReport);
    getFID(onReport);
    getFCP(onReport);
    getLCP(onReport);
    getTTFB(onReport);
    return;
  }

  // Fallback: Use PerformanceObserver
  try {
    // Largest Contentful Paint (LCP)
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      onReport({
        name: 'LCP',
        value: lastEntry.renderTime || lastEntry.loadTime,
        rating: lastEntry.renderTime < 2500 ? 'good' : lastEntry.renderTime < 4000 ? 'needs-improvement' : 'poor',
      });
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

    // First Input Delay (FID)
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        onReport({
          name: 'FID',
          value: entry.processingStart - entry.startTime,
          rating: entry.processingStart - entry.startTime < 100 ? 'good' : entry.processingStart - entry.startTime < 300 ? 'needs-improvement' : 'poor',
        });
      });
    });
    fidObserver.observe({ type: 'first-input', buffered: true });

    // Cumulative Layout Shift (CLS)
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      }
      onReport({
        name: 'CLS',
        value: clsValue,
        rating: clsValue < 0.1 ? 'good' : clsValue < 0.25 ? 'needs-improvement' : 'poor',
      });
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });
  } catch (err) {
    console.warn('Performance monitoring not available', err);
  }
}

/**
 * Lazy load component with dynamic import
 * @param {Function} importFunc - Dynamic import function
 * @param {Object} options - Options object
 * @returns {Promise<Component>}
 */
export async function lazyLoadComponent(importFunc, { delay = 0 } = {}) {
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  return importFunc();
}

/**
 * Prefetch route component
 * @param {string} routePath - Route to prefetch
 */
export function prefetchRoute(routePath) {
  if (typeof window === 'undefined') return;
  
  // Create link element for prefetch
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = routePath;
  document.head.appendChild(link);
}

/**
 * Check if device has slow connection
 * @returns {boolean}
 */
export function isSlowConnection() {
  if (typeof navigator === 'undefined' || !navigator.connection) {
    return false;
  }
  
  const conn = navigator.connection;
  const effectiveType = conn.effectiveType;
  
  // 'slow-2g', '2g', '3g' are considered slow
  return effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
}

/**
 * Check if device prefers reduced data
 * @returns {boolean}
 */
export function prefersReducedData() {
  if (typeof navigator === 'undefined' || !navigator.connection) {
    return false;
  }
  
  return navigator.connection.saveData === true;
}

/**
 * Get memory info if available
 * @returns {Object|null}
 */
export function getMemoryInfo() {
  if (typeof performance === 'undefined' || !performance.memory) {
    return null;
  }
  
  const { usedJSHeapSize, totalJSHeapSize, jsHeapSizeLimit } = performance.memory;
  
  return {
    used: (usedJSHeapSize / 1048576).toFixed(2) + ' MB',
    total: (totalJSHeapSize / 1048576).toFixed(2) + ' MB',
    limit: (jsHeapSizeLimit / 1048576).toFixed(2) + ' MB',
    percentage: ((usedJSHeapSize / jsHeapSizeLimit) * 100).toFixed(1) + '%',
  };
}

/**
 * Batch DOM reads and writes for better performance
 * @param {Function} readCallback - Function with DOM reads
 * @param {Function} writeCallback - Function with DOM writes
 */
export function batchDomOperations(readCallback, writeCallback) {
  requestAnimationFrame(() => {
    const readResults = readCallback();
    requestAnimationFrame(() => {
      writeCallback(readResults);
    });
  });
}

/**
 * Virtual scroll helper for large lists
 * @param {Array} items - Full list of items
 * @param {number} containerHeight - Visible container height
 * @param {number} itemHeight - Height of each item
 * @param {number} scrollTop - Current scroll position
 * @returns {Object} Visible items and offset
 */
export function calculateVirtualScroll(items, containerHeight, itemHeight, scrollTop) {
  const totalHeight = items.length * itemHeight;
  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(
    items.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight)
  );
  
  const visibleItems = items.slice(startIndex, endIndex + 1);
  const offsetY = startIndex * itemHeight;
  
  return {
    visibleItems,
    offsetY,
    totalHeight,
    startIndex,
    endIndex,
  };
}

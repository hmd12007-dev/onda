import { useEffect, useRef, useCallback } from 'react';
import { debounce, throttle, measurePerformance } from '@/utils/performance';

/**
 * Hook to get debounced version of a callback
 * @param {Function} callback - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced callback
 */
export function useDebounce(callback, delay = 300) {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useCallback(
    debounce((...args) => callbackRef.current(...args), delay),
    [delay]
  );
}

/**
 * Hook to get throttled version of a callback
 * @param {Function} callback - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled callback
 */
export function useThrottle(callback, limit = 100) {
  const callbackRef = useRef(callback);
  
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useCallback(
    throttle((...args) => callbackRef.current(...args), limit),
    [limit]
  );
}

/**
 * Hook to measure component render performance
 * @param {string} componentName - Name of the component
 * @param {boolean} enabled - Whether to enable measurement
 */
export function useRenderPerformance(componentName, enabled = process.env.NODE_ENV === 'development') {
  const renderCount = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    
    renderCount.current += 1;
    
    measurePerformance(componentName, (duration) => {
      console.log(
        `[Performance] ${componentName} render #${renderCount.current}: ${duration.toFixed(2)}ms`
      );
    });
  });
}

/**
 * Hook to detect slow network connection
 * @returns {boolean} Whether connection is slow
 */
export function useSlowConnection() {
  const isSlowRef = useRef(false);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.connection) {
      return;
    }

    const updateConnectionStatus = () => {
      const conn = navigator.connection;
      const effectiveType = conn.effectiveType;
      isSlowRef.current = effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
    };

    updateConnectionStatus();
    navigator.connection.addEventListener('change', updateConnectionStatus);

    return () => {
      navigator.connection.removeEventListener('change', updateConnectionStatus);
    };
  }, []);

  return isSlowRef.current;
}

/**
 * Hook to prefetch data when component is likely to be needed
 * @param {Function} prefetchFn - Function to prefetch data
 * @param {boolean} shouldPrefetch - Whether to trigger prefetch
 */
export function usePrefetch(prefetchFn, shouldPrefetch = false) {
  const hasPrefetched = useRef(false);

  useEffect(() => {
    if (shouldPrefetch && !hasPrefetched.current) {
      hasPrefetched.current = true;
      
      // Use requestIdleCallback for low-priority prefetch
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => {
          prefetchFn();
        });
      } else {
        setTimeout(prefetchFn, 1);
      }
    }
  }, [shouldPrefetch, prefetchFn]);
}

/**
 * Hook for intersection observer (lazy loading, infinite scroll)
 * @param {Object} options - IntersectionObserver options
 * @returns {Array} [ref, isIntersecting]
 */
export function useIntersectionObserver(options = {}) {
  const ref = useRef(null);
  const isIntersectingRef = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersectingRef.current = entry.isIntersecting;
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
        ...options,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [options]);

  return [ref, isIntersectingRef.current];
}

/**
 * Hook to track component mount time
 * @param {string} componentName - Component name for logging
 */
export function useMountTime(componentName) {
  useEffect(() => {
    const startTime = performance.now();

    return () => {
      const mountDuration = performance.now() - startTime;
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Mount Time] ${componentName}: ${mountDuration.toFixed(2)}ms`);
      }
    };
  }, [componentName]);
}

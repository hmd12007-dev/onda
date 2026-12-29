import { memo, useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { DEFAULT_PLAYLIST_COVERS } from '@/data/catalogFallback';
import { generateSrcSet, generateSizes, optimizeImageUrl } from '@/utils/imageOptimization';

const FALLBACK_COVER = DEFAULT_PLAYLIST_COVERS[0].url;

/**
 * Reliable OptimizedImage component:
 * - Resets load/error state whenever `src` changes
 * - Handles already-cached images immediately (never stuck at opacity-0)
 * - Falls back cleanly to a verified cover image on error or empty src
 */
export const OptimizedImage = memo(function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  sizes,
  priority = false,
  fallback = null,
  onLoad,
  onError,
  ...props
}) {
  const imgRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const resolvedSrc = !src || hasError ? FALLBACK_COVER : optimizeImageUrl(src, { width, height });

  useEffect(() => {
    setHasError(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  if (hasError && fallback) {
    return fallback;
  }

  const srcSet = hasError ? '' : generateSrcSet(src);
  const sizesAttr = sizes || generateSizes();

  const handleLoad = (e) => {
    setIsLoaded(true);
    onLoad?.(e);
  };

  const handleError = (e) => {
    if (!hasError && src && src !== FALLBACK_COVER) {
      setHasError(true);
    } else {
      setIsLoaded(true);
    }
    onError?.(e);
  };

  return (
    <img
      ref={imgRef}
      src={resolvedSrc}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizesAttr : undefined}
      alt={alt || ''}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={handleLoad}
      onError={handleError}
      className={cn(
        'object-cover transition-opacity duration-300',
        isLoaded ? 'opacity-100' : 'opacity-100',
        className
      )}
      {...props}
    />
  );
});

OptimizedImage.displayName = 'OptimizedImage';

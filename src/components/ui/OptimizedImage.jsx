import { memo, useState } from 'react';
import { cn } from '@/utils/cn';
import { generateSrcSet, generateSizes, optimizeImageUrl, createBlurPlaceholder } from '@/utils/imageOptimization';

/**
 * Optimized Image component with:
 * - Automatic responsive srcset
 * - Lazy loading
 * - Blur placeholder (LQIP)
 * - WebP/AVIF format detection
 * - Error fallback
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
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return fallback || (
      <div className={cn('bg-aurora-gradient opacity-70', className)} {...props} />
    );
  }

  const optimizedSrc = optimizeImageUrl(src, { width, height });
  const srcSet = generateSrcSet(src);
  const sizesAttr = sizes || generateSizes();
  const placeholderSrc = createBlurPlaceholder(src);

  const handleLoad = (e) => {
    setIsLoaded(true);
    onLoad?.(e);
  };

  const handleError = (e) => {
    setHasError(true);
    onError?.(e);
  };

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {/* Blur placeholder */}
      {!isLoaded && placeholderSrc && (
        <img
          src={placeholderSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover blur-xl scale-110"
        />
      )}

      {/* Main image */}
      <img
        src={optimizedSrc}
        srcSet={srcSet || undefined}
        sizes={srcSet ? sizesAttr : undefined}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          'h-full w-full object-cover transition-opacity duration-300',
          isLoaded ? 'opacity-100' : 'opacity-0',
          className
        )}
        {...props}
      />
    </div>
  );
});

OptimizedImage.displayName = 'OptimizedImage';

/**
 * Image optimization utilities for responsive images and lazy loading.
 * Provides srcset generation and optimal image URL transformations.
 */

/**
 * Generate responsive image srcset for different screen sizes
 * @param {string} imageUrl - Base image URL
 * @param {number[]} widths - Array of widths to generate
 * @returns {string} srcset string
 */
export function generateSrcSet(imageUrl, widths = [320, 640, 960, 1280, 1920]) {
  if (!imageUrl) return '';
  
  // If it's a Cloudinary URL, use transformations
  if (imageUrl.includes('res.cloudinary.com') && imageUrl.includes('/upload/')) {
    return widths
      .map((w) => {
        const url = imageUrl.replace(
          '/upload/',
          `/upload/f_auto,q_auto,w_${w}/`
        );
        return `${url} ${w}w`;
      })
      .join(', ');
  }
  
  // If it's Unsplash, return clean URL params without duplicating existing width/quality
  if (imageUrl.includes('images.unsplash.com')) {
    try {
      return widths
        .map((w) => {
          const parsed = new URL(imageUrl);
          parsed.searchParams.set('w', String(w));
          parsed.searchParams.set('q', '80');
          return `${parsed.toString()} ${w}w`;
        })
        .join(', ');
    } catch {
      return '';
    }
  }
  
  // For other URLs, return as-is
  return '';
}

/**
 * Generate sizes attribute for responsive images
 * @param {Object} options - Size options
 * @returns {string} sizes string
 */
export function generateSizes({
  mobile = '100vw',
  tablet = '50vw',
  desktop = '33vw',
} = {}) {
  return `(max-width: 640px) ${mobile}, (max-width: 1024px) ${tablet}, ${desktop}`;
}

/**
 * Optimize image URL with automatic format and quality
 * @param {string} url - Original image URL
 * @param {Object} options - Optimization options
 * @returns {string} Optimized URL
 */
export function optimizeImageUrl(url, { width, height, quality = 'auto' } = {}) {
  if (!url) return '';
  
  // Cloudinary optimization
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    let transform = 'f_auto,q_auto';
    if (width) transform += `,w_${width}`;
    if (height) transform += `,h_${height},c_fill`;
    return url.replace('/upload/', `/upload/${transform}/`);
  }
  
  // Unsplash optimization
  if (url.includes('images.unsplash.com')) {
    const params = new URLSearchParams();
    params.set('auto', 'format');
    params.set('fit', 'crop');
    if (width) params.set('w', width);
    if (height) params.set('h', height);
    if (quality !== 'auto') params.set('q', quality);
    return url.includes('?')
      ? `${url}&${params.toString()}`
      : `${url}?${params.toString()}`;
  }
  
  return url;
}

/**
 * Lazy load images with Intersection Observer
 * @param {HTMLImageElement} img - Image element
 * @param {string} src - Image source
 */
export function lazyLoadImage(img, src) {
  if ('loading' in HTMLImageElement.prototype) {
    img.src = src;
    return;
  }
  
  // Fallback for browsers without native lazy loading
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          img.src = src;
          observer.unobserve(img);
        }
      });
    },
    { rootMargin: '50px' }
  );
  
  observer.observe(img);
}

/**
 * Preload critical images
 * @param {string[]} urls - Array of image URLs to preload
 */
export function preloadImages(urls) {
  urls.forEach((url) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = url;
    document.head.appendChild(link);
  });
}

/**
 * Create a low-quality image placeholder (LQIP) blur effect
 * @param {string} imageUrl - Original image URL
 * @returns {string} Blurred placeholder URL
 */
export function createBlurPlaceholder(imageUrl) {
  if (!imageUrl) return '';
  
  if (imageUrl.includes('res.cloudinary.com') && imageUrl.includes('/upload/')) {
    return imageUrl.replace('/upload/', '/upload/w_20,e_blur:1000,f_auto,q_1/');
  }
  
  if (imageUrl.includes('images.unsplash.com')) {
    return imageUrl.includes('?')
      ? `${imageUrl}&w=20&blur=20&q=1`
      : `${imageUrl}?w=20&blur=20&q=1`;
  }
  
  return imageUrl;
}

/**
 * WebP support detection
 * @returns {Promise<boolean>}
 */
export async function supportsWebP() {
  if (typeof document === 'undefined') return false;
  
  const canvas = document.createElement('canvas');
  if (canvas.getContext && canvas.getContext('2d')) {
    return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  }
  
  return false;
}

/**
 * Calculate optimal image dimensions based on viewport
 * @param {number} containerWidth - Container width in pixels
 * @param {number} devicePixelRatio - Device pixel ratio
 * @returns {number} Optimal width
 */
export function calculateOptimalWidth(
  containerWidth,
  devicePixelRatio = window.devicePixelRatio || 1
) {
  const baseWidth = containerWidth * devicePixelRatio;
  
  // Round up to nearest standard width
  const standardWidths = [320, 640, 960, 1280, 1920, 2560];
  return standardWidths.find((w) => w >= baseWidth) || 2560;
}

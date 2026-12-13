/**
 * usePageMeta — sets document title + meta description + Open Graph tags.
 * Enhanced with structured data and canonical URLs.
 *
 * Usage:
 *   usePageMeta({ 
 *     title: 'Home', 
 *     description: 'Your personalized feed',
 *     structuredData: { '@type': 'WebPage', ... }
 *   });
 */

import { useEffect } from 'react';
import { updateCanonical, generateCanonicalUrl, injectStructuredData, removeStructuredData } from '@/utils/seo';

const APP_NAME = 'Onda';
const DEFAULT_DESCRIPTION =
  'Onda — high-fidelity music streaming. Discover trending tracks, curated playlists, and lossless audio.';
const DEFAULT_IMAGE = '/logo.svg';

function setMeta(name, content, property = false) {
  const attr = property ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  noIndex = false,
  structuredData = null,
  canonicalPath = null,
} = {}) {
  useEffect(() => {
    const pageTitle = title ? `${title} — ${APP_NAME}` : APP_NAME;

    document.title = pageTitle;

    setMeta('description', description);

    // Open Graph
    setMeta('og:title', pageTitle, true);
    setMeta('og:description', description, true);
    setMeta('og:image', image, true);
    setMeta('og:type', 'website', true);
    setMeta('og:site_name', APP_NAME, true);
    setMeta('og:url', window.location.href, true);

    // Twitter Card
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', pageTitle);
    setMeta('twitter:description', description);
    setMeta('twitter:image', image);

    // Robots
    setMeta('robots', noIndex ? 'noindex,nofollow' : 'index,follow');

    // Canonical URL
    if (canonicalPath) {
      updateCanonical(generateCanonicalUrl(canonicalPath));
    } else {
      updateCanonical(window.location.href.split('?')[0]);
    }

    // Structured Data
    if (structuredData) {
      injectStructuredData(structuredData, 'page-structured-data');
    }

    return () => {
      // Reset to default on unmount so navigation doesn't leave stale tags
      document.title = APP_NAME;
      removeStructuredData('page-structured-data');
    };
  }, [title, description, image, noIndex, structuredData, canonicalPath]);
}

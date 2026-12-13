/**
 * SEO utilities for meta tags, structured data, and sitemap generation
 */

/**
 * Update document title
 * @param {string} title - Page title
 * @param {string} siteName - Site name
 */
export function updateTitle(title, siteName = 'Onda') {
  if (typeof document !== 'undefined') {
    document.title = title ? `${title} | ${siteName}` : siteName;
  }
}

/**
 * Update meta tag
 * @param {string} name - Meta tag name or property
 * @param {string} content - Meta tag content
 * @param {string} attr - Attribute type ('name' or 'property')
 */
export function updateMetaTag(name, content, attr = 'name') {
  if (typeof document === 'undefined') return;

  let meta = document.querySelector(`meta[${attr}="${name}"]`);
  
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attr, name);
    document.head.appendChild(meta);
  }
  
  meta.setAttribute('content', content);
}

/**
 * Update multiple meta tags at once
 * @param {Object} tags - Object with tag names as keys and content as values
 */
export function updateMetaTags(tags) {
  Object.entries(tags).forEach(([name, content]) => {
    if (name.startsWith('og:') || name.startsWith('twitter:')) {
      updateMetaTag(name, content, 'property');
    } else {
      updateMetaTag(name, content, 'name');
    }
  });
}

/**
 * Generate JSON-LD structured data for music
 * @param {Object} data - Music data (track, album, or artist)
 * @param {string} type - Type of entity
 * @returns {Object} Structured data object
 */
export function generateMusicStructuredData(data, type = 'MusicRecording') {
  const baseUrl = window.location.origin;
  
  if (type === 'MusicRecording') {
    return {
      '@context': 'https://schema.org',
      '@type': 'MusicRecording',
      name: data.title,
      duration: data.duration_seconds ? `PT${data.duration_seconds}S` : undefined,
      url: `${baseUrl}/app/song/${data.id}`,
      image: data.cover_url,
      byArtist: data.artist_name ? {
        '@type': 'MusicGroup',
        name: data.artist_name,
        url: data.artist_id ? `${baseUrl}/app/artist/${data.artist_id}` : undefined,
      } : undefined,
      inAlbum: data.album_title ? {
        '@type': 'MusicAlbum',
        name: data.album_title,
        url: data.album_id ? `${baseUrl}/app/album/${data.album_id}` : undefined,
      } : undefined,
      genre: data.genre,
    };
  }
  
  if (type === 'MusicAlbum') {
    return {
      '@context': 'https://schema.org',
      '@type': 'MusicAlbum',
      name: data.title,
      url: `${baseUrl}/app/album/${data.id}`,
      image: data.cover_url,
      byArtist: data.artist_name ? {
        '@type': 'MusicGroup',
        name: data.artist_name,
        url: data.artist_id ? `${baseUrl}/app/artist/${data.artist_id}` : undefined,
      } : undefined,
      datePublished: data.release_year ? `${data.release_year}-01-01` : undefined,
      genre: data.genre,
    };
  }
  
  if (type === 'MusicGroup') {
    return {
      '@context': 'https://schema.org',
      '@type': 'MusicGroup',
      name: data.name,
      url: `${baseUrl}/app/artist/${data.id}`,
      image: data.image_url,
      description: data.bio,
      genre: Array.isArray(data.genres) ? data.genres : [data.genre],
    };
  }
  
  return null;
}

/**
 * Inject JSON-LD structured data into page
 * @param {Object} data - Structured data object
 * @param {string} id - Unique ID for the script tag
 */
export function injectStructuredData(data, id = 'structured-data') {
  if (typeof document === 'undefined' || !data) return;
  
  // Remove existing script with same ID
  const existing = document.getElementById(id);
  if (existing) {
    existing.remove();
  }
  
  // Create new script tag
  const script = document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.text = JSON.stringify(data);
  document.head.appendChild(script);
}

/**
 * Remove structured data script
 * @param {string} id - Script tag ID
 */
export function removeStructuredData(id = 'structured-data') {
  if (typeof document === 'undefined') return;
  
  const script = document.getElementById(id);
  if (script) {
    script.remove();
  }
}

/**
 * Generate canonical URL
 * @param {string} path - Page path
 * @returns {string} Full canonical URL
 */
export function generateCanonicalUrl(path) {
  const baseUrl = window.location.origin;
  return `${baseUrl}${path}`;
}

/**
 * Update canonical link tag
 * @param {string} url - Canonical URL
 */
export function updateCanonical(url) {
  if (typeof document === 'undefined') return;
  
  let link = document.querySelector('link[rel="canonical"]');
  
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  
  link.setAttribute('href', url);
}

/**
 * Generate breadcrumb structured data
 * @param {Array} breadcrumbs - Array of {name, url} objects
 * @returns {Object} Breadcrumb structured data
 */
export function generateBreadcrumbData(breadcrumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/**
 * Generate sitemap URLs for static export
 * @param {Array} routes - Array of route objects
 * @returns {string} Sitemap XML string
 */
export function generateSitemap(routes) {
  const baseUrl = window.location.origin;
  
  const urls = routes.map(route => {
    return `
  <url>
    <loc>${baseUrl}${route.path}</loc>
    <lastmod>${route.lastmod || new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${route.changefreq || 'weekly'}</changefreq>
    <priority>${route.priority || '0.5'}</priority>
  </url>`;
  }).join('');
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

/**
 * Generate robots.txt content
 * @param {Object} options - Robots.txt options
 * @returns {string} Robots.txt content
 */
export function generateRobotsTxt(options = {}) {
  const {
    disallow = [],
    allow = [],
    sitemap = `${window.location.origin}/sitemap.xml`,
    crawlDelay = null,
  } = options;
  
  let content = 'User-agent: *\n';
  
  allow.forEach(path => {
    content += `Allow: ${path}\n`;
  });
  
  disallow.forEach(path => {
    content += `Disallow: ${path}\n`;
  });
  
  if (crawlDelay) {
    content += `Crawl-delay: ${crawlDelay}\n`;
  }
  
  content += `\nSitemap: ${sitemap}\n`;
  
  return content;
}

/**
 * Preconnect to external domains for performance
 * @param {Array} domains - Array of domain URLs
 */
export function addPreconnectLinks(domains) {
  if (typeof document === 'undefined') return;
  
  domains.forEach(domain => {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = domain;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
}

/**
 * Add prefetch link for future navigation
 * @param {string} url - URL to prefetch
 */
export function addPrefetchLink(url) {
  if (typeof document === 'undefined') return;
  
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = url;
  document.head.appendChild(link);
}

/**
 * Get Open Graph image URL with proper dimensions
 * @param {string} imageUrl - Original image URL
 * @returns {string} Optimized OG image URL
 */
export function getOgImageUrl(imageUrl) {
  if (!imageUrl) return `${window.location.origin}/og-default.png`;
  
  // For Cloudinary images, optimize for OG (1200x630)
  if (imageUrl.includes('res.cloudinary.com') && imageUrl.includes('/upload/')) {
    return imageUrl.replace('/upload/', '/upload/w_1200,h_630,c_fill,f_auto,q_auto/');
  }
  
  return imageUrl;
}

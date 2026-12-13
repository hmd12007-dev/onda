import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      // Babel fast-refresh; babel config lives here to avoid extra config file
      babel: {
        plugins: [],
      },
    }),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // ── Build ──────────────────────────────────────────────────────────────────
  build: {
    // Target modern browsers — avoids large polyfill payloads
    target: 'es2020',

    // Warn when a chunk exceeds 400 kB (compressed); keeps bundles lean
    chunkSizeWarningLimit: 400,

    // Use esbuild (default, faster) for minification
    minify: 'esbuild',

    // Inline assets smaller than 4 kB as base64 to cut round-trips
    assetsInlineLimit: 4096,

    // Optimize CSS code splitting
    cssCodeSplit: true,

    // Source maps for production debugging (can disable for smaller builds)
    sourcemap: false,

    // Optimize module preloading
    modulePreload: {
      polyfill: true,
    },

    rollupOptions: {
      output: {
        // ── Manual chunk splitting ──────────────────────────────────────────
        // Separates vendor code from app code so a UI change doesn't bust the
        // framework cache, and infrequently-changed heavy libs get their own
        // long-lived chunks.
        manualChunks(id) {
          // React ecosystem — changes only on dep updates
          if (id.includes('node_modules/react') ||
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react-router-dom') ||
              id.includes('node_modules/scheduler')) {
            return 'vendor-react';
          }

          // Framer Motion is large (~100 kB gz) — isolate it
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }

          // Supabase client
          if (id.includes('node_modules/@supabase')) {
            return 'vendor-supabase';
          }

          // Lucide icons tree-shake well but keeping them separate avoids
          // bloating the main chunk when many pages import different icons
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }

          // Everything else in node_modules goes to a generic vendor chunk
          if (id.includes('node_modules')) {
            return 'vendor-misc';
          }
        },

        // Content-hash file names for optimal long-term caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const ext = assetInfo.name?.split('.').pop()?.toLowerCase() ?? '';
          if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'avif'].includes(ext)) {
            return 'assets/img/[name]-[hash].[ext]';
          }
          if (['woff', 'woff2', 'ttf', 'otf', 'eot'].includes(ext)) {
            return 'assets/fonts/[name]-[hash].[ext]';
          }
          if (ext === 'css') {
            return 'assets/css/[name]-[hash].[ext]';
          }
          return 'assets/[name]-[hash].[ext]';
        },
      },
    },
  },

  // ── Dev server ─────────────────────────────────────────────────────────────
  server: {
    port: 5173,
    strictPort: false,
    // Proxy API calls locally if needed; leave empty for now
  },

  // ── Preview (vite preview) ─────────────────────────────────────────────────
  preview: {
    port: 4173,
  },
});

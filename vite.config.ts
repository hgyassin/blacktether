import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

// Link previews need absolute URLs. SITE_URL wins (custom domain); otherwise Vercel's production host.
const siteUrl = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '');
const absoluteMeta = (): Plugin => ({
  name: 'blacktether-absolute-meta',
  transformIndexHtml: (html) =>
    siteUrl ? html.replace(/(property="og:image" content=")\//g, `$1${siteUrl}/`) : html,
});

// Multi-page static build: every route is a real HTML file (best for SEO and Vercel cleanUrls).
export default defineConfig({
  plugins: [react(), tailwindcss(), absoluteMeta()],
  build: {
    chunkSizeWarningLimit: 700, // the lazy three.js scene chunk (~170 KB gzip) is intentionally one unit
    target: 'es2022',
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        privacy: resolve(__dirname, 'privacy/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
        cookies: resolve(__dirname, 'cookies/index.html'),
        book: resolve(__dirname, 'book/index.html'),
        waitlist: resolve(__dirname, 'waitlist/index.html'),
      },
    },
  },
});

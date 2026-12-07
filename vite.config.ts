import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

// Multi-page static build: every route is a real HTML file (best for SEO and Vercel cleanUrls).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 700, // the lazy three.js scene chunk (~170 KB gzip) is intentionally one unit
    target: 'es2022',
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        privacy: resolve(__dirname, 'privacy/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
        book: resolve(__dirname, 'book/index.html'),
      },
    },
  },
});

/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import ink from './tools/vite-plugin-ink.ts';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// Every case's files are emitted under assets/case-<folder>/, so the service worker can leave out cases the library
// hides (samples, demos, earlier cases): a first visit no longer downloads them. They are cached when opened.
const caseOf = (p?: string | null) => (p ? /(?:^|[\\/])cases[\\/]([^\\/]+)[\\/]/.exec(p)?.[1] : undefined);
const hiddenCases = readdirSync('cases').filter((f) => {
  const j = `cases/${f}/case.json`;
  try {
    return existsSync(j) && !!JSON.parse(readFileSync(j, 'utf8')).meta?.hidden;
  } catch {
    return false;
  }
});

export default defineConfig({
  // Set BASE=/repo-name/ when hosting under a sub-path (e.g. GitHub Pages).
  base: process.env.BASE ?? '/',
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (a) => {
          const c = caseOf(a.originalFileNames?.[0]);
          return c ? `assets/case-${c}/[name]-[hash][extname]` : 'assets/[name]-[hash][extname]';
        },
        chunkFileNames: (ch) => {
          const c = caseOf(ch.facadeModuleId);
          return c ? `assets/case-${c}/[name]-[hash].js` : 'assets/[name]-[hash].js';
        },
      },
    },
  },
  plugins: [
    ink(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Nightdesk',
        short_name: 'Nightdesk',
        description: 'Detective cases told through your phone: messages, voice notes, calls and evidence to examine.',
        theme_color: '#1f1119',
        background_color: '#1f1119',
        // Full screen from the Home Screen (docs/pacing-v5.md). Android opens it without any system bars; iOS treats
        // "fullscreen" as "standalone" (no Safari bars; the clock row stays, under the game's own status bar).
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // Everything a case needs (art, voices, music, sfx) is precached so a started case plays offline.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff,woff2,mp3,ogg,m4a,json}'],
        globIgnores: hiddenCases.map((c) => `assets/case-${c}/**`),
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
        // A hidden case opened anyway (?all=1) is cached as it loads.
        runtimeCaching: [{ urlPattern: /\/assets\/case-[^/]+\//, handler: 'CacheFirst', options: { cacheName: 'case-files', expiration: { maxEntries: 3000 } } }],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});

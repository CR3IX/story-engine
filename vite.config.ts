/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import ink from './tools/vite-plugin-ink.ts';

export default defineConfig({
  // Set BASE=/repo-name/ when hosting under a sub-path (e.g. GitHub Pages).
  base: process.env.BASE ?? '/',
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
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // Everything a case needs (art, voices, music, sfx) is precached so a started case plays offline.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff,woff2,mp3,ogg,m4a,json}'], maximumFileSizeToCacheInBytes: 20 * 1024 * 1024 },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});

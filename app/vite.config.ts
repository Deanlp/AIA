/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { coursePlugin } from './content-pipeline/vitePlugin.ts';

export default defineConfig({
  plugins: [
    coursePlugin('content/lessons'),
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: {
        name: 'SMME AI Academy',
        short_name: 'AI Academy',
        description: 'Learn AI in 10-minute sessions, wherever you wait.',
        lang: 'en-ZA',
        start_url: '/',
        display: 'standalone',
        background_color: '#fbf6ee',
        theme_color: '#c2410c',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        // App shell + fonts + week 1 are precached. Other weeks are cached on download.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}', 'lessons/week-1.json'],
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'content-pipeline/**/*.test.ts'],
  },
});

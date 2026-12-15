/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { coursePlugin } from './content-pipeline/vitePlugin.ts';

export default defineConfig({
  plugins: [
    coursePlugin('content'),
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: {
        name: 'BetterGetter',
        short_name: 'BetterGetter',
        description: 'Short lessons for work, money and life, in 10 minutes wherever you wait.',
        lang: 'en-ZA',
        start_url: '/',
        display: 'standalone',
        background_color: '#211a1d',
        theme_color: '#211a1d',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        // App shell, fonts and week 1 of every course are precached. Other weeks are cached on download.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}', 'lessons/*/week-1.json'],
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'content-pipeline/**/*.test.ts', 'worker/**/*.test.ts'],
  },
});

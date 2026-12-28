/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { coursePlugin } from './content-pipeline/vitePlugin.ts';
import { loadCourses, weekFileName, weekFiles } from './content-pipeline/load.ts';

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
        name: 'Life withAI Academy',
        short_name: 'Life withAI',
        description: 'Lesson a day keeps the brain fog away. Short lessons for work, money and life, in a few minutes wherever you wait.',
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
        // Include all week revisions in the worker, but only precache week 1.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}', 'lessons/*/week-*.json'],
        manifestTransforms: [async (entries) => {
          const digests = new Map(weekFiles(loadCourses('content').lessons).map((week) => [
            weekFileName(week.courseId, week.week),
            `sha256-${createHash('sha256').update(JSON.stringify(week)).digest('base64')}`,
          ]));
          const emitted = new Set(entries.map((entry) => entry.url));
          for (const url of digests.keys()) {
            if (!emitted.has(url)) throw new Error(`Missing lesson asset from service-worker manifest: ${url}`);
          }
          return { manifest: entries.map((entry) => {
            const integrity = digests.get(entry.url);
            return integrity ? { ...entry, integrity } : entry;
          }) };
        }],
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    // The app, and /move for progress from the old address (src/move.ts).
    rolldownOptions: { input: ['index.html', 'move.html'] },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'content-pipeline/**/*.test.ts', 'worker/**/*.test.ts'],
  },
});

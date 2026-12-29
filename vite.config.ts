import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const isAndroidTarget =
  process.env.BUILD_TARGET === 'android' || process.env.CAPACITOR_BUILD === 'true';
const BASE = isAndroidTarget ? './' : (process.env.VITE_BASE ?? '/');

export default defineConfig(async ({ command, mode }) => {
  const envDir = process.env.VITE_ENV_DIR || '.';
  let env: Record<string, string> = {};
  try {
    env = loadEnv(mode, envDir, '');
  } catch {
    env = {};
  }
  const isDev = command === 'serve';

  if (!process.env.GEMINI_API_KEY && env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  if (!process.env.GEMINI_MODEL && env.GEMINI_MODEL) {
    process.env.GEMINI_MODEL = env.GEMINI_MODEL;
  }

  const devPlugins = [];
  if (isDev) {
    const { default: basicSsl } = await import('@vitejs/plugin-basic-ssl');
    const { default: geminiHandler } = await import('./api/gemini.js');
    const { default: ttsHandler } = await import('./api/tts.js');
    const { default: agentHandler } = await import('./api/agent.js');
    devPlugins.push(
      basicSsl(),
      {
        name: 'local-gemini-api',
        configureServer(server: any) {
          server.middlewares.use('/api/gemini', geminiHandler);
          server.middlewares.use('/api/tts', ttsHandler);
          server.middlewares.use('/api/agent', agentHandler);
        },
      }
    );
  }

  const androidPrunePlugin = isAndroidTarget
    ? {
        name: 'android-prune-heavy-web-assets',
        closeBundle() {
          const distDir = path.resolve(import.meta.dirname, 'dist');
          if (!fs.existsSync(distDir)) return;
          // Remove ort-wasm* (~14.8 MB) and optional expansion dictionary JSON packs from Android base bundle
          // (optional packs stay hosted on tb-eg.vercel.app/packs/ for on-demand offline download).
          const optionalPackNames = new Set([
            'dict-ru.json',
            'dict-el.json',
            'dict-hi.json',
            'dict-pt.json',
            'dict-zh.json',
            'dict-ja.json',
          ]);
          const walk = (dir: string) => {
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                walk(full);
              } else if (
                entry.name.includes('ort-wasm') ||
                (dir.endsWith(path.sep + 'packs') && optionalPackNames.has(entry.name))
              ) {
                try {
                  fs.unlinkSync(full);
                } catch {
                  // Ignore cleanup race
                }
              }
            }
          };
          walk(distDir);
        },
      }
    : null;

  return {
    envDir,
    base: BASE,
    define: {
      'import.meta.env.VITE_BUILD_TARGET': JSON.stringify(isAndroidTarget ? 'android' : 'web'),
    },
    plugins: [
      react(),
      ...devPlugins,
      ...(androidPrunePlugin ? [androidPrunePlugin] : []),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeManifestIcons: false,
        includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png'],
        manifest: {
          id: BASE,
          name: 'Thinking Bridge · جسر التفكير',
          short_name: 'جسر التفكير',
          description: 'Learn English through the structure of Arabic. 100% free, offline-first cognitive language bridge.',
          lang: 'ar',
          dir: 'rtl',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          theme_color: '#0B1120',
          background_color: '#0B1120',
          categories: ['education'],
          icons: [
            { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          maximumFileSizeToCacheInBytes: 35 * 1024 * 1024,
          manifestTransforms: [
            async (entries) => {
              const coreShellFiles = new Set([
                'index.html',
                'privacy.html',
                'feedback.html',
                'feedback.js',
                'theme-init.js',
                'landing-interactions.js',
                'manifest.webmanifest',
                'favicon.ico',
                'apple-touch-icon-180x180.png',
                'pwa-64x64.png',
                'pwa-192x192.png',
                'maskable-icon-512x512.png',
                'fonts/amiri-quran-arabic-400.woff2',
                'fonts/amiri-quran-latin-400.woff2',
                'fonts/ibm-plex-sans-arabic-arabic-400-5.woff2',
                'fonts/ibm-plex-sans-arabic-arabic-700-11.woff2',
                'data/quran/1.json',
              ]);
              const coreAssetRe = /^assets\/(index|react-vendor|rolldown-runtime|icons-vendor|capacitor-vendor|i18n|themeStore|modules|economy|releaseFlags|orAdaptiveEngine|lessons|languages|api|arabicWordLexicon|offlineTranslator|offlineTts|haptics|entitlement|entitlementService|turkishCurriculum|offlinePackManager|dictionaries|curriculumRegistry|_provider|ParentGateLink|virtual_pwa-register|workbox-window\.prod\.es5|mushafHighlights|mushaf-lines-1|QuranSanctuaryView|FullQuranDownloadCard|PrivacyPolicyView)-.*\.(js|css)$/;
              const manifest = entries.filter((entry) => {
                const normalized = entry.url.replace(/^(?:\.\/|\/)+/, '');
                return coreShellFiles.has(normalized) || coreAssetRe.test(normalized);
              });
              return { manifest, warnings: [] };
            },
          ],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          globIgnores: ['**/pyodide/**', '**/*.wasm', '**/ort-wasm*', '**/assets/dict-*.js', '**/curriculum-core-*.js', '**/app-data-*.js', 'sw-apk-bypass.js'],
          importScripts: ['sw-apk-bypass.js'],
          navigateFallback: `${BASE}index.html`,
          navigateFallbackDenylist: [/^\/apk/, /^\/download(\.html)?$/i, /^\/privacy(\.html)?$/i, /^\/feedback(\.html)?$/i, /^\/api(\/|$)/i, /^\/assets\//, /\.apk(\?.*)?$/i],
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /^\/privacy(\.html)?$/i.test(url.pathname),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'privacy-page-cache',
                expiration: { maxEntries: 4, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /^\/feedback(\.html)?$/i.test(url.pathname),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'feedback-page-cache',
                expiration: { maxEntries: 4, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /\/pyodide\/.*/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'pyodide-runtime',
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
            {
              urlPattern: /\.wasm$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'wasm-runtime',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
            {
              urlPattern: /\/assets\/dict-.*\.js$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'dictionaries',
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /^\/packs\/.*\.json$/i.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'language-packs-cache',
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 90 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /^\/assets\/.*\.(js|css)$/.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'app-chunks-cache',
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: ({ url }) => url.pathname.includes('assets/curriculum-data-') || url.pathname.includes('assets/app-data-'),
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'dictionary-runtime-cache',
                expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /^\/data\/quran\/.*\.json$/.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'quran-surahs-cache',
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /^\/audio\/.*\.(mp3|ogg|wav)$/.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'neural-audio-cache',
                expiration: { maxEntries: 950, maxAgeSeconds: 60 * 60 * 24 * 90 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /^\/fonts\/.*\.woff2$/.test(url.pathname),
              handler: 'CacheFirst',
              options: {
                cacheName: 'local-fonts-cache',
                expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            { urlPattern: ({ url }) => url.hostname === 'generativelanguage.googleapis.com', handler: 'NetworkOnly' },
            {
              urlPattern: ({ url }) =>
                url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com',
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              },
            },
          ],
        },
        devOptions: { enabled: false },
      }),
    ],
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 8000,
      rollupOptions: {
        treeshake: !isDev
          ? {
              manualPureFunctions: ['console.log', 'console.debug', 'console.info'],
            }
          : undefined,
        output: {
          manualChunks(id: string) {
            const normId = id.replace(/\\/g, '/');
            if (
              normId.includes('node_modules/react/') ||
              normId.includes('node_modules/react-dom/') ||
              normId.includes('node_modules/scheduler/') ||
              normId.includes('node_modules/framer-motion')
            ) {
              return 'react-vendor';
            }
            if (normId.includes('node_modules/@google/genai')) {
              return 'gemini-sdk';
            }
            if (normId.includes('node_modules/@capacitor')) {
              return 'capacitor-vendor';
            }
            if (normId.includes('node_modules/lucide-react')) {
              return 'icons-vendor';
            }
            if (normId.includes('src/data/dictionaries/')) {
              if (normId.includes('index.ts') || normId.includes('types.ts')) {
                return undefined;
              }
              if (normId.includes('arabicDictionary')) {
                return 'dict-arabic-core';
              }
              if (
                normId.includes('egyptian') ||
                normId.includes('levantine') ||
                normId.includes('gulf') ||
                normId.includes('moroccan')
              ) {
                return 'dict-arabic-dialects';
              }
              if (normId.includes('germanDictionary')) return 'dict-german';
              if (normId.includes('spanishDictionary')) return 'dict-spanish';
              if (normId.includes('frenchDictionary')) return 'dict-french';
              if (normId.includes('italianDictionary')) return 'dict-italian';
              return 'dict-other';
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
        ...(isAndroidTarget
          ? {
              '@mintplex-labs/piper-tts-web': path.resolve(
                import.meta.dirname,
                'src/utils/androidTtsNoopStub.ts'
              ),
              'onnxruntime-web': path.resolve(
                import.meta.dirname,
                'src/utils/androidTtsNoopStub.ts'
              ),
            }
          : {}),
      },
    },
    server: { port: 3000, strictPort: true },
  };
});

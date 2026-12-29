/// <reference types="vite-plugin-pwa/client" />
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import './i18n';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { attemptChunkReload, isChunkLoadError } from './utils/lazyWithRetry';
import { usePerfMode } from './utils/devicePerf';

window.addEventListener(
  'error',
  (e: Event) => {
    if (e instanceof ErrorEvent) {
      if (isChunkLoadError(e.error || e.message) && attemptChunkReload()) {
        e.preventDefault();
        return;
      }
      console.error('[TB_ERR]', e.message, e.filename, e.lineno);
      return;
    }

    const target = e.target as HTMLElement | null;
    if (target && typeof target.tagName === 'string') {
      const tag = target.tagName.toLowerCase();
      if (tag === 'script' || tag === 'link') {
        const src = target.getAttribute('src') || target.getAttribute('href') || '';
        if (/\/assets\/.*\.(js|css)/i.test(src) && attemptChunkReload()) {
          e.preventDefault();
        }
      }
    }
  },
  true
);

window.addEventListener('unhandledrejection', (e) => {
  if (isChunkLoadError(e.reason) && attemptChunkReload()) {
    e.preventDefault();
    return;
  }
  console.error('[TB_PROMISE]', e.reason);
});

window.addEventListener('vite:preloadError', (event) => {
  if (attemptChunkReload()) {
    event.preventDefault();
  }
});

// Configure native Android/iOS StatusBar & Android WebView perf class immediately on boot
if (Capacitor.isNativePlatform()) {
  if (Capacitor.getPlatform() === 'android') {
    document.documentElement.classList.add('tb-native-android');
  }
  StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: '#06101c' }).catch(() => {});
}

// PWA Service Worker logic for web vs native
if (!Capacitor.isNativePlatform()) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister()));
  if ('caches' in window) caches.keys().then(keys => keys.forEach(k => caches.delete(k)));
}

function PerfMotionRoot() {
  const { resolved } = usePerfMode();
  return (
    <MotionConfig reducedMotion={resolved === 'lite' ? 'always' : 'user'}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </MotionConfig>
  );
}

// Render React application immediately without blocking render on heavy dictionary preloads
createRoot(document.getElementById('root')!).render(<PerfMotionRoot />);
document.documentElement.dataset.appReady = 'true';
const staticLanding = document.getElementById('static-landing-content');
if (staticLanding) {
  staticLanding.remove();
}
const staticIosModal = document.getElementById('ios-modal');
if (staticIosModal) {
  staticIosModal.remove();
}

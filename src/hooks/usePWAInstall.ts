// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_STORAGE_KEY = 'tb.pwa.installPill.dismissed';

// Module-level capture so beforeinstallprompt is never missed before Settings mounts
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalListenersAttached = false;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((fn) => fn());
}

function ensureGlobalPwaListeners() {
  if (globalListenersAttached || typeof window === 'undefined') return;
  globalListenersAttached = true;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notifySubscribers();
  });

  window.addEventListener('appinstalled', () => {
    globalDeferredPrompt = null;
    notifySubscribers();
  });
}

// Attach immediately on module load (browser only)
if (typeof window !== 'undefined') {
  ensureGlobalPwaListeners();
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  if (Capacitor.isNativePlatform()) return true;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function readDismissed(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(DISMISS_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function usePwaInstall() {
  const [isInstallable, setIsInstallable] = useState<boolean>(() => Boolean(globalDeferredPrompt));
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => detectStandalone());
  const [dismissed, setDismissed] = useState<boolean>(() => readDismissed());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureGlobalPwaListeners();

    const isNative = Capacitor.isNativePlatform();
    const ua = window.navigator.userAgent.toLowerCase();
    const isAndroidDevice = /android/i.test(ua);

    setIsStandalone(detectStandalone());
    setIsIos(!isNative && !isAndroidDevice && /iphone|ipad|ipod/i.test(ua));
    setIsInstallable(Boolean(globalDeferredPrompt));

    const sync = () => {
      setIsInstallable(Boolean(globalDeferredPrompt));
      setIsStandalone(detectStandalone());
      setDismissed(readDismissed());
    };
    subscribers.add(sync);

    return () => {
      subscribers.delete(sync);
    };
  }, []);

  const dismissInstallPill = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setDismissed(true);
    notifySubscribers();
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!globalDeferredPrompt) return false;
    try {
      await globalDeferredPrompt.prompt();
      const choice = await globalDeferredPrompt.userChoice;
      globalDeferredPrompt = null;
      notifySubscribers();
      return choice.outcome === 'accepted';
    } catch {
      return false;
    }
  }, []);

  return {
    isInstallable,
    isIos,
    isStandalone,
    dismissed,
    dismissInstallPill,
    triggerInstall,
    showIosHint: isIos && !isStandalone,
  };
}

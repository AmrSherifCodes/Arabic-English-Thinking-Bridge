// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState, useEffect, useCallback, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import type { LessonNode } from '../progression/types';
import {
  CORE_UNLOCKED_MODULE_IDS,
  MODULE_META,
  SELECTED_MODULES_EVENT,
  UNLOCK_SECONDARY_MODULES_EVENT,
  getModuleAccessState,
  isHadithVaultUnlocked,
  isModuleHidden,
  loadSelectedModules,
  moduleFromPath,
  saveSelectedModules,
  type ModuleId,
} from './modules';

export type AppTab = 'path' | 'arcade' | 'practice' | 'profile';

export type AppView =
  | { name: 'picker' }
  | { name: 'launcher' }
  | { name: 'shell' }
  | { name: 'android' }
  | { name: 'teacher' }
  | { name: 'voice' }
  | { name: 'flashcards'; deckId?: string }
  | { name: 'corporate' }
  | { name: 'clarifying' }
  | { name: 'preferences' }
  | { name: 'admin' }
  | { name: 'admin-console' }
  | { name: 'verify'; code?: string }
  | { name: 'maintenance' }
  | { name: 'pronunciation' }
  | { name: 'studio' }
  | { name: 'language-game' }
  | { name: 'story'; chapterId?: string }
  | { name: 'hacker-terminal' }
  | { name: 'exam' }
  | { name: 'dictionary' }
  | { name: 'name-forge' }
  | { name: 'bubble-arcade' }
  | { name: 'bridge-builder' }
  | { name: 'chess-bridge' }
  | { name: 'quran' }
  | { name: 'hadith' }
  | { name: 'nahw' }
  | { name: 'literacy' }
  | { name: 'science' }
  | { name: 'privacy' };

/** "Main" views are the entry screens + module workspaces a sub-view returns to. */
type MainView = Extract<AppView, { name: 'picker' | 'launcher' | 'shell' | 'quran' | 'hadith' | 'nahw' | 'literacy' | 'science' }>;

export function normalizePath(pathname: string): string {
  return pathname.toLowerCase().replace(/\/+$/, '') || '/';
}

export function viewForModule(id: ModuleId): MainView {
  return id === 'languages' ? { name: 'shell' } : { name: id };
}

export function moduleForView(view: AppView): ModuleId | null {
  if (view.name === 'shell') return 'languages';
  if (view.name === 'quran' || view.name === 'hadith' || view.name === 'nahw' || view.name === 'literacy' || view.name === 'science') return view.name;
  return null;
}

function isMainView(view: AppView): view is MainView {
  return view.name === 'picker' || view.name === 'launcher' || moduleForView(view) !== null;
}

function pathForMainView(view: MainView): string {
  const id = moduleForView(view);
  return id ? MODULE_META[id].path : '/';
}

const LAST_SECTION_STORAGE_KEY = 'tb_last_section';

function loadLastSection(): ModuleId | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(LAST_SECTION_STORAGE_KEY);
    if (raw && Object.prototype.hasOwnProperty.call(MODULE_META, raw)) {
      return raw as ModuleId;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function saveLastSection(id: ModuleId): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LAST_SECTION_STORAGE_KEY, id);
    }
  } catch {
    // Ignore storage write errors
  }
}

function clearLastSection(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(LAST_SECTION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/** Direct routing for an explicit module selection (never overridden by stale tb_last_section). */
export function viewForSelection(selected: readonly ModuleId[]): MainView {
  if (selected.length === 0) return { name: 'picker' };
  if (selected.length === 1) return viewForModule(selected[0]);
  return { name: 'launcher' };
}

/** Single entry rule: returning users auto-resume tb_last_section (if visible & unlocked); new users default cleanly to Languages. */
export function resolveEntryView(selected: readonly ModuleId[]): MainView {
  const lastSection = loadLastSection();
  if (lastSection && !isModuleHidden(lastSection) && getModuleAccessState(lastSection).unlocked) {
    return viewForModule(lastSection);
  }
  const accessible = selected.filter((id) => !isModuleHidden(id) && getModuleAccessState(id).unlocked);
  if (accessible.length === 0) return { name: 'shell' };
  if (accessible.length === 1) return viewForModule(accessible[0]);
  return { name: 'launcher' };
}

export function resolveViewFromLocation(selected: readonly ModuleId[] = loadSelectedModules()): AppView {
  try {
    if (typeof window !== 'undefined') {
      const path = normalizePath(window.location.pathname);
      const urlParams = new URLSearchParams(window.location.search);

      const moduleId = moduleFromPath(path);
      if (moduleId) {
        if (moduleId === 'hadith' && isHadithVaultUnlocked()) {
          return { name: 'hadith' };
        }
        if (isModuleHidden(moduleId) || !getModuleAccessState(moduleId).unlocked) {
          return { name: 'shell' };
        }
        return viewForModule(moduleId);
      }
      if (path === '/story' || path.startsWith('/story/')) return { name: 'story' };
      if (path === '/exam') return { name: 'exam' };
      if (path === '/dictionary') return { name: 'dictionary' };
      if (path === '/name-forge') return { name: 'name-forge' };
      if (path === '/bubble-arcade') return { name: 'bubble-arcade' };
      if (path === '/bridge-builder') return { name: 'bridge-builder' };
      if (path === '/chess' || path === '/chess-bridge') return { name: 'chess-bridge' };
      if (path === '/privacy') return { name: 'privacy' };
      if (path === '/android') return { name: 'android' };
      if (path === '/language-game') return { name: 'language-game' };
      if (path === '/teacher') return { name: 'teacher' };
      if (path === '/admin') return { name: 'admin-console' };
      if (path === '/verify' || path.startsWith('/verify/')) {
        const code = window.location.pathname.replace(/^\/verify\/?/i, '').trim();
        return { name: 'verify', code: code || undefined };
      }
      if (urlParams.get('admin') === 'true') return { name: 'studio' };
    }
  } catch {
    // Fallback below
  }
  // "/", legacy "/app", "?app=true", "?landing=true", and native launches all share ONE entry.
  return resolveEntryView(selected);
}

function pushPath(path: string) {
  try {
    if (typeof window === 'undefined') return;
    if (window.history && normalizePath(window.location.pathname) !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo(0, 0);
  } catch {
    // Ignore history errors (jsdom / sandboxed iframes)
  }
}

/**
 * Central navigation, module selection, tab switching, scroll-to-top, hardware back button,
 * and modal orchestration hook for Thinking Bridge.
 */
export function useAppNavigation() {
  const [selectedModules, setSelectedModulesState] = useState<ModuleId[]>(() => loadSelectedModules());
  const [view, setView] = useState<AppView>(() => resolveViewFromLocation(selectedModules));
  const [activeTab, setActiveTab] = useState<AppTab>('path');
  const [activeLessonNode, setActiveLessonNode] = useState<LessonNode | null>(null);

  // Modal & sheet orchestration
  const [shopOpen, setShopOpen] = useState(false);
  const [placementModalOpen, setPlacementModalOpen] = useState(false);
  const [levelSwitcherOpen, setLevelSwitcherOpen] = useState(false);
  const [dialectPopoverOpen, setDialectPopoverOpen] = useState(false);
  const [wordBankOpen, setWordBankOpen] = useState(false);
  const [lightningBlitzOpen, setLightningBlitzOpen] = useState(false);
  const [travelSprintOpen, setTravelSprintOpen] = useState(false);
  const [liveTranslatorOpen, setLiveTranslatorOpen] = useState(false);
  const [travelScenariosOpen, setTravelScenariosOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [langSelectorOpen, setLangSelectorOpen] = useState(false);
  const [showSettingsPointer, setShowSettingsPointer] = useState(false);
  const [rescueOpen, setRescueOpen] = useState(false);
  /** The compact "+ الأقسام" sheet (add / switch modules, Settings, APK). Legacy name kept for callers. */
  const [launchGateOpen, setLaunchGateOpen] = useState(false);

  const selectedRef = useRef(selectedModules);
  selectedRef.current = selectedModules;

  // Keep React state in sync whenever Settings or another view mutates selected modules or secondary gating
  useEffect(() => {
    const syncModulesFromStorage = () => {
      const fresh = loadSelectedModules();
      selectedRef.current = fresh;
      setSelectedModulesState(fresh);
    };
    window.addEventListener(SELECTED_MODULES_EVENT, syncModulesFromStorage);
    window.addEventListener(UNLOCK_SECONDARY_MODULES_EVENT, syncModulesFromStorage);
    window.addEventListener('storage', syncModulesFromStorage);
    return () => {
      window.removeEventListener(SELECTED_MODULES_EVENT, syncModulesFromStorage);
      window.removeEventListener(UNLOCK_SECONDARY_MODULES_EVENT, syncModulesFromStorage);
      window.removeEventListener('storage', syncModulesFromStorage);
    };
  }, []);

  // Last entry/workspace view, so sub-views (Settings, Story, Flashcards…) return to where the learner was,
  // and returning launches auto-resume the last active primary section via tb_last_section.
  const lastMainRef = useRef<MainView>(isMainView(view) ? view : resolveEntryView(selectedModules));
  useEffect(() => {
    if (isMainView(view)) lastMainRef.current = view;
    const activeMod = moduleForView(view);
    if (activeMod) saveLastSection(activeMod);
  }, [view]);

  // Retire legacy "/app", "?landing=true", and tracking "?src=tiktok" params cleanly without a reload.
  useEffect(() => {
    try {
      const path = normalizePath(window.location.pathname);
      const params = new URLSearchParams(window.location.search);
      const hasLegacyOrTracking =
        path === '/app' || params.has('app') || params.has('landing') || params.has('src');
      if (hasLegacyOrTracking) {
        params.delete('app');
        params.delete('landing');
        params.delete('src');
        const qs = params.toString();
        const target = pathForMainView(isMainView(view) ? view : resolveEntryView(selectedRef.current));
        window.history.replaceState({}, '', `${target}${qs ? `?${qs}` : ''}`);
      }
    } catch {
      // Ignore
    }
    // Run once on boot only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync browser popstate + Android App Shortcuts / Deep Links with view state
  useEffect(() => {
    const syncViewFromLocation = () => {
      setLaunchGateOpen(false);
      setView(resolveViewFromLocation(selectedRef.current));
    };

    const routeToPath = (rawPath: string) => {
      const normalized = normalizePath(rawPath);
      setLaunchGateOpen(false);
      if (normalized === '/quran') {
        pushPath('/quran');
        setView({ name: 'quran' });
      } else if (normalized === '/dictionary') {
        pushPath('/dictionary');
        setView({ name: 'dictionary' });
      } else if (normalized === '/languages' || normalized === '/continue') {
        pushPath('/languages');
        setActiveTab('path');
        setView({ name: 'shell' });
      } else if (normalized === '/bridge-builder') {
        pushPath('/bridge-builder');
        setView({ name: 'bridge-builder' });
      } else {
        pushPath(normalized);
        setView(resolveViewFromLocation(selectedRef.current));
      }
    };

    const onShortcutRoute = (event: Event) => {
      const path = (event as CustomEvent<{ path?: string }>).detail?.path;
      if (path) routeToPath(path);
    };

    window.addEventListener('popstate', syncViewFromLocation);
    window.addEventListener('tb:shortcut-route', onShortcutRoute);

    let urlOpenListener: Promise<{ remove: () => Promise<void> }> | null = null;
    if (Capacitor.isNativePlatform()) {
      urlOpenListener = CapApp.addListener('appUrlOpen', ({ url }) => {
        try {
          const parsed = new URL(url);
          if (parsed.protocol === 'thinkingbridge:') {
            const target = parsed.host ? `/${parsed.host}` : parsed.pathname;
            routeToPath(target);
          } else if (parsed.pathname) {
            routeToPath(parsed.pathname);
          }
        } catch {
          // Ignore malformed deep link URLs
        }
      });
    }

    return () => {
      window.removeEventListener('popstate', syncViewFromLocation);
      window.removeEventListener('tb:shortcut-route', onShortcutRoute);
      urlOpenListener?.then((l) => l.remove()).catch(() => {});
    };
  }, []);

  // Reset scroll to top on tab/view switches so users never land mid-page
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
    } catch {
      // Ignore in SSR/jsdom
    }
  }, [activeTab, view.name]);

  const commitSelection = useCallback((ids: readonly ModuleId[]) => {
    const saved = saveSelectedModules(ids);
    selectedRef.current = saved;
    setSelectedModulesState(saved);
    return saved;
  }, []);

  const showMainView = useCallback((next: MainView, options?: { preserveTab?: boolean }) => {
    pushPath(pathForMainView(next));
    setLaunchGateOpen(false);
    if (next.name === 'shell' && !options?.preserveTab) setActiveTab('path');
    setView(next);
  }, []);

  /** Open a module workspace, adding it to the saved selection if new. Guards hidden/locked modules cleanly. */
  const openModule = useCallback(
    (id: ModuleId) => {
      if (isModuleHidden(id) || !getModuleAccessState(id).unlocked) {
        showMainView({ name: 'shell' });
        return;
      }
      const base =
        selectedRef.current.length > 0 ? selectedRef.current : [...CORE_UNLOCKED_MODULE_IDS];
      if (!base.includes(id)) {
        commitSelection([...base, id]);
      } else if (selectedRef.current.length === 0) {
        commitSelection(base);
      }
      saveLastSection(id);
      showMainView(viewForModule(id));
    },
    [commitSelection, showMainView]
  );

  /** Go to the single entry point ("/"): picker, the only module, or the launcher. */
  const goEntry = useCallback(() => showMainView(viewForSelection(selectedRef.current)), [showMainView]);

  /** Picker / FocusPickerModal confirmed: persist and route straight into the chosen module(s). */
  const chooseModules = useCallback(
    (ids: readonly ModuleId[]) => {
      const saved = commitSelection(ids);
      if (saved.length === 1) {
        saveLastSection(saved[0]);
      } else {
        clearLastSection();
      }
      showMainView(viewForSelection(saved));
    },
    [commitSelection, showMainView]
  );

  const removeModule = useCallback(
    (id: ModuleId) => {
      const remaining = commitSelection(selectedRef.current.filter((m) => m !== id));
      if (loadLastSection() === id) {
        if (remaining.length === 1) saveLastSection(remaining[0]);
        else clearLastSection();
      }
      const current = moduleForView(view);
      if (current === id || view.name === 'launcher') showMainView(viewForSelection(remaining));
    },
    [commitSelection, showMainView, view]
  );

  const openPicker = useCallback(() => {
    pushPath('/');
    setLaunchGateOpen(false);
    setView({ name: 'picker' });
  }, []);

  /** Module header back: launcher when 2+ modules, otherwise return cleanly to Home (Languages Path). */
  const backFromModule = useCallback(() => {
    if (selectedRef.current.length > 1) {
      goEntry();
    } else if (view.name !== 'shell') {
      showMainView({ name: 'shell' });
    } else {
      setLaunchGateOpen(true);
    }
  }, [goEntry, showMainView, view.name]);

  /** Return from a sub-view (Settings, Dictionary, Story…) to the last workspace/entry view, preserving active tab. */
  const goHome = useCallback(() => showMainView(lastMainRef.current, { preserveTab: true }), [showMainView]);

  // Android Capacitor hardware back button
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const backListener = CapApp.addListener('backButton', () => {
      try {
        if (typeof window !== 'undefined') {
          const backEvent = new CustomEvent('tb:hardware-back', { cancelable: true });
          window.dispatchEvent(backEvent);
          if (backEvent.defaultPrevented) {
            return;
          }
        }
      } catch {
        // Ignore custom event errors
      }
      if (privacyOpen) {
        setPrivacyOpen(false);
      } else if (feedbackOpen) {
        setFeedbackOpen(false);
      } else if (rescueOpen) {
        setRescueOpen(false);
      } else if (shopOpen) {
        setShopOpen(false);
      } else if (wordBankOpen) {
        setWordBankOpen(false);
      } else if (langSelectorOpen) {
        setLangSelectorOpen(false);
      } else if (levelSwitcherOpen) {
        setLevelSwitcherOpen(false);
      } else if (dialectPopoverOpen) {
        setDialectPopoverOpen(false);
      } else if (placementModalOpen) {
        setPlacementModalOpen(false);
      } else if (lightningBlitzOpen) {
        setLightningBlitzOpen(false);
      } else if (travelSprintOpen) {
        setTravelSprintOpen(false);
      } else if (liveTranslatorOpen) {
        setLiveTranslatorOpen(false);
      } else if (travelScenariosOpen) {
        setTravelScenariosOpen(false);
      } else if (activeLessonNode) {
        setActiveLessonNode(null);
      } else if (launchGateOpen) {
        setLaunchGateOpen(false);
      } else if (view.name === 'shell' && activeTab !== 'path') {
        setActiveTab('path');
      } else if (!isMainView(view)) {
        goHome();
      } else if (view.name !== 'launcher' && view.name !== 'picker' && selectedRef.current.length > 1) {
        goEntry();
      } else {
        CapApp.exitApp();
      }
    });
    return () => {
      backListener.then((l) => l.remove()).catch(() => {});
    };
  }, [
    view,
    activeTab,
    activeLessonNode,
    launchGateOpen,
    privacyOpen,
    feedbackOpen,
    rescueOpen,
    shopOpen,
    wordBankOpen,
    langSelectorOpen,
    levelSwitcherOpen,
    dialectPopoverOpen,
    placementModalOpen,
    lightningBlitzOpen,
    travelSprintOpen,
    liveTranslatorOpen,
    travelScenariosOpen,
    goHome,
    goEntry,
  ]);

  const launchApp = useCallback(() => openModule('languages'), [openModule]);
  const openQuran = useCallback(() => openModule('quran'), [openModule]);
  const openHadith = useCallback(() => openModule('hadith'), [openModule]);
  const openHadithVault = useCallback(() => {
    if (!isHadithVaultUnlocked()) return;
    pushPath('/hadith');
    setLaunchGateOpen(false);
    setShopOpen(false);
    setView({ name: 'hadith' });
  }, []);
  const openNahw = useCallback(() => openModule('nahw'), [openModule]);
  const openLiteracy = useCallback(() => openModule('literacy'), [openModule]);
  const openScience = useCallback(() => openModule('science'), [openModule]);
  const openPrivacyPage = useCallback(() => {
    pushPath('/privacy');
    setLaunchGateOpen(false);
    setView({ name: 'privacy' });
  }, []);

  const openStory = useCallback(() => {
    pushPath('/story');
    setLaunchGateOpen(false);
    setView({ name: 'story' });
  }, []);

  const openExam = useCallback(() => {
    pushPath('/exam');
    setLaunchGateOpen(false);
    setView({ name: 'exam' });
  }, []);

  return {
    view,
    setView,
    activeTab,
    setActiveTab,
    activeLessonNode,
    setActiveLessonNode,
    selectedModules,
    chooseModules,
    openModule,
    removeModule,
    openPicker,
    goEntry,
    backFromModule,
    goHome,
    launchApp,
    openQuran,
    openHadith,
    openHadithVault,
    openNahw,
    openLiteracy,
    openScience,
    openPrivacyPage,
    openStory,
    openExam,
    /** Legacy alias: the old marketing landing is gone; "home" is the single entry. */
    openLanding: goEntry,
    modals: {
      shopOpen,
      setShopOpen,
      placementModalOpen,
      setPlacementModalOpen,
      levelSwitcherOpen,
      setLevelSwitcherOpen,
      dialectPopoverOpen,
      setDialectPopoverOpen,
      wordBankOpen,
      setWordBankOpen,
      lightningBlitzOpen,
      setLightningBlitzOpen,
      travelSprintOpen,
      setTravelSprintOpen,
      liveTranslatorOpen,
      setLiveTranslatorOpen,
      travelScenariosOpen,
      setTravelScenariosOpen,
      privacyOpen,
      setPrivacyOpen,
      feedbackOpen,
      setFeedbackOpen,
      langSelectorOpen,
      setLangSelectorOpen,
      launchGateOpen,
      setLaunchGateOpen,
      rescueOpen,
      setRescueOpen,
      showSettingsPointer,
      setShowSettingsPointer,
    },
  };
}

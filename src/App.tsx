// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState, useRef, useEffect, Suspense } from 'react';
import { Capacitor } from '@capacitor/core';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { Download, ExternalLink, Copy, X } from 'lucide-react';
import {
  buildAndroidChromeIntentUrl,
  detectInAppBrowser,
  dismissInAppBanner,
  isInAppBannerDismissed,
} from './utils/inAppBrowser';

import { initDevicePerf, PERF_MODE_STORAGE_KEY } from './utils/devicePerf';
import { initTheme, THEME_STORAGE_KEY } from './features/gamification/themeStore';
import {
  ECONOMY_STORAGE_KEY,
  awardArcadeWinCoins,
  awardDailyStreakCoins,
  awardLevelCompletion,
} from './features/gamification/economy';
import { UpdateAvailableBanner } from './components/UpdateAvailableBanner';
import { IS_PLAY_STORE_BUILD } from './utils/distribution';
import { ANDROID_APK_RELEASE } from './config/releaseFlags';
import { isChildProfile, saveAgeProfile } from './utils/ageProfile';
import { recordFeatureVisit, type DiscoveryFeatureId } from './utils/userPreferences';
import { resolvePlacementRouting, type OrCefrBand } from './engine/orAdaptiveEngine';
import { useUserProfile } from './hooks/useUserProfile';
import { loadUserProgress, saveUserProgress } from './utils/storage';
import type { UserProgress } from './types';
import { useLanguagePair } from './hooks/useLanguagePair';
import { GlobalErrorBoundary, ErrorReportPrompt } from './components/GlobalErrorBoundary';
import { installAutoBugDetector } from './utils/autoBugDetector';
import { API_QUOTA_LIMIT_EVENT } from './hooks/useApiKeyGate';
import { ErwinChargeModal } from './components/ErwinChargeModal';
import { AlexandrianEasterEggModal } from './components/AlexandrianEasterEggModal';
import { MutahEasterEggModal } from './components/MutahEasterEggModal';
import { AchievementToast } from './features/gamification/AchievementToast';
import { VoiceDownloadPrompt } from './components/VoiceDownloadPrompt';
import {
  StreakCelebrationOverlay,
  STREAK_IGNITED_EVENT,
  recordStreakActivityDay,
  type StreakIgnitedDetail,
} from './components/StreakExperience';
import { useEntitlement } from './hooks/useEntitlement';
import { clearLocalLearningDataPreservingEntitlement } from './services/entitlementService';
import { useAmrClickEasterEgg } from './utils/easterEgg';
import { setUiMode, setUiPreset, syncUiModeClass, syncUiPresetClass, useUiMode } from './utils/uiMode';
import { initMotionTier } from './lib/motionTier';
import { syncLearnerModeClass } from './utils/learnerMode';
import { RescueSheetModal } from './components/RescueSheetModal';
import { TabTutorialModal } from './components/TabTutorialModal';
import { setAudioGuideAutoEnabled } from './utils/smartGuidance';
import {
  getTravelReadinessPercent,
  loadCompletedTravelDays,
  markTravelDayCompleted,
} from './utils/travelSprintProgress';
import { recordDailySelfBattleXp } from './utils/dailySelfBattle';
import { getSavedLeaderboardDisplayName, syncLeaderboardXp } from './features/gamification/flexTitles';
import { useWordBank } from './utils/wordBank';
import {
  getGuideModeBadge,
  syncGuideDocumentDirection,
  useGuidePreferences,
} from './utils/guideMode';
import { CefrLevelId, CefrStage, PhaseId, ProgressionState } from './progression/types';
import { migrateLegacyStorageToProgression } from './progression/migration';
import { updateStreakAndShields } from './progression/engine';
import { preloadB2C1FlagshipModules } from './progression/cefrHierarchy';

import type { CommsMission } from './features/commsTimeline/types';

// Focused workspace entry & switcher — tiny, zero module code pulled upfront.
import {
  LazyRouteOverlays,
  InlineFallback,
  ShellContentSkeleton,
  LazyPreferencesView,
  LazyDictionaryView,
  prefetchCoreRoutes,
  shouldSkipBackgroundPrefetch,
} from './app/LazyRouteOverlays';
import { TopScoreboardBar } from './app/TopScoreboardBar';
import { DesktopSidebar, BottomTabDock } from './app/ShellChrome';
import { useAppNavigation, moduleForView, type AppTab } from './app/useAppNavigation';
import { saveSelectedModules } from './app/modules';
import { ModuleLauncher, ModulePicker } from './app/ModuleEntry';
import { FocusPickerModal } from './app/FocusPickerModal';
import { resetConfetti } from './utils/devicePerf';
import {
  moduleIdToWorkspace,
  useWorkspaceStore,
  workspaceToModuleId,
  type WorkspaceId,
} from './app/workspaceStore';
import { V14OnboardingFlow } from './components/Onboarding/V14OnboardingFlow';
import { AcademicSyllabusModal } from './components/academic/AcademicSyllabusModal';

// Languages workspace: lazy so Quran/Hadith/Nahw/Literacy-only learners never download it.
// Sibling tabs + core routes are prefetched on idle → zero loading flash on tab/route switches.
const loadPathView = () => import('./components/progression/PathView');
const loadPracticeHubView = () => import('./components/progression/PracticeHubView');
const loadProfileView = () => import('./components/progression/ProfileView');
const PathView = lazyWithRetry(() => loadPathView().then((m) => ({ default: m.PathView })));
const PracticeHubView = lazyWithRetry(() => loadPracticeHubView().then((m) => ({ default: m.PracticeHubView })));
const ProfileView = lazyWithRetry(() => loadProfileView().then((m) => ({ default: m.ProfileView })));
const CommsMissionRunner = lazyWithRetry(() => import('./features/commsTimeline/CommsMissionRunner').then((m) => ({ default: m.CommsMissionRunner })));
const LevelSwitcherSheet = lazyWithRetry(() => import('./components/LevelSwitcherSheet').then((m) => ({ default: m.LevelSwitcherSheet })));
const DialectModePopover = lazyWithRetry(() => import('./components/DialectModePopover').then((m) => ({ default: m.DialectModePopover })));
const ThemeShopModal = lazyWithRetry(() => import('./features/gamification/ThemeShopModal').then((m) => ({ default: m.ThemeShopModal })));

// Lazy-loaded top-level standalone pages
const AndroidLandingPage = lazyWithRetry(() => import('./components/AndroidLandingPage').then((m) => ({ default: m.AndroidLandingPage })));
const AdminConsoleView = lazyWithRetry(() => import('./pages/AdminConsoleView').then((m) => ({ default: m.AdminConsoleView })));
const CertificateVerifyView = lazyWithRetry(() => import('./pages/CertificateVerifyView').then((m) => ({ default: m.CertificateVerifyView })));

function getProfileStartingStage(): CefrStage | null {
  try {
    const raw = localStorage.getItem('tb.activeProfileConfig');
    if (!raw) return null;
    const profile: unknown = JSON.parse(raw);
    if (typeof profile !== 'object' || profile === null || !('cefrLevel' in profile)) return null;
    return profile.cefrLevel === 'A0' || profile.cefrLevel === 'A1' || profile.cefrLevel === 'A2'
      ? profile.cefrLevel
      : null;
  } catch {
    return null;
  }
}

function hasSavedProgression(): boolean {
  try {
    return localStorage.getItem('tb.progressionState') !== null || localStorage.getItem('tb.onboardingComplete') === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const {
    view,
    setView,
    activeTab,
    setActiveTab,
    activeLessonNode,
    setActiveLessonNode,
    selectedModules,
    chooseModules,
    openModule,
    openPicker,
    backFromModule,
    goHome,
    openQuran,
    openHadith,
    openHadithVault,
    openNahw,
    openLiteracy,
    openStory,
    openLanding,
    modals,
  } = useAppNavigation();

  const { activeWorkspace, pickWorkspace } = useWorkspaceStore();

  const {
    clickCount,
    registerClick,
    showPoemModal,
    closePoemModal,
    showErwinModal,
    closeErwinModal,
    showAlexandrianModal,
    closeAlexandrianModal,
  } = useAmrClickEasterEgg();

  const [completedTravelDays, setCompletedTravelDays] = useState<number[]>(() => loadCompletedTravelDays());
  const travelReadinessPct = getTravelReadinessPercent(completedTravelDays);
  const { count: wordBankCount } = useWordBank();

  const [progression, setProgression] = useState<ProgressionState>(() => {
    const hasExistingProgression = hasSavedProgression();
    const migrated = migrateLegacyStorageToProgression();
    const startingStage = getProfileStartingStage();
    const initial =
      startingStage && !hasExistingProgression
        ? { ...migrated, currentStage: startingStage, currentUnitId: `${startingStage.toLowerCase()}-unit-1` }
        : migrated;
    const hasRealActivity =
      hasExistingProgression &&
      ((initial.xp || 0) > 0 || (initial.completedLessonIds?.length || 0) > 0);
    return hasRealActivity ? updateStreakAndShields(initial) : initial;
  });

  const { entitlement } = useEntitlement();
  const [uiMode] = useUiMode();
  const isSimpleMode = uiMode === 'simple';
  const { guideMode, learnerTrack, isArabicGuide: isArabic, setGuideMode, setLearnerTrack } = useGuidePreferences();
  const guideBadge = getGuideModeBadge(guideMode);
  const { profile, saveProfile } = useUserProfile();
  const { sourceLang, targetLang, setPair } = useLanguagePair();
  const [progress, setProgress] = useState<UserProgress>(() => loadUserProgress());
  const [activeCommsMission, setActiveCommsMission] = useState<CommsMission | null>(null);
  const [toastMsg, setToastMsg] = useState<React.ReactNode | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [showApkBanner, setShowApkBanner] = useState(false);
  const [inAppBannerOpen, setInAppBannerOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined' || Capacitor.isNativePlatform()) return false;
    return detectInAppBrowser().isInApp && !isInAppBannerDismissed();
  });
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const done = window.localStorage.getItem('tb.onboardingComplete') === 'true';
      const hasProg = Boolean(window.localStorage.getItem('tb.progressionState') || window.localStorage.getItem('tb.cognitivePath.v1'));
      const hasModules = Boolean(window.localStorage.getItem('tb.selectedModules.v1'));
      return !done && !hasProg && !hasModules;
    } catch {
      return false;
    }
  });
  const [syllabusModalOpen, setSyllabusModalOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [pathResetSignal, setPathResetSignal] = useState(0);

  useEffect(() => {
    resetConfetti();
  }, [view.name]);

  const handleSelectTab = (tab: AppTab) => {
    resetConfetti();
    setActiveTab(tab);
    if (tab === 'path') {
      setPathResetSignal((n) => n + 1);
    }
  };

  const handleSelectWorkspace = (workspace: WorkspaceId) => {
    pickWorkspace(workspace);
    modals.setLaunchGateOpen(false);
    openModule(workspaceToModuleId(workspace));
  };

  const stageFlashcardDecks =
    profile?.dialect === 'egyptian'
      ? ['master-dictionary', 'master-dictionary', 'master-dictionary']
      : targetLang === 'en'
        ? ['phase-1', 'phase-2', 'phase-3']
        : [];

  const updateAndSaveProgress = (updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveUserProgress(next);
      return next;
    });
  };

  const updateProgression = (updater: (prev: ProgressionState) => ProgressionState) => {
    setProgression((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem('tb.progressionState', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const T = (ar: string, en: string) =>
    isArabic ? <span dir="rtl" lang="ar" className="ar block">{ar}</span> : <span dir="ltr" lang="en" className="block">{en}</span>;

  const showToast = (msg: React.ReactNode) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3000);
  };

  // Boot-time initialization (Auto-Lite perf, theme, streak coins only for returning learners with real progress, auto bug detector)
  useEffect(() => {
    const uninstallErrorHandlers = installAutoBugDetector();
    initDevicePerf();
    initMotionTier();
    initTheme();
    if (
      hasSavedProgression() &&
      ((progression.completedLessonIds?.length || 0) > 0 || (progression.streak || 0) > 0)
    ) {
      awardDailyStreakCoins(true);
    }
    syncUiModeClass();
    syncUiPresetClass();
    syncLearnerModeClass();
    return () => uninstallErrorHandlers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dynamically preload B2/C1 flagship dataset only when learner enters B2 or C1
  useEffect(() => {
    if (
      progression.currentLevelId === 'B2' ||
      progression.currentLevelId === 'C1' ||
      progression.currentStage === 'B2' ||
      progression.currentStage === 'C1'
    ) {
      void preloadB2C1FlagshipModules();
    }
  }, [progression.currentLevelId, progression.currentStage]);

  useEffect(() => {
    if (typeof document !== 'undefined') document.title = 'جسر التفكير · Thinking Bridge';
  }, [targetLang]);

  useEffect(() => {
    syncGuideDocumentDirection(guideMode);
  }, [view.name, guideMode]);

  // Keep persisted workspace id synced with the active module route so header track pills never drift stale
  useEffect(() => {
    const activeMod = moduleForView(view);
    if (activeMod) {
      const targetWs = moduleIdToWorkspace(activeMod);
      if (targetWs !== activeWorkspace) {
        pickWorkspace(targetWs);
      }
    }
  }, [view, activeWorkspace, pickWorkspace]);

  // Defer sibling tab & core route prefetching by >= 3.5s via requestIdleCallback
  // (skipped completely in lite perf mode or saveData) so boot and first taps stay unblocked.
  useEffect(() => {
    if (view.name !== 'shell') return undefined;
    if (shouldSkipBackgroundPrefetch()) return undefined;
    let idleId: number | null = null;
    const win = window as Window & {
      requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const timerId = window.setTimeout(() => {
      if (shouldSkipBackgroundPrefetch()) return;
      const runPrefetch = () => {
        if (shouldSkipBackgroundPrefetch()) return;
        void loadPracticeHubView();
        void loadProfileView();
        prefetchCoreRoutes();
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(runPrefetch, { timeout: 2500 });
      } else {
        runPrefetch();
      }
    }, 3500);
    return () => {
      window.clearTimeout(timerId);
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }, [view.name]);

  useEffect(() => {
    const handleQuotaLimit = () => showToast(T('وصلت إلى حد الذكاء الاصطناعي اليومي. يتجدد غداً.', 'Daily AI limit reached. Resets tomorrow.'));
    window.addEventListener(API_QUOTA_LIMIT_EVENT, handleQuotaLimit);
    return () => window.removeEventListener(API_QUOTA_LIMIT_EVENT, handleQuotaLimit);
  }, [isArabic]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => { });
    StatusBar.setStyle({ style: Style.Dark }).catch(() => { });
    StatusBar.setBackgroundColor({ color: '#0B1120' }).catch(() => { });
    if (Capacitor.getPlatform() === 'ios') {
      Keyboard.setResizeMode({ mode: KeyboardResize.Body }).catch(() => { });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const isAndroid = /android/i.test(navigator.userAgent || navigator.vendor || (window as any).opera);
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
      if (!IS_PLAY_STORE_BUILD && !isChildProfile() && isAndroid && !isStandalone && !Capacitor.isNativePlatform() && localStorage.getItem('hide_download_banner') !== 'true') {
        const t = window.setTimeout(() => setShowApkBanner(true), 3000);
        return () => window.clearTimeout(t);
      }
    } catch { }
  }, []);

  const handleAdaptivePlacementComplete = async (
    levelId: CefrLevelId,
    phaseId: PhaseId,
    score: number,
    meta?: {
      theta: number;
      standardError?: number;
      band: string;
      cefrStage?: CefrStage;
      masteredCount: number;
      startingNodeIndex: number;
      masteredViaPlacementIds: string[];
      activeNodeId: string | null;
      firstLessonId?: string | null;
    }
  ) => {
    let placedBand = meta?.band || '';
    if (!placedBand) {
      try { placedBand = localStorage.getItem('tb.placementBand') || ''; } catch { }
    }

    const validBands: readonly OrCefrBand[] = ['Pre-A0', 'A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
    const normalizedBand: OrCefrBand = validBands.includes(placedBand as OrCefrBand)
      ? (placedBand as OrCefrBand)
      : levelId;
    const routing = resolvePlacementRouting(normalizedBand);

    if (routing.levelId === 'B2' || routing.levelId === 'C1') {
      await preloadB2C1FlagshipModules();
    }

    let autoCompletedIds: string[] = meta?.masteredViaPlacementIds || [];
    let firstLessonToLaunch: typeof activeLessonNode = null;

    try {
      const { getCefrLevelHierarchy } = await import('./progression/courseData');
      const hierarchy = getCefrLevelHierarchy(targetLang);
      const allLessons = hierarchy.flatMap((l) =>
        l.phases.flatMap((p) => p.modules.flatMap((m) => m.units.flatMap((u) => u.lessons)))
      );
      const levelsOrder: CefrLevelId[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
      const targetLevelIndex = levelsOrder.indexOf(routing.levelId);
      const priorLevelLessonIds = allLessons
        .filter((l) => levelsOrder.indexOf((l.levelId || 'A1') as CefrLevelId) < targetLevelIndex)
        .map((l) => l.id);

      autoCompletedIds = Array.from(new Set([...priorLevelLessonIds, ...autoCompletedIds]));

      const targetLevelNode = hierarchy.find((l) => l.level === routing.levelId) || hierarchy[0];
      const targetLevelLessons = targetLevelNode
        ? targetLevelNode.phases.flatMap((p) => p.modules.flatMap((m) => m.units.flatMap((u) => u.lessons)))
        : [];

      const preferredId = meta?.firstLessonId || meta?.activeNodeId;
      firstLessonToLaunch =
        (preferredId ? targetLevelLessons.find((l) => l.id === preferredId) : null) ||
        targetLevelLessons[0] ||
        null;
    } catch {
      // Fall back to path view if courseData cannot be loaded
    }

    updateProgression((prev) => ({
      ...prev,
      currentLevelId: routing.levelId,
      currentPhaseId: phaseId || routing.phaseId,
      currentStage: meta?.cefrStage || routing.cefrStage,
      currentUnitId: routing.unitId,
      placementResult: { levelId: routing.levelId, phaseId: phaseId || routing.phaseId, score, dateISO: new Date().toISOString() },
      completedLessonIds: Array.from(new Set([...prev.completedLessonIds, ...autoCompletedIds])),
    }));
    modals.setShowSettingsPointer(false);
    setActiveTab('path');
    if (firstLessonToLaunch) {
      setActiveLessonNode(firstLessonToLaunch);
    }
    showToast(T(`🎯 تم فتح مستواك (${routing.activeLevelLabel}) وبدء أول درس!`, `🎯 Unlocked ${routing.activeLevelLabel} and launched your first lesson!`));
  };

  const handleLaunchDiscoveryFeature = (featureId: DiscoveryFeatureId) => {
    recordFeatureVisit(featureId);
    modals.setLaunchGateOpen(false);
    modals.setRescueOpen(false);
    setActiveLessonNode(null);
    switch (featureId) {
      case 'quran':
        openQuran();
        break;
      case 'hadith':
        openHadith();
        break;
      case 'nahw':
        openNahw();
        break;
      case 'literacy':
        openLiteracy();
        break;
      case 'live-translator':
        openModule('languages');
        modals.setLiveTranslatorOpen(true);
        break;
      case 'lightning-blitz':
        openModule('languages');
        modals.setLightningBlitzOpen(true);
        break;
      case 'word-bank':
        openModule('languages');
        modals.setWordBankOpen(true);
        break;
      case 'travel-sprint':
        openModule('languages');
        modals.setTravelSprintOpen(true);
        break;
      case 'story-mode':
        openStory();
        break;
    }
  };

  const [streakCelebration, setStreakCelebration] = useState<StreakIgnitedDetail | null>(null);

  useEffect(() => {
    const onStreakIgnited = (event: Event) => {
      const detail = (event as CustomEvent<StreakIgnitedDetail>).detail;
      if (!detail) return;
      recordStreakActivityDay();
      let nextStreakCount = Math.max(1, detail.streak || progression.streak || 1);
      updateProgression((prev) => {
        const updated = updateStreakAndShields(prev);
        nextStreakCount = Math.max(1, updated.streak || 1);
        return updated.streak === 0 ? { ...updated, streak: 1 } : updated;
      });
      setStreakCelebration({
        streak: Math.max(nextStreakCount, detail.streak || 1),
        incremented: detail.incremented ?? true,
        source: detail.source ?? 'quran',
      });
    };
    window.addEventListener(STREAK_IGNITED_EVENT, onStreakIgnited);
    return () => window.removeEventListener(STREAK_IGNITED_EVENT, onStreakIgnited);
  }, [progression.streak, updateProgression]);

  const handleLessonSessionComplete = async (earnedXp: number, accuracyPercent: number) => {
    let nextStage: CefrStage | undefined;
    let coinsEarned = 0;
    let starsEarned = 1;
    if (activeLessonNode) {
      const { getNextStageAfterLessonCompletion } = await import('./progression/courseData');
      nextStage = getNextStageAfterLessonCompletion(progression, activeLessonNode.id);
      const economyResult = awardLevelCompletion(activeLessonNode.id, accuracyPercent, { isPro: true });
      coinsEarned = economyResult.coinsEarned;
      starsEarned = economyResult.starsEarned;
    }
    if (earnedXp > 0) {
      recordDailySelfBattleXp(earnedXp);
      if (!progression.leagueOptOut && !progression.isUnder13) {
        void syncLeaderboardXp({
          displayName: getSavedLeaderboardDisplayName(progression.anonymousAlias),
          xpDelta: earnedXp,
          streak: progression.streak || 0,
          hidden: false,
        });
      }
    }
    if (activeLessonNode?.id.startsWith('travel-sprint-day-')) {
      const dayNum = Number(activeLessonNode.id.replace('travel-sprint-day-', ''));
      if (Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 21) {
        setCompletedTravelDays(markTravelDayCompleted(dayNum));
      }
    }
    const newlyIgnitedToday = recordStreakActivityDay();
    let celebratedStreak = 0;
    updateProgression((prev) => {
      const stateWithStreak = updateStreakAndShields(prev);
      const ensuredStreak = Math.max(1, stateWithStreak.streak || 1);
      if (newlyIgnitedToday || ensuredStreak > (prev.streak || 0)) {
        celebratedStreak = ensuredStreak;
      }
      return {
        ...stateWithStreak,
        streak: ensuredStreak,
        xp: stateWithStreak.xp + earnedXp,
        currentStage: nextStage || stateWithStreak.currentStage,
        currentUnitId: nextStage ? `${nextStage.toLowerCase()}-unit-1` : stateWithStreak.currentUnitId,
        completedLessonIds: activeLessonNode
          ? Array.from(new Set([...stateWithStreak.completedLessonIds, activeLessonNode.id]))
          : stateWithStreak.completedLessonIds,
        lessonCrowns: activeLessonNode
          ? { ...stateWithStreak.lessonCrowns, [activeLessonNode.id]: Math.min(5, (stateWithStreak.lessonCrowns[activeLessonNode.id] || 0) + 1) }
          : stateWithStreak.lessonCrowns,
      };
    });
    if (celebratedStreak > 0) {
      setStreakCelebration({ streak: celebratedStreak, incremented: true, source: 'lesson' });
    }
    const starText = '⭐'.repeat(starsEarned);
    showToast(
      nextStage
        ? T(`🔓 فتحت المرحلة ${nextStage}! +${earnedXp} نقطة · +${coinsEarned} 🪙 ${starText}`, `🔓 ${nextStage} unlocked! +${earnedXp} XP · +${coinsEarned} 🪙 ${starText}`)
        : T(`🎉 +${earnedXp} نقطة · +${coinsEarned} 🪙 (${starText})`, `🎉 +${earnedXp} XP · +${coinsEarned} 🪙 (${starText})`)
    );
  };

  if (view.name === 'android' || view.name === 'admin-console' || view.name === 'verify') {
    return (
      <GlobalErrorBoundary isArabic={isArabic}>
        <Suspense fallback={<InlineFallback />}>
          {view.name === 'android' && <AndroidLandingPage />}
          {view.name === 'admin-console' && <AdminConsoleView onBack={openLanding} isArabic={isArabic} />}
          {view.name === 'verify' && <CertificateVerifyView initialCode={view.code} onBack={openLanding} isArabic={isArabic} />}
          <ErrorReportPrompt isArabic={isArabic} />
        </Suspense>
      </GlobalErrorBoundary>
    );
  }

  const hasRealProgress =
    (progression.xp || 0) > 0 || (progression.completedLessonIds?.length || 0) > 0;

  return (
    <GlobalErrorBoundary isArabic={isArabic}>
      {inAppBannerOpen && (
        <div
          data-testid="inapp-browser-banner"
          dir="rtl"
          lang="ar"
          role="region"
          aria-label="تنبيه متصفح التطبيق"
          className="sticky top-0 z-[260] w-full border-b px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold shadow-sm"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--accent)',
            color: 'var(--ink)',
            paddingTop: 'max(0.5rem, env(safe-area-inset-top, 0px))',
          }}
        >
          <span className="flex-1 min-w-[200px] leading-snug">
            أنت فاتح من متصفح التطبيق — افتح في Chrome لتثبيت التطبيق وصوت أوضح
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={buildAndroidChromeIntentUrl()}
              data-testid="inapp-open-chrome-btn"
              className="min-h-[48px] px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1 whitespace-nowrap"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <ExternalLink size={13} className="shrink-0" />
              <span>افتح في Chrome</span>
            </a>
            <button
              type="button"
              data-testid="inapp-copy-link-btn"
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(window.location.href);
                } catch {
                  // Fallback ignored
                }
                showToast(T('تم نسخ الرابط', 'Link copied'));
              }}
              className="min-h-[48px] px-3 py-1.5 rounded-xl border text-[11px] font-black inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <Copy size={13} className="shrink-0" />
              <span>نسخ الرابط</span>
            </button>
            <button
              type="button"
              data-testid="inapp-dismiss-btn"
              aria-label="إغلاق"
              onClick={() => {
                dismissInAppBanner();
                setInAppBannerOpen(false);
              }}
              className="min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center cursor-pointer opacity-75 hover:opacity-100"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {view.name === 'picker' && (
        <ModulePicker
          isArabic={isArabic}
          initialSelection={selectedModules}
          onConfirm={(ids) => {
            try {
              localStorage.setItem('tb.onboardingComplete', 'true');
            } catch { }
            chooseModules(ids);
          }}
          onQuickStartLanguages={() => chooseModules(['languages'])}
          onQuickLink={(link) => {
            try {
              localStorage.setItem('tb.onboardingComplete', 'true');
            } catch { }
            if (link === 'story') openStory();
            else if (link === 'bubble-arcade') setView({ name: 'bubble-arcade' });
            else if (link === 'chess') setView({ name: 'chess-bridge' });
            else if (link === 'exam') setView({ name: 'exam' });
            else if (link === 'dictionary') setView({ name: 'dictionary' });
          }}
          onOpenSettings={() => setView({ name: 'preferences' })}
          initialUserName={profile?.name}
          onSaveUserName={(name) => {
            const trimmed = name.trim();
            saveProfile({
              ...(profile ?? {
                goal: 'general',
                language: isArabic ? 'arabic' : 'english',
                dialect: 'egyptian',
                level: 'beginner',
                learningStyle: 'visual',
                focusArea: 'daily-speech',
              }),
              name: trimmed || undefined,
            });
          }}
          onToggleLanguage={() => {
            const nextIsAr = !isArabic;
            setGuideMode(nextIsAr ? 'egyptian_ar' : 'english_guided');
            setPair(nextIsAr ? 'ar' : 'en', nextIsAr ? 'en' : 'ar');
          }}
        />
      )}

      {view.name === 'launcher' && (
        <ModuleLauncher
          isArabic={isArabic}
          modules={selectedModules}
          streak={progression.streak || 0}
          hasRealProgress={hasRealProgress}
          onResumeLast={() => openModule(selectedModules[0] || 'languages')}
          onOpenModule={openModule}
          onOpenModules={() => modals.setLaunchGateOpen(true)}
          onOpenHelp={() => setOnboardingOpen(true)}
          onOpenSettings={() => setView({ name: 'preferences' })}
          onToggleLanguage={() => {
            const nextIsAr = !isArabic;
            setGuideMode(nextIsAr ? 'egyptian_ar' : 'english_guided');
            setPair(nextIsAr ? 'ar' : 'en', nextIsAr ? 'en' : 'ar');
          }}
        />
      )}

      {(view.name === 'shell' || view.name === 'preferences' || view.name === 'dictionary') && (
        <div
          className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <TopScoreboardBar
            isArabic={isArabic}
            targetLang={targetLang}
            progression={progression}
            guideBadge={guideBadge}
            activeWorkspace={activeWorkspace}
            activeModule={moduleForView(view)}
            onBack={backFromModule}
            onOpenLevelSwitcher={() => modals.setLevelSwitcherOpen(true)}
            onOpenLanguageSelector={() => modals.setLangSelectorOpen(true)}
            onOpenScoreboard={() => {
              if (view.name !== 'shell') setView({ name: 'shell' });
              setActiveTab('profile');
            }}
            onOpenModePopover={() => modals.setDialectPopoverOpen(true)}
            onOpenHomeDoor={() => modals.setLaunchGateOpen(true)}
            onOpenWorkspaceSwitcher={() => modals.setLaunchGateOpen(true)}
            onOpenRescue={() => modals.setRescueOpen(true)}
            onOpenShop={() => modals.setShopOpen(true)}
            onOpenSettings={() => setView({ name: 'preferences' })}
          />

          <main className="flex-1 min-h-0 w-full max-w-[720px] lg:max-w-[1120px] mx-auto px-4 sm:px-5 pt-4 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] lg:pb-12 overflow-x-clip">
            <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
              <DesktopSidebar
                isArabic={isArabic}
                targetLang={targetLang}
                progression={progression}
                wordBankCount={wordBankCount}
                activeTab={activeTab}
                onSelectTab={(tab) => {
                  if (view.name !== 'shell') setView({ name: 'shell' });
                  handleSelectTab(tab);
                }}
                onOpenWordBank={() => modals.setWordBankOpen(true)}
                onOpenShop={() => modals.setShopOpen(true)}
              />

              <div className="lg:col-span-8 min-w-0">
                <Suspense fallback={<ShellContentSkeleton />}>
                {view.name === 'preferences' ? (
                  <div key="preferences" className="tb-tab-panel">
                    <LazyPreferencesView
                      onBack={goHome}
                      profile={profile}
                      onSaveProfile={saveProfile}
                      progress={progress}
                      progression={progression}
                      onToast={(msg) => showToast(T(msg, msg))}
                      sourceLang={sourceLang as any}
                      targetLang={targetLang}
                      isArabic={isArabic}
                      embeddedInShell={true}
                      onOpenLanguageSelector={() => modals.setLangSelectorOpen(true)}
                      onOpenLaunchGate={() => modals.setLaunchGateOpen(true)}
                      onOpenManual={() => setManualOpen(true)}
                      onOpenHome={!Capacitor.isNativePlatform() ? openLanding : undefined}
                    />
                  </div>
                ) : view.name === 'dictionary' ? (
                  <div key="dictionary" className="tb-tab-panel">
                    <LazyDictionaryView
                      onBack={goHome}
                      isArabic={isArabic}
                      targetLang={targetLang}
                      embeddedInShell={true}
                    />
                  </div>
                ) : (
                <div key={activeTab} className="tb-tab-panel">
                {activeTab === 'path' && (
                  <PathView
                    state={progression}
                    targetLang={targetLang}
                    learnerTrack={learnerTrack}
                    guideMode={guideMode}
                    resetSignal={pathResetSignal}
                    onSelectLesson={setActiveLessonNode}
                    onSelectUnitCheckpoint={() => modals.setPlacementModalOpen(true)}
                    onUpdateState={updateProgression}
                    onOpenVoice={() => setView({ name: 'voice' })}
                    onOpenFlashcards={(deckId) => setView({ name: 'flashcards', deckId })}
                    onOpenCorporate={() => setView({ name: 'corporate' })}
                    onOpenClarifying={() => setView({ name: 'clarifying' })}
                    onOpenMaintenance={() => setView({ name: 'maintenance' })}
                    onOpenPronunciation={() => setView({ name: 'pronunciation' })}
                    onOpenStory={openStory}
                    onOpenHackerTerminal={() => setView({ name: 'hacker-terminal' })}
                    onOpenTeacherMode={() => setView({ name: 'teacher' })}
                    onOpenExam={() => setView({ name: 'exam' })}
                    onOpenChess={() => setView({ name: 'chess-bridge' })}
                    onOpenBubbleArcade={() => setView({ name: 'bubble-arcade' })}
                    isArabic={isArabic}
                    progress={progress}
                    flashcardDeckIds={stageFlashcardDecks}
                    onOpenLanguageSelector={() => modals.setLangSelectorOpen(true)}
                    onOpenWordBank={() => modals.setWordBankOpen(true)}
                    onOpenModeSettings={() => modals.setDialectPopoverOpen(true)}
                    onOpenPreferences={() => setView({ name: 'preferences' })}
                    onOpenTravelSprint={() => modals.setTravelSprintOpen(true)}
                    onOpenLiveTranslator={() => modals.setLiveTranslatorOpen(true)}
                    onOpenLightningBlitz={() => modals.setLightningBlitzOpen(true)}
                    onOpenLeaderboard={() => setActiveTab('profile')}
                    onOpenDictionary={() => setView({ name: 'dictionary' })}
                    travelReadinessPct={travelReadinessPct}
                    wordBankCount={wordBankCount}
                    isPro={true}
                    onToast={(msg) => showToast(T(msg, msg))}
                    onOpenShop={() => modals.setShopOpen(true)}
                    onSelectCommsMission={setActiveCommsMission}
                  />
                )}

                {(activeTab === 'arcade' || activeTab === 'practice') && (
                  <PracticeHubView
                    state={progression}
                    onOpenVoice={() => setView({ name: 'voice' })}
                    onOpenFlashcards={() => setView({ name: 'flashcards' })}
                    onOpenCorporate={() => setView({ name: 'corporate' })}
                    onOpenClarifying={() => setView({ name: 'clarifying' })}
                    onOpenMaintenance={() => setView({ name: 'maintenance' })}
                    onOpenPronunciation={() => setView({ name: 'pronunciation' })}
                    onOpenStory={openStory}
                    onOpenHackerTerminal={() => setView({ name: 'hacker-terminal' })}
                    onOpenTeacherMode={() => setView({ name: 'teacher' })}
                    onOpenExam={() => setView({ name: 'exam' })}
                    onOpenDictionary={() => setView({ name: 'dictionary' })}
                    onOpenLightningBlitz={() => modals.setLightningBlitzOpen(true)}
                    onOpenTravelSprint={() => modals.setTravelSprintOpen(true)}
                    onOpenLiveTranslator={() => modals.setLiveTranslatorOpen(true)}
                    onOpenTravelScenarios={() => modals.setTravelScenariosOpen(true)}
                    onOpenBridgeBuilder={() => setView({ name: 'bridge-builder' })}
                    travelReadinessPct={travelReadinessPct}
                    onXpEarned={(earned) => {
                      if (earned > 0) {
                        recordDailySelfBattleXp(earned);
                        if (!progression.leagueOptOut && !progression.isUnder13) {
                          void syncLeaderboardXp({
                            displayName: getSavedLeaderboardDisplayName(progression.anonymousAlias),
                            xpDelta: earned,
                            streak: progression.streak || 0,
                            hidden: false,
                          });
                        }
                      }
                      updateProgression((prev) => ({ ...prev, xp: (prev.xp || 0) + earned, weeklyXp: (prev.weeklyXp || 0) + earned }));
                      if (earned > 0) {
                        const coinRes = awardArcadeWinCoins(true);
                        showToast(T(`🪙 +${coinRes.coinsEarned} عملة جسر · +${earned} نقطة`, `🪙 +${coinRes.coinsEarned} Bridge Coins · +${earned} XP`));
                      }
                    }}
                    onNavigateToCoursePath={() => setActiveTab('path')}
                    targetLang={targetLang}
                    isArabic={isArabic}
                  />
                )}

                {activeTab === 'profile' && (
                  <ProfileView
                    state={progression}
                    profile={profile}
                    entitlement={entitlement}
                    onOpenShop={() => modals.setShopOpen(true)}
                    onOpenTeacherMode={() => {
                      try { window.history?.pushState({}, '', '/teacher'); } catch { }
                      setView({ name: 'teacher' });
                    }}
                    onUpdateState={updateProgression}
                    onExportData={() => showToast(T('تم تصدير البيانات بنجاح', 'Data exported successfully'))}
                    onOpenPreferences={() => setView({ name: 'preferences' })}
                    onDeleteData={() => {
                      const preservedEconomy = localStorage.getItem(ECONOMY_STORAGE_KEY);
                      const preservedTheme = localStorage.getItem(THEME_STORAGE_KEY);
                      const preservedPerf = localStorage.getItem(PERF_MODE_STORAGE_KEY);
                      clearLocalLearningDataPreservingEntitlement();
                      try {
                        if (preservedEconomy !== null) localStorage.setItem(ECONOMY_STORAGE_KEY, preservedEconomy);
                        if (preservedTheme !== null) localStorage.setItem(THEME_STORAGE_KEY, preservedTheme);
                        if (preservedPerf !== null) localStorage.setItem(PERF_MODE_STORAGE_KEY, preservedPerf);
                      } catch { }
                      window.location.reload();
                    }}
                    onOpenPrivacyPolicy={() => modals.setPrivacyOpen(true)}
                    onOpenLightningBlitz={() => modals.setLightningBlitzOpen(true)}
                    onOpenStory={openStory}
                    onOpenExam={() => setView({ name: 'exam' })}
                    onOpenLanguageGame={() => setView({ name: 'language-game' })}
                    onOpenWordBank={() => modals.setWordBankOpen(true)}
                    onOpenDictionary={() => setView({ name: 'dictionary' })}
                    onOpenLiveTranslator={() => modals.setLiveTranslatorOpen(true)}
                    onOpenTravelSprint={() => modals.setTravelSprintOpen(true)}
                    onOpenVoice={() => setView({ name: 'voice' })}
                    onOpenFlashcards={() => setView({ name: 'flashcards' })}
                    onOpenPlacementTest={() => modals.setPlacementModalOpen(true)}
                    onSelectCommsMission={setActiveCommsMission}
                    onNavigateToPath={() => handleSelectTab('path')}
                    onToast={(msg: string) => showToast(T(msg, msg))}
                    targetLang={targetLang}
                    isArabic={isArabic}
                  />
                )}
                </div>
                )}
                </Suspense>
              </div>
            </div>
          </main>

          <BottomTabDock
            isArabic={isArabic}
            activeTab={activeTab}
            onSelectTab={(tab) => {
              if (view.name !== 'shell') setView({ name: 'shell' });
              handleSelectTab(tab);
            }}
          />
        </div>
      )}

      <LazyRouteOverlays
        view={view}
        setView={setView}
        goHome={goHome}
        openLanding={openLanding}
        isArabic={isArabic}
        sourceLang={sourceLang}
        targetLang={targetLang}
        guideMode={guideMode}
        setGuideMode={setGuideMode}
        setPair={setPair}
        profile={profile}
        saveProfile={saveProfile}
        progress={progress}
        updateAndSaveProgress={updateAndSaveProgress}
        progression={progression}
        updateProgression={updateProgression}
        activeLessonNode={activeLessonNode}
        setActiveLessonNode={setActiveLessonNode}
        onCompleteLessonSession={handleLessonSessionComplete}
        onCompletePlacement={handleAdaptivePlacementComplete}
        onBlitzXpEarned={(earned) => {
          if (earned > 0) recordDailySelfBattleXp(earned);
          updateProgression((prev) => ({ ...prev, xp: (prev.xp || 0) + earned, weeklyXp: (prev.weeklyXp || 0) + earned }));
          if (earned > 0) {
            const coinRes = awardArcadeWinCoins(true);
            showToast(T(`⚡ +${earned} نقطة · 🪙 +${coinRes.coinsEarned} عملة جسر`, `⚡ +${earned} XP · 🪙 +${coinRes.coinsEarned} Bridge Coins`));
          }
        }}
        onScenarioXpEarned={(earned) => {
          if (earned > 0) {
            recordDailySelfBattleXp(earned);
            if (!progression.leagueOptOut && !progression.isUnder13) {
              void syncLeaderboardXp({
                displayName: getSavedLeaderboardDisplayName(progression.anonymousAlias),
                xpDelta: earned,
                streak: progression.streak || 0,
                hidden: false,
              });
            }
          }
          updateProgression((prev) => ({ ...prev, xp: (prev.xp || 0) + earned, weeklyXp: (prev.weeklyXp || 0) + earned }));
        }}
        onToast={(ar, en) => showToast(T(ar, en))}
        onRawToast={(msg) => showToast(T(msg, msg))}
        onOpenRescue={() => modals.setRescueOpen(true)}
        onOpenNahw={openNahw}
        onModuleBack={backFromModule}
        onOpenLanguages={() => openModule('languages')}
        modals={modals}
      />

      {modals.levelSwitcherOpen && (
        <Suspense fallback={null}>
          <LevelSwitcherSheet
            isOpen={modals.levelSwitcherOpen}
            onClose={() => modals.setLevelSwitcherOpen(false)}
            currentLevel={progression.currentLevelId || progression.currentStage || 'A1'}
            currentStage={progression.currentStage}
            isArabic={isArabic}
            onSelectLevel={(levelId, stage, phaseId) => {
              if (levelId === 'B2' || levelId === 'C1' || stage === 'B2' || stage === 'C1') {
                void preloadB2C1FlagshipModules();
              }
              updateProgression((prev) => ({
                ...prev,
                currentLevelId: levelId,
                currentStage: stage,
                currentPhaseId: phaseId || `${levelId}.1`,
                currentUnitId: `${stage.toLowerCase()}-unit-1`,
              }));
              showToast(T(`✅ تم التحويل إلى المستوى ${stage}`, `✅ Switched to Level ${stage}`));
            }}
            onOpenPlacementTest={() => modals.setPlacementModalOpen(true)}
            onOpenLanguageSelector={() => modals.setLangSelectorOpen(true)}
          />
        </Suspense>
      )}

      {modals.dialectPopoverOpen && (
        <Suspense fallback={null}>
          <DialectModePopover
            isOpen={modals.dialectPopoverOpen}
            onClose={() => modals.setDialectPopoverOpen(false)}
            guideMode={guideMode}
            onChangeGuideMode={setGuideMode}
            isArabic={isArabic}
            onOpenLaunchGate={() => modals.setLaunchGateOpen(true)}
            onOpenPlacementTest={() => modals.setPlacementModalOpen(true)}
          />
        </Suspense>
      )}

      <FocusPickerModal
        isOpen={modals.launchGateOpen}
        isArabic={isArabic}
        activeWorkspace={moduleIdToWorkspace(moduleForView(view)) || activeWorkspace}
        activeModule={moduleForView(view)}
        dismissible={true}
        onSelectWorkspace={handleSelectWorkspace}
        onSelectModule={(moduleId) => {
          modals.setLaunchGateOpen(false);
          pickWorkspace(moduleIdToWorkspace(moduleId));
          openModule(moduleId);
        }}
        onLockedModuleTap={(_moduleId, done, req) => {
          showToast(
            T(
              `🔒 يُفتح بعد إكمال ${req} مستويات في اللغات (${done}/${req}) — أو من الإعدادات المتقدمة`,
              `🔒 Unlocks after ${req} Languages levels (${done}/${req}) — or toggle in Advanced Settings`
            )
          );
        }}
        onClose={() => {
          modals.setLaunchGateOpen(false);
        }}
        onOpenSettings={() => {
          modals.setLaunchGateOpen(false);
          setView({ name: 'preferences' });
        }}
        onQuickTool={(tool) => {
          modals.setLaunchGateOpen(false);
          if (tool === 'dictionary') {
            setView({ name: 'dictionary' });
          } else if (tool === 'exam') {
            setView({ name: 'exam' });
          }
        }}
      />

      <RescueSheetModal
        isOpen={modals.rescueOpen}
        isArabic={isArabic}
        onClose={() => modals.setRescueOpen(false)}
        onGoHomeDoor={() => {
          setActiveLessonNode(null);
          modals.setRescueOpen(false);
          modals.setLaunchGateOpen(true);
        }}
        onReplayOnboarding={() => {
          setActiveLessonNode(null);
          modals.setRescueOpen(false);
          openPicker();
        }}
        onOpenV14Walkthrough={() => setOnboardingOpen(true)}
        onOpenAcademicSyllabus={() => setSyllabusModalOpen(true)}
        onLaunchDiscoveryFeature={handleLaunchDiscoveryFeature}
      />

      <V14OnboardingFlow
        isOpen={onboardingOpen}
        isArabic={isArabic}
        guideMode={guideMode}
        sourceLang={sourceLang}
        targetLang={targetLang}
        onChangeGuideMode={setGuideMode}
        onComplete={(res) => {
          try {
            localStorage.setItem('tb.onboardingComplete', 'true');
          } catch { }
          if (res.selectedModules?.length) {
            saveSelectedModules(res.selectedModules);
          }
          saveAgeProfile(res.ageBand);
          setPair(res.sourceLang, res.targetLang);
          setGuideMode(res.guideMode);
          if (res.guideLearnerTrack) {
            setLearnerTrack(res.guideLearnerTrack);
          }
          setUiPreset(res.uiPreset);
          setUiMode(res.uiPreset === 'pro_compact' ? 'pro' : 'standard');
          setAudioGuideAutoEnabled(Boolean(res.autoAudio));
          saveProfile({
            name: res.userName,
            goal: res.learnerTrack === 'uni_career' ? 'work' : 'general',
            language: res.guideMode === 'english_guided' ? 'english' : 'arabic',
            dialect: res.guideMode === 'standard_ar' ? 'msa' : 'egyptian',
            level: res.uiPreset === 'beginner_big' ? 'beginner' : res.uiPreset === 'pro_compact' ? 'advanced' : 'intermediate',
            sourceLanguage: res.sourceLang,
            targetLanguage: res.targetLang,
            uiPreset: res.uiPreset,
            learnerTrack: res.learnerTrack,
          });
          updateProgression((prev) => ({
            ...prev,
            xp: (prev.xp || 0) + (res.bonusXp || 0),
            weeklyXp: (prev.weeklyXp || 0) + (res.bonusXp || 0),
            currentLevelId: res.startingLevel,
            currentStage: res.startingStage,
            currentUnitId: `${res.startingStage.toLowerCase()}-unit-1`,
            isUnder13: res.ageBand === 'child',
            leagueOptOut: res.ageBand === 'child' ? true : prev.leagueOptOut,
          }));
          setOnboardingOpen(false);
          if (res.bonusXp && res.bonusXp > 0) {
            showToast(T(`🎉 أهلاً بيك! كسبت +15 XP وأنت دلوقتي على المستوى 1`, `🎉 Welcome! Earned +15 XP — Level 1 ready`));
          }
          if (res.startingDoor === 'literacy') {
            openLiteracy();
          } else if (res.startingDoor === 'quran') {
            openQuran();
          } else if (res.startingDoor === 'hadith') {
            openHadith();
          } else if (res.startingDoor === 'nahw') {
            openNahw();
          } else if (res.startingDoor === 'science') {
            openModule('science');
          } else {
            openModule('languages');
          }
        }}
        onSkip={() => {
          try {
            localStorage.setItem('tb.onboardingComplete', 'true');
          } catch { }
          setOnboardingOpen(false);
        }}
      />

      <AcademicSyllabusModal
        isOpen={syllabusModalOpen}
        isArabic={isArabic}
        onClose={() => setSyllabusModalOpen(false)}
      />

      <TabTutorialModal
        isOpen={manualOpen}
        onClose={() => setManualOpen(false)}
        language={isArabic ? 'arabic' : 'english'}
        initialTab="lesson"
      />

      <MutahEasterEggModal isOpen={showPoemModal} onClose={closePoemModal} clickCount={clickCount} onIncrementClick={registerClick} />
      <ErwinChargeModal isOpen={showErwinModal} onClose={closeErwinModal} clickCount={clickCount} />
      <AlexandrianEasterEggModal isOpen={showAlexandrianModal} onClose={closeAlexandrianModal} />
      {modals.shopOpen && (
        <Suspense fallback={null}>
          <ThemeShopModal
            isOpen={modals.shopOpen}
            onClose={() => modals.setShopOpen(false)}
            isPro={true}
            isArabic={isArabic}
            onToast={(msg) => showToast(T(msg, msg))}
            onOpenHadithVault={openHadithVault}
          />
        </Suspense>
      )}
      {activeCommsMission && (
        <Suspense fallback={null}>
          <CommsMissionRunner
            key={activeCommsMission.id}
            mission={activeCommsMission}
            isArabic={isArabic}
            onClose={() => setActiveCommsMission(null)}
            onMissionCompleted={({ mission, coinsEarned, xpEarned }) => {
              if (xpEarned > 0) {
                recordDailySelfBattleXp(xpEarned);
                if (!progression.leagueOptOut && !progression.isUnder13) {
                  void syncLeaderboardXp({
                    displayName: getSavedLeaderboardDisplayName(progression.anonymousAlias),
                    xpDelta: xpEarned,
                    streak: progression.streak || 0,
                    hidden: false,
                  });
                }
              }
              updateProgression((prev) => {
                const stateWithStreak = updateStreakAndShields(prev);
                return {
                  ...stateWithStreak,
                  xp: (stateWithStreak.xp || 0) + xpEarned,
                  weeklyXp: (stateWithStreak.weeklyXp || 0) + xpEarned,
                };
              });
              showToast(
                T(
                  `🎉 مهمة ${mission.letter} مكتملة! +${coinsEarned} 🪙 · +${xpEarned} XP`,
                  `🎉 Mission ${mission.letter} complete! +${coinsEarned} 🪙 · +${xpEarned} XP`
                )
              );
            }}
            onLaunchNextMission={(nextMission) => setActiveCommsMission(nextMission)}
            onOpenShop={() => modals.setShopOpen(true)}
            onToast={(ar, en) => showToast(T(ar, en))}
          />
        </Suspense>
      )}
      <UpdateAvailableBanner
        isArabic={isArabic}
        suppressed={view.name === 'picker' || modals.launchGateOpen || onboardingOpen}
      />
      <AchievementToast isArabic={isArabic} />
      <VoiceDownloadPrompt />
      <StreakCelebrationOverlay
        isOpen={Boolean(streakCelebration)}
        streak={streakCelebration?.streak ?? 1}
        source={streakCelebration?.source ?? 'lesson'}
        isArabic={isArabic}
        onClose={() => setStreakCelebration(null)}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-[260] max-w-[calc(100vw-1.5rem)] px-4 py-2.5 border text-xs font-bold rounded-2xl shadow-xl pointer-events-none text-center break-words ${
            view.name === 'preferences'
              ? 'top-[calc(4.75rem+env(safe-area-inset-top,0px))]'
              : 'bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))]'
          }`}
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
        >
          {toastMsg}
        </div>
      )}

      {!IS_PLAY_STORE_BUILD && !isChildProfile() && showApkBanner && view.name === 'shell' && !Capacitor.isNativePlatform() && (progression.completedLessonIds?.length || 0) >= 1 && (
        <div
          className="fixed bottom-0 left-0 right-0 z-[48] p-3.5 pb-safe border-t shadow-2xl flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          dir={isArabic ? 'rtl' : 'ltr'}
          lang={isArabic ? 'ar' : 'en'}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0 bg-[#10B981]/20 text-[#10B981]">
              <Download size={20} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-black break-words">{isArabic ? 'حمّل تطبيق جسر التفكير' : 'Download Thinking Bridge App'}</span>
              <span className="text-[11px] font-bold break-words" style={{ color: 'var(--ink-muted)' }}>{isArabic ? 'مجاني ١٠٠٪ · يعمل بدون إنترنت' : '100% Free & Offline'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              data-testid="banner-apk-download-btn"
              href={ANDROID_APK_RELEASE.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-4 py-2 rounded-xl text-xs font-black inline-flex items-center justify-center tb-btn-3d tb-btn-emerald"
            >
              {isArabic ? 'تحميل' : 'Download'}
            </a>
            <button
              onClick={() => {
                setShowApkBanner(false);
                try { localStorage.setItem('hide_download_banner', 'true'); } catch { }
              }}
              className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
              aria-label={isArabic ? 'إغلاق' : 'Close'}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <ErrorReportPrompt isArabic={isArabic} />
    </GlobalErrorBoundary>
  );
}

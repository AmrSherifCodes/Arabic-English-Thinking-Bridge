// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  ProgressionState,
  LessonNode,
  CefrLevelId,
  PhaseId,
  getActiveLevelLabel,
} from '../../progression/types';
import {
  getCefrLevelHierarchy,
  calculateLevelSkillNodes,
} from '../../progression/courseData';
import { getTargetDictionary, getTargetDictionaryAsync } from '../../data/dictionaries';
import { Map, CheckCircle, Play, X, Volume2, BookmarkCheck, SlidersHorizontal, FastForward, Wrench, Crown, RotateCcw } from 'lucide-react';
import {
  MISTAKE_BANK_CHANGE_EVENT,
  loadMistakes,
  type MistakeItem,
} from '../../lib/mistakeBank';
import { MistakeBankDrillModal } from '../../features/languages/components/MistakeBankDrillModal';
import { TargetLanguage, UserProgress } from '../../types';
import { TARGET_LANGUAGE_META } from '../../data/languages';
import { getStoryWorldChapter } from '../../features/gamification/storyWorld';
import {
  STORY_CITY_META,
  getCompletedCountForLanguage,
  loadStoryProgress,
  resolveStoryLanguage,
} from '../../features/storyMode/storyEngine';
import { SkillRadar } from './SkillRadar';
import { CanDoPanelModal } from './CanDoPanelModal';
import { LevelMapViewModal } from './LevelMapViewModal';
const PlacementTestModal = lazy(() =>
  import('./PlacementTestModal').then((m) => ({ default: m.PlacementTestModal }))
);
import { CapstoneRunnerModal } from './CapstoneRunnerModal';
import { NameForge } from '../NameForge';
import { AmrGuide } from '../AmrGuide';
import { LanguageFlag } from '../LanguageFlag';
import { useUiMode, useUiPreset } from '../../utils/uiMode';
import { GuideMode, LearnerTrack, getLearnerTrackMeta } from '../../utils/guideMode';
import { ChestTier, StarRating, useEconomy } from '../../features/gamification/economy';
import { ChestModal } from '../../features/gamification/ChestModal';
import { CommsTimelineView } from '../../features/commsTimeline/CommsTimelineView';
import { CommunityChannelsCard } from '../../features/commsTimeline/CommunityChannelsCard';
import {
  getTimelineProgressSummary,
  toggleAllMissionsUnlocked,
  useCommsTimeline,
} from '../../features/commsTimeline/timelineEngine';
import type { CommsMission } from '../../features/commsTimeline/types';
import { JourneyBiomeBackdrop } from './JourneyBiomeBackdrop';
import { speakUnified } from '../../utils/offlineTts';
import { unlockAudio } from '../../utils/audio';
import {
  calibrateCurriculumGraph,
  loadAdaptiveProfile,
  mapLessonsToCurriculumNodes,
  type OrCefrBand,
} from '../../engine/orAdaptiveEngine';
import { generateOfflineOrCefrLesson } from '../../data/curriculumRegistry';
import {
  getLevelRecord,
  isSupportedCognitiveLang,
  useCognitivePath,
} from '../../features/languages/engine/cognitiveEngine';
import { recordGoalActivity } from '../../features/gamification/goalsEngine';
import { calculatePlayerLevel, updateStreakAndShields } from '../../progression/engine';
import type {
  CognitiveLevelDefinition,
  CognitiveStageKey,
} from '../../features/languages/engine/types';
import { VerticalProgressionRoad } from '../../features/languages/components/VerticalProgressionRoad';
import { CognitiveStageRunner } from '../../features/languages/components/CognitiveStageRunner';
import { DailyGoalsWidget } from '../../features/gamification/DailyGoalsWidget';
import { AmrDailyBridgeCard } from '../AmrDailyBridgeCard';
import { isChildProfile } from '../../utils/ageProfile';

const langNamesAr: Record<string, string> = {
  ar: 'العربية',
  en: 'الإنجليزية',
  de: 'الألمانية',
  es: 'الإسبانية',
  fr: 'الفرنسية',
  ja: 'اليابانية',
  it: 'الإيطالية',
  tr: 'التركية',
  ru: 'الروسية',
  zh: 'الصينية',
};

const COACH_DISMISSED_KEY = 'tb.mapCoachDismissed.v1';

interface PathViewProps {
  state: ProgressionState;
  targetLang: TargetLanguage;
  onSelectLesson: (lesson: LessonNode) => void;
  onSelectUnitCheckpoint: (unitId: string) => void;
  onUpdateState?: (updater: (prev: ProgressionState) => ProgressionState) => void;
  onOpenVoice?: () => void;
  onOpenFlashcards?: (deckId?: string) => void;
  onOpenCorporate?: () => void;
  onOpenClarifying?: () => void;
  onOpenMaintenance?: () => void;
  onOpenPronunciation?: () => void;
  onOpenStory?: () => void;
  onOpenHackerTerminal?: () => void;
  onOpenTeacherMode?: () => void;
  onOpenExam?: () => void;
  isArabic?: boolean;
  learnerTrack?: LearnerTrack;
  guideMode?: GuideMode;
  progress?: UserProgress;
  flashcardDeckIds?: string[];
  onOpenLanguageSelector?: () => void;
  onOpenWordBank?: () => void;
  onOpenModeSettings?: () => void;
  onOpenPreferences?: () => void;
  onOpenTravelSprint?: () => void;
  onOpenLiveTranslator?: () => void;
  onOpenLightningBlitz?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenDictionary?: () => void;
  onOpenChess?: () => void;
  travelReadinessPct?: number;
  wordBankCount?: number;
  isPro?: boolean;
  onToast?: (msg: string) => void;
  onOpenShop?: () => void;
  onSelectCommsMission?: (mission: CommsMission) => void;
  resetSignal?: number;
}

type MapItem =
  | {
    kind: 'lesson';
    id: string;
    index: number; // 1-based lesson number
    lesson: LessonNode;
    isBoss: boolean;
    xPct: number;
    yPx: number;
  }
  | {
    kind: 'chest';
    id: string;
    tier: ChestTier;
    unlockAfterLessonIndex: number;
    unlocked: boolean;
    opened: boolean;
    xPct: number;
    yPx: number;
  };

// S-curve horizontal pattern (in % of viewBox width 360) alternating center -> right -> center -> left
const S_CURVE_X_PCT = [50, 74, 50, 26];

function getChestTierForMilestone(milestoneNum: number): ChestTier {
  if (milestoneNum === 1) return 'wooden';
  if (milestoneNum === 2) return 'silver';
  if (milestoneNum === 3) return 'golden';
  return 'crown';
}

function StarArc({ stars }: { stars: StarRating }) {
  return (
    <div
      className="flex items-end justify-center gap-0.5 mb-1 pointer-events-none select-none"
      aria-label={`${stars} of 3 stars`}
    >
      {[1, 2, 3].map((slot) => {
        const earned = stars >= slot;
        const lift = slot === 2 ? '-translate-y-1' : '';
        return (
          <svg
            key={slot}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            className={lift}
            aria-hidden="true"
          >
            <path
              d="M12 2.5l2.9 5.88 6.5.94-4.7 4.58 1.11 6.47L12 17.3l-5.81 3.07 1.11-6.47-4.7-4.58 6.5-.94L12 2.5z"
              fill={earned ? 'var(--gold)' : 'transparent'}
              stroke={earned ? 'var(--gold)' : 'var(--border)'}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </div>
  );
}

export function PathView({
  state,
  targetLang,
  onSelectLesson,
  onUpdateState,
  onOpenVoice,
  onOpenFlashcards,
  onOpenPronunciation,
  onOpenStory,
  onOpenTeacherMode,
  onOpenExam,
  onOpenChess,
  onOpenWordBank,
  onOpenModeSettings,
  onOpenPreferences,
  onOpenTravelSprint,
  onOpenLiveTranslator,
  onOpenLightningBlitz,
  onOpenLeaderboard,
  onOpenDictionary,
  travelReadinessPct = 0,
  wordBankCount = 0,
  isArabic = true,
  learnerTrack = 'starter',
  guideMode = 'egyptian_ar',
  isPro = false,
  onToast,
  onOpenShop,
  onSelectCommsMission,
  resetSignal = 0,
}: PathViewProps) {
  const trackMeta = getLearnerTrackMeta(learnerTrack);
  const trackLabel = isArabic
    ? guideMode === 'standard_ar'
      ? trackMeta.labelMsa
      : trackMeta.labelEg
    : trackMeta.labelEn;
  const [uiMode, setUiMode] = useUiMode();
  const [uiPreset] = useUiPreset();
  const [mistakeItems, setMistakeItems] = useState<MistakeItem[]>(() => loadMistakes(targetLang));
  const [mistakeModalOpen, setMistakeModalOpen] = useState(false);

  useEffect(() => {
    const sync = () => setMistakeItems(loadMistakes(targetLang));
    sync();
    window.addEventListener(MISTAKE_BANK_CHANGE_EVENT, sync);
    return () => window.removeEventListener(MISTAKE_BANK_CHANGE_EVENT, sync);
  }, [targetLang]);
  const classicNodePx = uiPreset === 'beginner_big' ? 76 : uiPreset === 'pro_compact' ? 58 : 66;
  const { economy } = useEconomy();
  const { timeline } = useCommsTimeline();
  const [pathViewMode, setPathViewMode] = useState<'cognitive' | 'timeline' | 'classic'>(() =>
    isSupportedCognitiveLang(targetLang) ? 'cognitive' : 'classic'
  );
  useEffect(() => {
    setPathViewMode(isSupportedCognitiveLang(targetLang) ? 'cognitive' : 'classic');
  }, [targetLang]);
  useEffect(() => {
    if (resetSignal > 0) {
      setPathViewMode(isSupportedCognitiveLang(targetLang) ? 'cognitive' : 'classic');
      setToolsDrawerOpen(false);
      setPlacementOpen(false);
    }
  }, [resetSignal, targetLang]);
  const cognitive = useCognitivePath(targetLang);
  const [activeCognitiveLaunch, setActiveCognitiveLaunch] = useState<{
    level: CognitiveLevelDefinition;
    stage: CognitiveStageKey;
  } | null>(null);
  const [dictionaryVersion, setDictionaryVersion] = useState(0);

  // Modal Visibility States
  const [canDoOpen, setCanDoOpen] = useState(false);
  const [levelMapOpen, setLevelMapOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [nameForgeOpen, setNameForgeOpen] = useState(false);
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false);
  const [statsExpanded, setStatsExpanded] = useState(false);
  const [capstoneModalTarget, setCapstoneModalTarget] = useState<{
    levelId?: CefrLevelId;
    phaseId?: PhaseId;
  } | null>(null);
  const [activeChest, setActiveChest] = useState<{ id: string; tier: ChestTier } | null>(null);
  const [levelUpCelebration, setLevelUpCelebration] = useState<{
    titleAr: string;
    titleEn: string;
    xpEarned: number;
    coinsEarned: number;
    starsEarned: number;
    rank: number;
  } | null>(null);

  const handleGenerateOrLevel = () => {
    const rawBand = getActiveLevelLabel(state);
    const validBands: readonly OrCefrBand[] = ['Pre-A0', 'A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
    const band: OrCefrBand = validBands.includes(rawBand as OrCefrBand)
      ? (rawBand as OrCefrBand)
      : (state.currentLevelId || 'A1');
    const seed = Math.floor(Date.now() / 1000) % 99991;
    const generatedLesson = generateOfflineOrCefrLesson(isArabic ? 'ar' : 'en', targetLang, band, seed);
    onToast?.(
      isArabic
        ? `🎲 تم توليد مستوى ${band} جديد مخصص ليك بدون إنترنت!`
        : `🎲 Generated a fresh offline ${band} level for you!`
    );
    onSelectLesson(generatedLesson);
  };

  const [coachDismissed, setCoachDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COACH_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Active CEFR Level and Phase selection state
  const activeLevelId: CefrLevelId = state.currentLevelId || 'A1';
  const [selectedPhaseId, setSelectedPhaseId] = useState<PhaseId>(state.currentPhaseId || 'A1.1');

  useEffect(() => {
    let cancelled = false;
    if (getTargetDictionary(targetLang).length > 0) return;
    void getTargetDictionaryAsync(targetLang).then(() => {
      if (!cancelled) setDictionaryVersion((version) => version + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [targetLang]);

  const hierarchy = useMemo(() => getCefrLevelHierarchy(targetLang), [targetLang, dictionaryVersion]);

  const currentLevelNode = useMemo(
    () => hierarchy?.find((l) => l.level === activeLevelId) || hierarchy?.[0] || getCefrLevelHierarchy('en')[0],
    [hierarchy, activeLevelId]
  );

  useEffect(() => {
    if (state.currentPhaseId) {
      setSelectedPhaseId(state.currentPhaseId);
    }
  }, [state.currentPhaseId]);

  useEffect(() => {
    if (currentLevelNode?.phases && !currentLevelNode.phases.some((p) => p.id === selectedPhaseId)) {
      setSelectedPhaseId(currentLevelNode.phases[0]?.id || 'A1.1');
    }
  }, [currentLevelNode, selectedPhaseId]);

  const activePhaseNode = useMemo(
    () =>
      currentLevelNode?.phases?.find((p) => p.id === selectedPhaseId) ||
      currentLevelNode?.phases?.[0] ||
      getCefrLevelHierarchy('en')[0].phases[0],
    [currentLevelNode, selectedPhaseId]
  );

  const levelSkillNodes = useMemo(
    () => calculateLevelSkillNodes(state, activeLevelId),
    [state, activeLevelId]
  );

  const allLevelLessons = useMemo(
    () =>
      (currentLevelNode?.phases || []).flatMap((p) =>
        (p.modules || []).flatMap((m) => (m.units || []).flatMap((u) => u.lessons || []))
      ),
    [currentLevelNode]
  );

  const activePhaseLessons = useMemo(
    () =>
      (activePhaseNode?.modules || []).flatMap((m) =>
        (m.units || []).flatMap((u) => u.lessons || [])
      ),
    [activePhaseNode]
  );

  // Use up to 10 lessons for the crisp S-curve journey road (Levels 1->10)
  const roadLessons = useMemo(() => {
    const source = activePhaseLessons.length > 0 ? activePhaseLessons : allLevelLessons;
    return source.slice(0, 10);
  }, [activePhaseLessons, allLevelLessons]);

  const completedLevelCount = useMemo(
    () => allLevelLessons.filter((l) => state.completedLessonIds?.includes(l.id)).length,
    [allLevelLessons, state.completedLessonIds]
  );
  const levelProgressPct =
    allLevelLessons.length > 0 ? Math.round((completedLevelCount / allLevelLessons.length) * 100) : 0;

  // OR Adaptive Curriculum Calibration (DAG + ZPD + mastered_via_placement)
  const orCalibration = useMemo(() => {
    const adaptive = loadAdaptiveProfile();
    const nodes = mapLessonsToCurriculumNodes(roadLessons, activeLevelId);
    const calibrated = calibrateCurriculumGraph(adaptive.theta, nodes, state.completedLessonIds || []);
    const masteredSet = new Set([
      ...calibrated.masteredViaPlacementIds,
      ...(adaptive.masteredViaPlacementIds || []),
    ]);
    return {
      ...calibrated,
      masteredSet,
      statusById: new globalThis.Map(calibrated.nodes.map((n) => [n.id, n.status])),
    };
  }, [roadLessons, activeLevelId, state.completedLessonIds, state.placementResult]);

  const nextLessonToPlay = useMemo(() => {
    if (orCalibration.activeNodeId) {
      const zpdLesson = roadLessons.find((l) => l.id === orCalibration.activeNodeId);
      if (zpdLesson) return zpdLesson;
    }
    return (
      roadLessons.find((l) => !state.completedLessonIds?.includes(l.id)) ||
      allLevelLessons.find((l) => !state.completedLessonIds?.includes(l.id)) ||
      roadLessons[0] ||
      allLevelLessons[0]
    );
  }, [orCalibration.activeNodeId, roadLessons, allLevelLessons, state.completedLessonIds]);

  const hasCompletedAny = (state.completedLessonIds?.length || 0) > 0;
  const activeLevelDisplay = getActiveLevelLabel(state);
  const activeLevelHeading =
    activeLevelDisplay === 'Pre-A0'
      ? isArabic
        ? 'المستوى Pre-A0 · الاتصال الأول'
        : 'Level Pre-A0 · First Contact'
      : activeLevelDisplay === 'A0'
        ? isArabic
          ? 'المستوى A0 · بداية الشارع'
          : 'Level A0 · Street Starter'
        : isArabic
          ? currentLevelNode.titleAr
          : currentLevelNode.titleEn;

  const handleLaunchActiveLesson = () => {
    const targetLesson =
      nextLessonToPlay ||
      roadLessons[0] ||
      allLevelLessons[0] ||
      hierarchy?.[0]?.phases?.[0]?.modules?.[0]?.units?.[0]?.lessons?.[0];
    if (!targetLesson) return;
    const roadIdx = roadLessons.findIndex((l) => l.id === targetLesson.id);
    const lessonNum = roadIdx >= 0 ? roadIdx + 1 : 1;
    const isBoss = lessonNum === 5 || (roadLessons.length > 0 && lessonNum === roadLessons.length);
    onSelectLesson({ ...targetLesson, isBossGate: isBoss });
  };

  // Build winding S-curve items (lessons + milestone chests after every 3rd node + final crown chest)
  const { mapItems, totalHeight, svgPathD, completedPathD } = useMemo(() => {
    const items: MapItem[] = [];
    const ROW_STEP = 124;
    const TOP_PAD = 76;
    let rowIdx = 0;
    let milestoneCount = 0;

    roadLessons.forEach((lesson, idx) => {
      const lessonNum = idx + 1;
      const isBoss = lessonNum === 5 || lessonNum === roadLessons.length;
      const xPct = S_CURVE_X_PCT[rowIdx % S_CURVE_X_PCT.length];
      const yPx = TOP_PAD + rowIdx * ROW_STEP;

      items.push({
        kind: 'lesson',
        id: lesson.id,
        index: lessonNum,
        lesson,
        isBoss,
        xPct,
        yPx,
      });
      rowIdx += 1;

      // Insert a Milestone Chest after every 3rd node (3, 6, 9) and Crown Chest after the final node
      const isThirdMilestone = lessonNum % 3 === 0;
      const isFinalCrown = lessonNum === roadLessons.length && !isThirdMilestone && roadLessons.length >= 4;

      if (isThirdMilestone || isFinalCrown) {
        milestoneCount += 1;
        const tier: ChestTier = isFinalCrown ? 'crown' : getChestTierForMilestone(milestoneCount);
        const chestId = `chest-${selectedPhaseId}-${lessonNum}-${tier}`;
        const unlocked = state.completedLessonIds.includes(lesson.id);
        const opened = economy.openedChests.includes(chestId);
        const chestXPct = S_CURVE_X_PCT[rowIdx % S_CURVE_X_PCT.length];
        const chestYPx = TOP_PAD + rowIdx * ROW_STEP;

        items.push({
          kind: 'chest',
          id: chestId,
          tier,
          unlockAfterLessonIndex: lessonNum,
          unlocked,
          opened,
          xPct: chestXPct,
          yPx: chestYPx,
        });
        rowIdx += 1;
      }
    });

    const height = TOP_PAD + Math.max(1, rowIdx) * ROW_STEP + 32;
    const VIEW_W = 360;

    const buildBezier = (pts: Array<{ x: number; y: number }>) => {
      if (pts.length < 2) return '';
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i += 1) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const midY = (prev.y + curr.y) / 2;
        d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
      }
      return d;
    };

    const allPts = items.map((it) => ({ x: (it.xPct / 100) * VIEW_W, y: it.yPx }));

    // Determine furthest completed point index for glowing progress line
    let lastCompletedIdx = -1;
    items.forEach((it, idx) => {
      if (it.kind === 'lesson' && state.completedLessonIds.includes(it.lesson.id)) {
        lastCompletedIdx = idx;
      } else if (it.kind === 'chest' && it.unlocked) {
        lastCompletedIdx = idx;
      }
    });

    const completedPts =
      lastCompletedIdx >= 0 ? allPts.slice(0, Math.min(allPts.length, lastCompletedIdx + 2)) : [];

    return {
      mapItems: items,
      totalHeight: height,
      svgPathD: buildBezier(allPts),
      completedPathD: buildBezier(completedPts),
    };
  }, [roadLessons, selectedPhaseId, state.completedLessonIds, economy.openedChests]);

  const handleToggleCanDo = (canDoId: string) => {
    if (onUpdateState) {
      onUpdateState((prev) => ({
        ...prev,
        canDoProgress: {
          ...prev.canDoProgress,
          [canDoId]: !prev.canDoProgress?.[canDoId],
        },
      }));
    }
  };

  const handleCompletePlacement = (levelId: CefrLevelId, phaseId: PhaseId, score: number) => {
    if (onUpdateState) {
      const allLessons = hierarchy.flatMap((l) =>
        l.phases.flatMap((p) => p.modules.flatMap((m) => m.units.flatMap((u) => u.lessons)))
      );
      const levelsOrder: CefrLevelId[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
      const targetLevelIndex = levelsOrder.indexOf(levelId);
      const autoCompletedIds = allLessons
        .filter((l) => levelsOrder.indexOf((l.levelId || 'A1') as CefrLevelId) < targetLevelIndex)
        .map((l) => l.id);

      onUpdateState((prev) => ({
        ...prev,
        currentLevelId: levelId,
        currentPhaseId: phaseId,
        placementResult: { levelId, phaseId, score, dateISO: new Date().toISOString() },
        completedLessonIds: Array.from(new Set([...prev.completedLessonIds, ...autoCompletedIds])),
      }));
    }
  };

  const handleCompleteCapstone = (targetId: string, passed: boolean, score: number) => {
    if (onUpdateState) {
      onUpdateState((prev) => ({
        ...prev,
        capstoneResults: {
          ...prev.capstoneResults,
          [targetId]: { passed, score, dateISO: new Date().toISOString() },
        },
      }));
    }
  };

  const dismissCoach = () => {
    setCoachDismissed(true);
    try {
      localStorage.setItem(COACH_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const targetNameAr = langNamesAr[targetLang] || TARGET_LANGUAGE_META[targetLang]?.nameAr || targetLang;
  const targetNameEn = TARGET_LANGUAGE_META[targetLang]?.nameEn || targetLang;
  const nameForgeBtnLabel =
    targetLang === 'en'
      ? isArabic
        ? 'اسمك بالإنجليزي'
        : 'Name Forge'
      : isArabic
        ? `اسمك باللغة ${targetNameAr}`
        : `${targetNameEn} Name Forge`;

  // ============================================================
  // CALM, DIGNIFIED SIMPLE MODE HOME (uiMode === 'simple')
  // Intentional single-column cards, balanced Arabic typography,
  // 1 clear 56px pill action per card, zero neon clutter.
  // ============================================================
  if (uiMode === 'simple') {
    const timelineSummary = getTimelineProgressSummary(timeline, economy);
    const activeMission = timelineSummary.currentMission;
    const activeTitle = isArabic ? activeMission.titleAr : activeMission.titleEn;

    const speakEasyPrompt = () => {
      unlockAudio();
      const text = isArabic
        ? `مهمتك الآن هي المحطة ${activeMission.letter}: ${activeTitle}. اضغط على ابدأ المهمة الآن.`
        : `Your current A to Z mission is ${activeMission.letter}: ${activeTitle}. Tap Start Mission Now.`;
      void speakUnified({ text, lang: isArabic ? 'ar-EG' : 'en-US', rate: 0.85 });
    };

    return (
      <div
        data-testid="easy-mode-home"
        className="w-full max-w-md mx-auto flex flex-col gap-4 py-1 pb-10"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        {/* Card 1: Active A-Z Comms Mission — Calm Primary Focus */}
        <section
          className="tb-card-elevated rounded-3xl p-5 border flex flex-col gap-4 text-start"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AmrGuide mood="welcome" isArabic={isArabic} size={64} />
              <div className="min-w-0">
                <span className="text-[15px] font-bold block" style={{ color: 'var(--accent)' }}>
                  {isArabic ? (
                    <>
                      محطة التواصل {activeMission.letter} ·{' '}
                      <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                        {timelineSummary.completedCount}/{timelineSummary.totalCount}
                      </span>
                    </>
                  ) : (
                    `Comms Mission ${activeMission.letter} · ${timelineSummary.completedCount}/${timelineSummary.totalCount}`
                  )}
                </span>
                <span className="text-[14px] block" style={{ color: 'var(--ink-muted)' }}>
                  🪙 {economy.coins} · {isArabic ? 'العملات للمتعة فقط' : 'Coins are for fun'}
                </span>
              </div>
            </div>

            <button
              type="button"
              data-testid="easy-home-audio-btn"
              onClick={speakEasyPrompt}
              aria-label={isArabic ? 'استمع للإرشاد' : 'Listen to guide'}
              className="h-12 w-12 rounded-full border flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              <Volume2 size={22} />
            </button>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-[22px] font-bold leading-relaxed break-words" style={{ color: 'var(--ink)' }}>
              {activeMission.emoji} {activeTitle}
            </h1>
            <p className="text-[16px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? activeMission.briefingAr : activeMission.briefingEn}
            </p>
          </div>

          <button
            type="button"
            data-testid="easy-home-start-lesson"
            onClick={() => (onSelectCommsMission ? onSelectCommsMission(activeMission) : handleLaunchActiveLesson())}
            className="w-full min-h-[56px] px-6 rounded-full font-bold text-[19px] flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98] transition shadow-md"
            style={{ backgroundColor: '#047857', color: '#FFFFFF' }}
          >
            <Play size={22} className="fill-current shrink-0" />
            <span>{isArabic ? `ابدأ المهمة ${activeMission.letter} الآن` : `Start Mission ${activeMission.letter}`}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            {onOpenShop && (
              <button
                type="button"
                onClick={onOpenShop}
                className="min-h-[46px] px-3 rounded-2xl border font-bold text-xs cursor-pointer transition active:scale-[0.98]"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
              >
                🪙 {isArabic ? 'متجر المتعة' : 'Fun Coin Shop'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const next = toggleAllMissionsUnlocked();
                onToast?.(
                  next.allMissionsUnlocked
                    ? isArabic
                      ? '🔓 تم فتح كل المهام مجاناً!'
                      : '🔓 All missions unlocked free!'
                    : isArabic
                      ? '🧭 تم تفعيل التدرّج'
                      : '🧭 Guided mode restored'
                );
              }}
              className="min-h-[46px] px-3 rounded-2xl border font-bold text-xs cursor-pointer transition active:scale-[0.98]"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              🔓 {timeline.allMissionsUnlocked
                ? isArabic
                  ? 'الكل مفتوح ✓'
                  : 'All Unlocked ✓'
                : isArabic
                  ? 'افتح الكل مجاناً'
                  : 'Unlock All Free'}
            </button>
          </div>
        </section>

        <CommunityChannelsCard isArabic={isArabic} compact />

        {/* Interactive Story Mode Entry Card (Simple Mode) */}
        {onOpenStory && (() => {
          const storyLang = resolveStoryLanguage(targetLang);
          const storyCity = STORY_CITY_META[storyLang];
          const storyDone = getCompletedCountForLanguage(storyLang, loadStoryProgress());
          return (
            <section
              data-testid="path-story-mode-card-simple"
              className="tb-card-elevated rounded-3xl p-5 border flex flex-col gap-3.5 text-start"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black" style={{ color: 'var(--gold)' }}>
                  🎬 {isArabic ? 'وضع القصة التفاعلي' : 'Interactive Story Mode'}
                </span>
                <span
                  className="text-xs font-black px-2.5 py-1 rounded-full border"
                  style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
                >
                  {storyCity.flag}{' '}
                  <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>{storyDone}/6</span>
                </span>
              </div>
              <p className="text-[17px] leading-relaxed font-bold" style={{ color: 'var(--ink)' }}>
                {isArabic
                  ? `عِش رحلة المسافر في ${storyCity.cityAr} من المطار لحد الطلاقة بالصوت والترجمة.`
                  : `Live the interactive story in ${storyCity.cityTarget} from A0 to C1.`}
              </p>
              <button
                type="button"
                data-testid="path-open-story-btn-simple"
                onClick={onOpenStory}
                className="w-full min-h-[54px] px-5 rounded-full font-black text-[18px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
                style={{ backgroundColor: 'var(--gold)', color: '#111827' }}
              >
                <span>{isArabic ? '🎬 ابدأ القصة الآن' : '🎬 Start Story Now'}</span>
              </button>
            </section>
          );
        })()}

        {/* Card 2: Personal Word Bank */}
        <section
          className="tb-card-elevated rounded-3xl p-5 border flex flex-col gap-4 text-start"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        >
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
            >
              <BookmarkCheck size={24} />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-[22px] font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'بنك الكلمات' : 'Word Bank'}
              </h2>
              <p className="text-[18px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? `${wordBankCount} كلمة محفوظة للمراجعة الهادئة`
                  : `${wordBankCount} saved words to review`}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="easy-home-wordbank"
            onClick={() => onOpenWordBank?.()}
            className="w-full min-h-[56px] px-6 rounded-full border font-bold text-[18px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
          >
            <span>{isArabic ? 'افتح بنك الكلمات' : 'Open Word Bank'}</span>
          </button>
        </section>

        {/* Card 3: Settings & Dialect */}
        <section
          className="tb-card-elevated rounded-3xl p-5 border flex flex-col gap-4 text-start"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        >
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              <SlidersHorizontal size={22} />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-[22px] font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
                {isArabic ? 'اللغة والإعدادات' : 'Language & Settings'}
              </h2>
              <p className="text-[18px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? 'غيّر أسلوب الشرح أو افتح بوابة البداية'
                  : 'Change dialect or open the Launch Gate'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="easy-home-change-mode"
            onClick={() => (onOpenModeSettings ? onOpenModeSettings() : onOpenPreferences?.())}
            className="w-full min-h-[56px] px-6 rounded-full border font-bold text-[18px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <span>{isArabic ? 'فتح الإعدادات' : 'Open Settings'}</span>
          </button>
        </section>

        {placementOpen && (
          <Suspense fallback={null}>
            <PlacementTestModal
              isOpen={placementOpen}
              onClose={() => setPlacementOpen(false)}
              state={state}
              onCompletePlacement={handleCompletePlacement}
              isArabic={isArabic}
            />
          </Suspense>
        )}
      </div>
    );
  }

  const isShowingCognitive = pathViewMode === 'cognitive' && isSupportedCognitiveLang(targetLang);
  const isShowingTimeline = pathViewMode === 'timeline' && Boolean(onSelectCommsMission);

  return (
    <div
      className={
        isShowingTimeline || isShowingCognitive
          ? 'relative w-full max-w-[680px] lg:max-w-none mx-auto pb-28 space-y-4 overflow-x-clip'
          : 'relative w-full max-w-[480px] mx-auto pb-28 space-y-4 overflow-x-clip'
      }
      style={isShowingTimeline || isShowingCognitive ? undefined : { maxWidth: 'min(480px, 100vw)' }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Unified Timeline Surface (Cognitive Path for supported languages, Classic Path otherwise) */}
      <div key={pathViewMode} className="tb-tab-panel">
      {isShowingCognitive ? (
        <div className="space-y-4">
          {mistakeItems.length > 0 && (
            <button
              type="button"
              data-testid="mistake-bank-pill"
              onClick={() => setMistakeModalOpen(true)}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border border-b-[3px] active:translate-y-[2px] transition-transform duration-150 flex items-center justify-between gap-2 text-xs sm:text-sm font-black cursor-pointer"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold)',
                color: 'var(--ink)',
              }}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <RotateCcw size={15} style={{ color: 'var(--gold)' }} className="shrink-0" />
                <span className="truncate">
                  {isArabic
                    ? `مراجعة أخطائك (${mistakeItems.length})`
                    : `Review Mistakes (${mistakeItems.length})`}
                </span>
              </span>
              <span
                className="px-2.5 py-1 rounded-xl text-[11px] font-black shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                {isArabic ? 'تدريب سريع' : 'Quick Drill'}
              </span>
            </button>
          )}

          <VerticalProgressionRoad
            lang={targetLang}
            curriculum={cognitive.readyCurriculum}
            pathState={cognitive.pathState}
            activeLevelNumber={cognitive.activeLevelNumber}
            xp={state.xp || 0}
            streak={state.streak || 0}
            isArabic={isArabic}
            onLaunchLevel={(level, stage) => setActiveCognitiveLaunch({ level, stage })}
            onGenerateFreshLevel={handleGenerateOrLevel}
            onOpenFlashcards={onOpenFlashcards ? () => onOpenFlashcards() : undefined}
            onOpenWordBank={onOpenWordBank}
            onOpenPronunciation={onOpenPronunciation}
            onOpenVoice={onOpenVoice}
            onOpenStory={onOpenStory}
            onOpenLightningBlitz={onOpenLightningBlitz}
            onOpenTravelSprint={onOpenTravelSprint}
            onOpenExam={onOpenExam}
            onToast={onToast}
          />

          <DailyGoalsWidget isArabic={isArabic} onToast={onToast} onOpenShop={onOpenShop} />

          <AmrDailyBridgeCard
            targetLang={targetLang}
            isArabic={isArabic}
            onOpenTeacherMode={onOpenTeacherMode}
            onToast={onToast}
          />

          {onOpenChess && (
            <button
              type="button"
              data-testid="path-breakroom-chess-btn"
              onClick={() => onOpenChess()}
              className="w-full min-h-[60px] rounded-3xl border border-b-4 active:translate-y-[3px] transition-transform duration-150 p-4 flex items-center justify-between gap-3 text-start cursor-pointer"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                borderBottomColor: 'var(--accent-lip)',
                color: 'var(--ink)',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Crown size={22} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
                    {isArabic ? 'استراحة العقل · شطرنج اللغات' : 'Brain Break · Chess Bridge'}
                  </div>
                  <div className="text-xs font-medium truncate" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? '٥ ألغاز تكتيكية + لعب حر ومفردات الشطرنج' : '5 tactical puzzles + Free Play & bilingual piece rules'}
                  </div>
                </div>
              </div>
              <span
                className="px-3 py-1.5 rounded-xl text-xs font-black shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                {isArabic ? 'العب' : 'Play'}
              </span>
            </button>
          )}

          {mistakeModalOpen && mistakeItems.length > 0 && (
            <MistakeBankDrillModal
              items={mistakeItems}
              isArabic={isArabic}
              onClose={() => setMistakeModalOpen(false)}
              onResolved={() => setMistakeItems(loadMistakes(targetLang))}
            />
          )}
        </div>
      ) : isShowingTimeline && onSelectCommsMission ? (
        <CommsTimelineView
          isArabic={isArabic}
          progression={state}
          onStartMission={onSelectCommsMission}
          onOpenShop={() => onOpenShop?.()}
          onSwitchToClassicPath={() => setPathViewMode(isSupportedCognitiveLang(targetLang) ? 'cognitive' : 'classic')}
          onOpenToolsDrawer={() => setToolsDrawerOpen(true)}
          onOpenStory={onOpenStory}
          onToast={onToast}
        />
      ) : (
      <>
      {/* Unified Story World District Mission Card (Standard/Pro — Simple Mode stays calm above) */}
      <section
        data-testid="story-world-mission-card"
        className={`tb-card-surface p-4 rounded-3xl border space-y-3.5 text-start bg-gradient-to-br ${getStoryWorldChapter(targetLang, activeLevelDisplay).accentGradient}`}
        style={{
          borderColor: 'rgba(16, 185, 129, 0.32)',
          color: 'var(--ink)',
        }}
      >
        {(() => {
          const storyChapter = getStoryWorldChapter(targetLang, activeLevelDisplay);
          return (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black text-xs shrink-0 border shadow-md"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                      borderColor: 'var(--accent)',
                    }}
                  >
                    <span aria-hidden="true" className="text-base leading-none">
                      {storyChapter.emoji}
                    </span>
                    <span className="leading-none mt-0.5">{activeLevelDisplay}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold flex items-center gap-1.5 flex-wrap" style={{ color: 'var(--accent)' }}>
                      <LanguageFlag code={targetLang} size={16} />
                      <span>
                        {isArabic
                          ? langNamesAr[targetLang] || 'الإنجليزية'
                          : TARGET_LANGUAGE_META[targetLang]?.nameEn || 'English'}
                      </span>
                      <span>·</span>
                      <span dir="ltr" className="tabular-nums">{levelProgressPct}%</span>
                      <span
                        className="px-2 py-0.5 rounded-full border text-[10px] font-black"
                        style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
                      >
                        {isArabic ? storyChapter.tierBadgeAr : storyChapter.tierBadgeEn}
                      </span>
                    </div>
                    <h2 className="text-base font-black leading-tight break-words" style={{ color: 'var(--ink)' }}>
                      {isArabic ? storyChapter.cityAr : storyChapter.cityEn}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setLevelMapOpen(true)}
                  aria-label={isArabic ? 'خريطة المستويات' : 'Level Map'}
                  className="min-h-[46px] min-w-[46px] px-2.5 py-1.5 rounded-2xl text-xs font-black border flex items-center justify-center cursor-pointer active:scale-[0.98] transition shrink-0"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--accent)',
                  }}
                >
                  <Map size={18} />
                </button>
              </div>

              {/* Live NPC Mission Briefing */}
              <div
                className="rounded-2xl px-3 py-2 border flex items-center gap-2.5"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
              >
                <span aria-hidden="true" className="text-xl leading-none shrink-0">
                  {storyChapter.npcEmoji}
                </span>
                <div className="min-w-0 text-xs leading-snug">
                  <span className="font-black" style={{ color: 'var(--gold)' }}>
                    {isArabic ? `${storyChapter.npcRoleAr}: ` : `${storyChapter.npcRoleEn}: `}
                  </span>
                  <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                    {isArabic ? storyChapter.missionAr : storyChapter.missionEn}
                  </span>
                </div>
              </div>
            </>
          );
        })()}

        {/* Element 1: Primary "ابدأ المهمة الآن ⚔️" CTA + OR Fresh Level Generator */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="path-continue-lesson-btn"
            onClick={handleLaunchActiveLesson}
            className="w-full min-h-[54px] px-4 py-3 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer transition active:scale-[0.98] tb-btn-3d tb-btn-emerald"
          >
            <Play size={18} className="fill-current shrink-0" />
            <span>
              {hasCompletedAny
                ? isArabic
                  ? 'كمّل المهمة الآن'
                  : 'Continue Mission'
                : isArabic
                  ? 'ابدأ المهمة الآن'
                  : 'Start Mission'}
            </span>
          </button>
          <button
            type="button"
            data-testid="or-generate-level-btn"
            onClick={handleGenerateOrLevel}
            className="w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 font-black text-sm flex items-center justify-center gap-2 cursor-pointer tb-pressable"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
          >
            <span>🎲 {isArabic ? 'ولّد مستوى جديد' : 'Generate Fresh Level'}</span>
          </button>
        </div>

        {/* Element 2: Single Clean "أدوات وممارسة" Drawer Trigger */}
        <button
          type="button"
          data-testid="path-tools-drawer-btn"
          onClick={() => setToolsDrawerOpen(true)}
          className="w-full min-h-[50px] px-4 py-2.5 rounded-2xl border font-bold text-sm flex items-center justify-between gap-2 cursor-pointer transition active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          <span className="flex items-center gap-2">
            <Wrench size={16} className="text-cyan-400 shrink-0" />
            <span>{isArabic ? 'أدوات وممارسة' : 'Practice & Tools'}</span>
          </span>
          <span className="text-xs font-bold text-slate-400">
            {isArabic ? 'مترجم · قاموس · تحديات' : 'Translator · Dict · Drills'}
          </span>
        </button>

        {/* Prominent Interactive Story Mode Entry Card ("وضع القصة التفاعلي") */}
        {onOpenStory && (() => {
          const storyLang = resolveStoryLanguage(targetLang);
          const storyCity = STORY_CITY_META[storyLang];
          const storyDone = getCompletedCountForLanguage(storyLang, loadStoryProgress());
          return (
            <button
              type="button"
              data-testid="path-open-story-btn"
              onClick={onOpenStory}
              className={`w-full min-h-[72px] p-4 rounded-3xl border bg-gradient-to-l ${storyCity.accentGradient} border-amber-400/40 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition shadow-lg shadow-amber-500/10`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-2xl shrink-0">
                  🎬
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm sm:text-base font-black text-[#F8FAFC]">
                      {isArabic ? 'وضع القصة التفاعلي' : 'Interactive Story Mode'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400/20 border border-amber-400/40 text-amber-200">
                      {storyCity.flag} {isArabic ? storyCity.cityAr : storyCity.cityTarget} · {storyDone}/6
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-300 truncate mt-0.5">
                    {isArabic
                      ? `رحلة المسافر في ${storyCity.cityAr} (A0 - C1) · اضغط على أي كلمة`
                      : `Traveler’s Journey in ${storyCity.cityTarget} (A0 - C1)`}
                  </p>
                </div>
              </div>

              <span className="min-h-[40px] px-3.5 rounded-xl bg-amber-400 text-[#0B1120] font-black text-xs flex items-center justify-center shrink-0">
                {isArabic ? 'ابدأ الرحلة' : 'Play'}
              </span>
            </button>
          );
        })()}

        {/* Collapsible Level Skill Radar (Pro Mode only) */}
        {uiMode === 'pro' && (
          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={() => setStatsExpanded((v) => !v)}
              className="w-full min-h-[48px] px-3.5 py-2 flex items-center justify-between text-xs font-black cursor-pointer"
              style={{ backgroundColor: 'var(--bg)', color: 'var(--accent)' }}
            >
              <span>📊 {isArabic ? 'خريطة المهارات وتحديد المستوى' : 'Skill Map & Placement'}</span>
              <span>{statsExpanded ? '▴' : '▾'}</span>
            </button>
            {statsExpanded && (
              <div className="p-3.5 space-y-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <SkillRadar branchData={levelSkillNodes} isArabic={isArabic} />
                <div className="flex flex-wrap gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setCanDoOpen(true)}
                    className="min-h-[48px] px-3 py-1.5 text-xs font-bold rounded-xl border cursor-pointer"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                  >
                    {isArabic ? 'أقدر أعمل إيه؟' : 'Can-Do'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlacementOpen(true)}
                    className="min-h-[48px] px-3 py-1.5 text-xs font-bold rounded-xl border cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                  >
                    {isArabic ? 'تحديد المستوى' : 'Placement Test'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Phase Selector Pills (clean wrapping pills — zero horizontal scrollbar or text clipping) */}
      {currentLevelNode.phases.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {currentLevelNode.phases.map((phase) => {
            const isSelected = phase.id === selectedPhaseId;
            const rawTitle = isArabic ? phase.titleAr : phase.titleEn;
            const displayTitle = rawTitle.startsWith(phase.id) ? rawTitle : `${phase.id} · ${rawTitle}`;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => setSelectedPhaseId(phase.id)}
                className="min-h-[48px] px-3 py-2 rounded-2xl text-xs font-black border cursor-pointer transition text-start leading-snug"
                style={
                  isSelected
                    ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                      borderColor: 'var(--accent)',
                    }
                    : {
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                      borderColor: 'var(--border)',
                    }
                }
              >
                {displayTitle}
              </button>
            );
          })}
        </div>
      )}

      {/* ============================================================
          CANDY CRUSH WINDING S-CURVE SVG JOURNEY MAP (Levels 1 -> 10)
          ============================================================ */}
      <section
        aria-label={isArabic ? 'خريطة الرحلة التفاعلية' : 'Interactive Journey Map'}
        className="tb-card-surface relative rounded-[20px] border px-2 py-4"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          overflow: 'visible',
        }}
      >
        {/* 3-Biome Eye-Soothing Theme-Adaptive SVG Backdrop */}
        <JourneyBiomeBackdrop totalHeight={totalHeight} />

        {/* Dismissible 1-sentence floating coach bubble for first-time learners */}
        {!hasCompletedAny && !coachDismissed && (
          <div
            role="status"
            className="relative z-10 mx-2 mb-2 px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-xs font-black"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            }}
          >
            <span>
              💡{' '}
              {isArabic
                ? 'اضغط على المرحلة 1 لبدء أول تحدي!'
                : 'Tap Level 1 to start your first challenge!'}
            </span>
            <button
              type="button"
              onClick={dismissCoach}
              aria-label={isArabic ? 'إخفاء التلميح' : 'Dismiss tip'}
              className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl cursor-pointer shrink-0"
              style={{ color: 'var(--ink-muted)' }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Winding Road Canvas */}
        <div
          className="relative w-full mx-auto"
          style={{ height: `${totalHeight}px`, overflow: 'visible' }}
        >
          {/* SVG Winding S-Curve Road */}
          <svg
            viewBox={`0 0 360 ${totalHeight}`}
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ overflow: 'visible' }}
            aria-hidden="true"
          >
            {/* Road outer track */}
            {svgPathD && (
              <path
                d={svgPathD}
                fill="none"
                stroke="var(--border)"
                strokeWidth="16"
                strokeLinecap="round"
              />
            )}
            {/* Road inner dashed lane */}
            {svgPathD && (
              <path
                d={svgPathD}
                fill="none"
                stroke="var(--bg)"
                strokeWidth="6"
                strokeDasharray="10 10"
                strokeLinecap="round"
              />
            )}
            {/* Completed progress path */}
            {completedPathD && (
              <path
                d={completedPathD}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="10"
                strokeLinecap="round"
              />
            )}
          </svg>

          {/* Interactive Stepped Nodes & Milestone Chests */}
          {mapItems.map((item) => {
            if (item.kind === 'chest') {
              const tierLabel =
                item.tier === 'wooden'
                  ? isArabic
                    ? 'صندوق خشبي'
                    : 'Wooden Chest'
                  : item.tier === 'silver'
                    ? isArabic
                      ? 'صندوق فضي'
                      : 'Silver Chest'
                    : item.tier === 'golden'
                      ? isArabic
                        ? 'صندوق ذهبي'
                        : 'Golden Chest'
                      : isArabic
                        ? 'صندوق التاج'
                        : 'Crown Chest';

              return (
                <div
                  key={item.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  style={{
                    left: `${item.xPct}%`,
                    top: `${item.yPx}px`,
                    overflow: 'visible',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.unlocked) {
                        onToast?.(
                          isArabic
                            ? `🔒 أكمل المرحلة ${item.unlockAfterLessonIndex} لفتح ${tierLabel}`
                            : `🔒 Complete Level ${item.unlockAfterLessonIndex} to unlock ${tierLabel}`
                        );
                        return;
                      }
                      if (item.opened) {
                        onToast?.(isArabic ? '✅ تم فتح هذا الصندوق بالفعل' : '✅ Chest already claimed');
                        return;
                      }
                      setActiveChest({ id: item.id, tier: item.tier });
                    }}
                    aria-label={tierLabel}
                    className={`relative min-h-[60px] min-w-[60px] w-[62px] h-[62px] rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition active:scale-95 ${item.unlocked && !item.opened ? 'tb-active-node-glow' : ''
                      }`}
                    style={{
                      backgroundColor: item.opened
                        ? 'var(--bg)'
                        : item.unlocked
                          ? 'var(--gold)'
                          : 'var(--surface)',
                      borderColor: item.opened
                        ? 'var(--border)'
                        : item.unlocked
                          ? 'var(--gold)'
                          : 'var(--border)',
                      color: item.unlocked && !item.opened ? 'var(--gold-ink)' : 'var(--ink-muted)',
                      opacity: item.opened ? 0.65 : 1,
                    }}
                  >
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {item.opened ? '📭' : '🎁'}
                    </span>
                  </button>
                  <span
                    className="mt-1 px-2 py-0.5 rounded-full text-[10px] font-black border text-center max-w-[136px] break-words leading-snug"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: item.unlocked && !item.opened ? 'var(--gold)' : 'var(--border)',
                      color: 'var(--ink)',
                    }}
                  >
                    {item.opened ? (isArabic ? 'تم الفتح ✓' : 'Claimed ✓') : tierLabel}
                  </span>
                </div>
              );
            }

            // Lesson Node
            const isCompleted = state.completedLessonIds.includes(item.lesson.id);
            const isMasteredViaPlacement =
              !isCompleted && orCalibration.masteredSet.has(item.lesson.id);
            const isActive = nextLessonToPlay?.id === item.lesson.id;
            const calibratedStatus = orCalibration.statusById.get(item.lesson.id);
            const isUnstartedFuture =
              calibratedStatus === 'locked' ||
              (!isCompleted && !isMasteredViaPlacement && !isActive && item.index > 1);
            const recordedStars = economy.levelStars[item.lesson.id] || 0;
            const displayStars: StarRating = (
              recordedStars > 0 ? recordedStars : isCompleted || isMasteredViaPlacement ? 1 : 0
            ) as StarRating;

            return (
              <div
                key={item.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                style={{
                  left: `${item.xPct}%`,
                  top: `${item.yPx}px`,
                  overflow: 'visible',
                  zIndex: isActive ? 20 : 10,
                }}
              >
                {/* Active "You are here" pill */}
                {isActive && (
                  <div
                    className="mb-1 px-2.5 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap border"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                      borderColor: 'var(--accent)',
                    }}
                  >
                    📍 {isArabic ? 'أنت هنا الآن' : 'You are here'}
                  </div>
                )}

                {/* Golden Fast-Forward Placement Badge */}
                {isMasteredViaPlacement && !isActive && (
                  <div
                    data-testid={`node-fastforward-${item.index}`}
                    className="mb-1 px-2.5 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap border flex items-center gap-1"
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.2)',
                      color: '#FBBF24',
                      borderColor: '#F59E0B',
                    }}
                  >
                    <FastForward size={11} />
                    <span>{isArabic ? 'تم التجاوز' : 'Fast-Forwarded'}</span>
                  </div>
                )}

                {/* Boss Gate Marker */}
                {item.isBoss && !isActive && !isMasteredViaPlacement && (
                  <div
                    className="mb-0.5 px-2 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap border"
                    style={{
                      backgroundColor: 'var(--gold)',
                      color: 'var(--gold-ink)',
                      borderColor: 'var(--gold)',
                    }}
                  >
                    ⚔️ {isArabic ? 'بوابة الزعيم' : 'Boss Gate'}
                  </div>
                )}

                {/* 0-3 Star Arc */}
                <StarArc stars={displayStars} />

                {/* Circular Level Node Button (min 48px touch target, preset-aware, overflow: visible) */}
                <button
                  type="button"
                  onClick={() => onSelectLesson({ ...item.lesson, isBossGate: item.isBoss })}
                  aria-label={`${isArabic ? 'المرحلة' : 'Level'} ${item.index}: ${isArabic ? item.lesson.titleAr : item.lesson.titleEn
                    }`}
                  className={`relative rounded-full border-[3px] flex flex-col items-center justify-center font-black cursor-pointer tb-node-press ${isActive ? 'tb-active-node-glow animate-anticipate' : ''
                    }`}
                  style={{
                    width: `${classicNodePx}px`,
                    height: `${classicNodePx}px`,
                    minWidth: '48px',
                    minHeight: '48px',
                    overflow: 'visible',
                    backgroundColor: isActive
                      ? 'var(--accent)'
                      : isMasteredViaPlacement
                        ? 'rgba(245, 158, 11, 0.18)'
                        : isCompleted
                          ? 'var(--surface)'
                          : item.isBoss
                            ? 'var(--surface)'
                            : 'var(--bg)',
                    borderColor: isActive
                      ? 'var(--accent)'
                      : isMasteredViaPlacement
                        ? 'var(--gold)'
                        : isCompleted
                          ? 'var(--accent)'
                          : item.isBoss
                            ? 'var(--gold)'
                            : 'var(--border)',
                    color: isActive ? 'var(--accent-ink)' : 'var(--ink)',
                  }}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="tb-beacon-ring absolute -inset-2 rounded-full border-2 pointer-events-none"
                      style={{ borderColor: 'var(--accent)' }}
                    />
                  )}
                  <span className="text-lg leading-none">
                    {item.isBoss ? '⚔️' : isMasteredViaPlacement ? <CheckCircle size={22} style={{ color: '#FBBF24' }} /> : isCompleted ? <CheckCircle size={22} style={{ color: isActive ? 'var(--accent-ink)' : 'var(--accent)' }} /> : isUnstartedFuture ? '🔒' : item.index}
                  </span>
                  <span className="text-[10px] font-black leading-none mt-0.5">
                    {isArabic ? `م${item.index}` : `L${item.index}`}
                  </span>
                </button>

                {/* Lesson Title Pill */}
                <div
                  className="mt-1 px-2.5 py-0.5 rounded-xl border text-[11px] font-bold text-center max-w-[144px] leading-snug"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: isActive ? 'var(--accent)' : 'var(--border)',
                    color: 'var(--ink)',
                  }}
                >
                  <span className="break-words">
                    {isArabic ? item.lesson.titleAr : item.lesson.titleEn}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </>
      )}
      </div>

      {/* Practice & Tools Bottom Drawer — houses secondary modes without cluttering Home */}
      {toolsDrawerOpen && (
        <div
          data-testid="path-tools-drawer-modal"
          role="dialog"
          aria-modal="true"
          aria-label={isArabic ? 'أدوات وممارسة' : 'Practice & Tools'}
          className="tb-modal-backdrop fixed inset-0 z-[220] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
          onClick={() => setToolsDrawerOpen(false)}
        >
          <div
            className="tb-android-sheet w-full max-w-md rounded-3xl border p-5 pb-safe space-y-3.5 shadow-2xl text-start"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-2">
                <Wrench size={20} style={{ color: 'var(--fever)' }} className="shrink-0" />
                <h3 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
                  {isArabic ? 'أدوات وممارسة' : 'Practice & Tools'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setToolsDrawerOpen(false)}
                aria-label={isArabic ? 'إغلاق' : 'Close'}
                className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer tb-pressable"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {onOpenLiveTranslator && (
                <button
                  type="button"
                  onClick={() => { setToolsDrawerOpen(false); onOpenLiveTranslator(); }}
                  className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-1 cursor-pointer active:scale-[0.98] transition"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <span>🎙️ {isArabic ? 'المترجم الفوري' : 'Live Translator'}</span>
                </button>
              )}
              {onOpenTravelSprint && (
                <button
                  type="button"
                  data-testid="path-travel-sprint-btn"
                  onClick={() => { setToolsDrawerOpen(false); onOpenTravelSprint(); }}
                  className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-0.5 cursor-pointer active:scale-[0.98] transition"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--fever)', color: 'var(--ink)' }}
                >
                  <span>✈️ {isArabic ? 'تحدي السفر 21 يوم' : 'Travel Sprint'}</span>
                  <span className="text-[11px]" style={{ color: 'var(--fever)' }}>{travelReadinessPct}%</span>
                </button>
              )}
              {onOpenLightningBlitz && (
                <button
                  type="button"
                  onClick={() => { setToolsDrawerOpen(false); onOpenLightningBlitz(); }}
                  className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-1 cursor-pointer active:scale-[0.98] transition"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
                >
                  <span>⚡ {isArabic ? 'تحدي 60 ثانية' : '60s Blitz'}</span>
                </button>
              )}
              {onOpenWordBank && (
                <button
                  type="button"
                  onClick={() => { setToolsDrawerOpen(false); onOpenWordBank(); }}
                  className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-0.5 cursor-pointer active:scale-[0.98] transition"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
                >
                  <span>🔖 {isArabic ? 'بنك الكلمات' : 'Word Bank'}</span>
                  <span className="text-[11px]" style={{ color: 'var(--accent)' }}>{wordBankCount} {isArabic ? 'كلمة' : 'words'}</span>
                </button>
              )}
              {onOpenLeaderboard && !state.isUnder13 && !isChildProfile() && (
                <button
                  type="button"
                  onClick={() => { setToolsDrawerOpen(false); onOpenLeaderboard(); }}
                  className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-1 cursor-pointer active:scale-[0.98] transition"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <span>🏆 {isArabic ? 'لوحة الصدارة' : 'Leaderboard'}</span>
                </button>
              )}
              {onOpenDictionary && (
                <button
                  type="button"
                  onClick={() => { setToolsDrawerOpen(false); onOpenDictionary(); }}
                  className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-1 cursor-pointer active:scale-[0.98] transition"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <span>📖 {isArabic ? 'القاموس الناطق' : 'Dictionary'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => { setToolsDrawerOpen(false); setPlacementOpen(true); }}
                className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-1 cursor-pointer active:scale-[0.98] transition"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <span>🎯 {isArabic ? 'تحديد المستوى' : '60s Level Test'}</span>
              </button>
              <button
                type="button"
                onClick={() => { setToolsDrawerOpen(false); setNameForgeOpen(true); }}
                className="min-h-[60px] p-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-start justify-center gap-1 cursor-pointer active:scale-[0.98] transition"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <span>✨ {nameForgeBtnLabel}</span>
              </button>
              {learnerTrack === 'teacher' && onOpenTeacherMode && (
                <button
                  type="button"
                  onClick={() => { setToolsDrawerOpen(false); onOpenTeacherMode(); }}
                  className="col-span-2 min-h-[54px] p-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 font-black text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
                >
                  <span>🏫 {isArabic ? 'افتح وضع المعلم' : 'Open Teacher Mode'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NameForge Modal */}
      {nameForgeOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4 pt-safe pb-safe"
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <div className="relative w-full max-w-lg">
            <button
              type="button"
              onClick={() => setNameForgeOpen(false)}
              aria-label={isArabic ? 'إغلاق' : 'Close'}
              className="absolute top-3 end-3 min-h-[48px] min-w-[48px] flex items-center justify-center p-2 rounded-xl bg-stone-800 text-stone-300 hover:text-white z-10 cursor-pointer"
            >
              ✕
            </button>
            <NameForge
              targetLang={targetLang}
              onComplete={() => {
                setNameForgeOpen(false);
                if (onUpdateState) {
                  onUpdateState((prev) => ({ ...prev, xp: prev.xp + 50 }));
                }
              }}
            />
          </div>
        </div>
      )}

      {/* Milestone Chest Modal */}
      <ChestModal
        isOpen={Boolean(activeChest)}
        chestId={activeChest?.id ?? null}
        tier={activeChest?.tier ?? 'wooden'}
        isPro={isPro}
        isArabic={isArabic}
        onClose={() => setActiveChest(null)}
        onClaimed={(reward) => {
          onToast?.(
            isArabic
              ? `🎁 استلمت +${reward.coins} عملة و +${reward.shields} درع!`
              : `🎁 Claimed +${reward.coins} Coins & +${reward.shields} Shields!`
          );
        }}
      />

      {/* Existing Modals */}
      <CanDoPanelModal
        isOpen={canDoOpen}
        onClose={() => setCanDoOpen(false)}
        levelId={activeLevelId}
        state={state}
        onToggleCanDo={handleToggleCanDo}
        isArabic={isArabic}
      />

      <LevelMapViewModal
        isOpen={levelMapOpen}
        onClose={() => setLevelMapOpen(false)}
        state={state}
        targetLang={targetLang}
        onSelectPhase={(phaseId) => setSelectedPhaseId(phaseId)}
        onOpenPlacementTest={() => {
          setLevelMapOpen(false);
          setPlacementOpen(true);
        }}
        onOpenCapstone={(lvl) => {
          setLevelMapOpen(false);
          setCapstoneModalTarget({ levelId: lvl });
        }}
        isArabic={isArabic}
      />

      {placementOpen && (
        <Suspense fallback={null}>
          <PlacementTestModal
            isOpen={placementOpen}
            onClose={() => setPlacementOpen(false)}
            state={state}
            onCompletePlacement={handleCompletePlacement}
            isArabic={isArabic}
          />
        </Suspense>
      )}

      {activeCognitiveLaunch && (
        <CognitiveStageRunner
          key={activeCognitiveLaunch.level.id}
          level={activeCognitiveLaunch.level}
          initialStage={activeCognitiveLaunch.stage}
          hasNextLevel={
            Boolean(
              cognitive.curriculum.find(
                (l) => l.levelNumber === activeCognitiveLaunch.level.levelNumber + 1 && l.status === 'ready'
              )
            )
          }
          isArabic={isArabic}
          onStageCompleted={(stageKey) => {
            const prevRec = getLevelRecord(cognitive.pathState, targetLang, activeCognitiveLaunch.level.id);
            const isReplayStage = prevRec.completedStages.includes(stageKey);
            cognitive.completeStage(activeCognitiveLaunch.level.id, stageKey);
            const stageXp = isReplayStage ? 5 : 15;
            recordGoalActivity('language', 1, { pointsPerUnit: isReplayStage ? 5 : 10 });
            onUpdateState?.((prev) => {
              const withStreak = updateStreakAndShields(prev);
              const nextXp = (withStreak.xp || 0) + stageXp;
              return {
                ...withStreak,
                xp: nextXp,
                weeklyXp: (withStreak.weeklyXp || 0) + stageXp,
                overallLevel: Math.max(withStreak.overallLevel || 1, calculatePlayerLevel(nextXp)),
                streak: Math.max(1, withStreak.streak || 0),
              };
            });
          }}
          onLevelPassed={({ starsEarned, xpEarned, coinsEarned }) => {
            const prevRec = getLevelRecord(cognitive.pathState, targetLang, activeCognitiveLaunch.level.id);
            const isReplayLevel = prevRec.stars >= 1;
            const completedLevelId = activeCognitiveLaunch.level.id;
            const nextUnlockedLevel = Math.min(10, activeCognitiveLaunch.level.levelNumber + 1);
            onUpdateState?.((prev) => {
              const withStreak = updateStreakAndShields(prev);
              const nextXp = (withStreak.xp || 0) + xpEarned;
              const nextRank = Math.floor(nextXp / 120) + 1;
              if (!isReplayLevel) {
                setLevelUpCelebration({
                  titleAr: `أتقنت المستوى ${activeCognitiveLaunch.level.levelNumber}!`,
                  titleEn: `Level ${activeCognitiveLaunch.level.levelNumber} Mastered!`,
                  xpEarned,
                  coinsEarned,
                  starsEarned,
                  rank: nextRank,
                });
              }
              return {
                ...withStreak,
                xp: nextXp,
                weeklyXp: (withStreak.weeklyXp || 0) + xpEarned,
                overallLevel: Math.max(withStreak.overallLevel || 1, calculatePlayerLevel(nextXp), nextUnlockedLevel),
                streak: Math.max(1, withStreak.streak || 0),
                completedLessonIds: Array.from(new Set([...(withStreak.completedLessonIds || []), completedLevelId])),
              };
            });
            onToast?.(
              isReplayLevel
                ? isArabic
                  ? `🔁 مراجعة ممتعة! ⭐ ${'★'.repeat(starsEarned)} · +${xpEarned} نقطة`
                  : `🔁 Practice replay! ⭐ ${starsEarned} Stars · +${xpEarned} XP`
                : isArabic
                  ? `⭐ ${'★'.repeat(starsEarned)} · +${xpEarned} نقطة · +${coinsEarned} 🪙`
                  : `⭐ ${starsEarned} Stars · +${xpEarned} XP · +${coinsEarned} 🪙`
            );
          }}
          onAdvanceNextLevel={() => {
            const nextLvl = cognitive.curriculum.find(
              (l) => l.levelNumber === activeCognitiveLaunch.level.levelNumber + 1 && l.status === 'ready'
            );
            if (nextLvl) {
              setActiveCognitiveLaunch({ level: nextLvl, stage: 'mental_model' });
            } else {
              setActiveCognitiveLaunch(null);
            }
          }}
          onClose={() => setActiveCognitiveLaunch(null)}
        />
      )}

      {levelUpCelebration && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="level-up-celebration-modal"
          className="fixed inset-0 z-[240] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLevelUpCelebration(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border-2 p-6 text-center space-y-4 tb-celebrate-pop shadow-2xl"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center">
              <AmrGuide
                mood={levelUpCelebration.starsEarned >= 3 ? 'celebrate' : 'proud'}
                isArabic={isArabic}
                size={112}
              />
            </div>
            <div className="space-y-1">
              <span
                className="inline-block px-3 py-1 rounded-full text-xs font-black"
                style={{ backgroundColor: 'var(--fever-soft)', color: 'var(--fever)' }}
              >
                {isArabic ? `🏅 الرتبة ${levelUpCelebration.rank}` : `🏅 Rank ${levelUpCelebration.rank}`}
              </span>
              <h3 className="text-xl font-black" style={{ color: 'var(--ink)' }}>
                {isArabic ? levelUpCelebration.titleAr : levelUpCelebration.titleEn}
              </h3>
              <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? `كسبت +${levelUpCelebration.xpEarned} نقطة و +${levelUpCelebration.coinsEarned} عملة!`
                  : `You earned +${levelUpCelebration.xpEarned} XP & +${levelUpCelebration.coinsEarned} coins!`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLevelUpCelebration(null)}
              className="w-full min-h-[52px] rounded-2xl font-black text-base tb-btn-3d tb-btn-emerald cursor-pointer"
            >
              {isArabic ? 'كمّل للخطوة الجاية ✨' : 'Keep Going ✨'}
            </button>
          </div>
        </div>
      )}

      {capstoneModalTarget && (
        <CapstoneRunnerModal
          isOpen={!!capstoneModalTarget}
          onClose={() => setCapstoneModalTarget(null)}
          levelId={capstoneModalTarget.levelId}
          phaseId={capstoneModalTarget.phaseId}
          state={state}
          onCompleteCapstone={handleCompleteCapstone}
          isArabic={isArabic}
        />
      )}
    </div>
  );
}

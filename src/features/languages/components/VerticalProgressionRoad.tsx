// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Blocks,
  BookOpen,
  Check,
  Crown,
  FastForward,
  Flame,
  Loader2,
  Lock,
  MapPin,
  Mic,
  Play,
  Share2,
  Shuffle,
  Sprout,
  Star,
  Swords,
  Trophy,
} from 'lucide-react';
import { renderBidiText } from '../../../utils/bidiText';
import {
  STAGE_ORDER,
  getBandCompletedCount,
  getLanguageBandCurriculum,
  getLevelRecord,
  isBandUnlocked,
  isLevelUnlocked,
} from '../engine/cognitiveEngine';
import {
  CEFR_BAND_DEFINITIONS,
  LEVELS_PER_BAND,
  TOTAL_CEFR_LEVELS,
  getBandDefinition,
  getCefrBandForLevelNumber,
  type CefrBandDefinition,
} from '../engine/cefrLevelSynthesizer';
import type {
  CefrBandKey,
  CognitiveLevelDefinition,
  CognitivePathState,
  CognitiveStageKey,
} from '../engine/types';
import { RELEASE_FLAGS } from '../../../config/releaseFlags';
import { haptics } from '../../../utils/haptics';
import { soundFX } from '../../../utils/soundFX';
import { useUiPreset, type UiPreset } from '../../../utils/uiMode';
import { BandJumpTestModal } from './BandJumpTestModal';
import { shareAchievementCard } from '../../../utils/shareAchievementCard';
import { consumeBandJumpToken, useEconomy } from '../../gamification/economy';

export interface VerticalProgressionRoadProps {
  lang: string;
  /** Optional pre-loaded curriculum slice; when omitted, levels are lazily hydrated per active band */
  curriculum?: readonly CognitiveLevelDefinition[];
  /** Lazy band loader (preferred for 100-level performance) */
  getBandLevels?: (band: CefrBandKey) => readonly CognitiveLevelDefinition[];
  packReady?: boolean;
  totalLevels?: number;
  pathState: CognitivePathState;
  activeLevelNumber: number;
  xp?: number;
  streak?: number;
  isArabic: boolean;
  onLaunchLevel: (level: CognitiveLevelDefinition, startStage: CognitiveStageKey) => void;
  onUnlockBand?: (band: CefrBandKey) => void;
  onGenerateFreshLevel?: () => void;
  onOpenFlashcards?: () => void;
  onOpenWordBank?: () => void;
  onOpenPronunciation?: () => void;
  onOpenVoice?: () => void;
  onOpenStory?: () => void;
  onOpenBubbleArcade?: () => void;
  onOpenLightningBlitz?: () => void;
  onOpenLiveTranslator?: () => void;
  onOpenChess?: () => void;
  onOpenTravelSprint?: () => void;
  onOpenExam?: () => void;
  onToast?: (msg: string) => void;
}

type TimelineNode =
  | {
      kind: 'lesson';
      id: string;
      level: CognitiveLevelDefinition;
      unlocked: boolean;
      completed: boolean;
      isCurrent: boolean;
      stars: number;
      completedStages: CognitiveStageKey[];
      nextStage: CognitiveStageKey;
    }
  | {
      kind: 'practice';
      id: string;
      anchorLevel: CognitiveLevelDefinition;
      unlocked: boolean;
      completed: boolean;
      variant: 'bubbles' | 'translator';
      emoji: string;
      xpReward: number;
      titleAr: string;
      titleEn: string;
    }
  | {
      kind: 'boss';
      id: string;
      anchorLevel: CognitiveLevelDefinition;
      unlocked: boolean;
      completed: boolean;
      variant: 'blitz' | 'story' | 'chess' | 'final';
      emoji: string;
      xpReward: number;
      titleAr: string;
      titleEn: string;
    };

const STAGE_GUIDE_LABELS: Record<CognitiveStageKey, { num: number; ar: string; en: string }> = {
  mental_model: { num: 1, ar: 'الفهم', en: 'Understand' },
  micro_pattern: { num: 2, ar: 'التدريب', en: 'Practice' },
  living_context: { num: 3, ar: 'الموقف', en: 'Real Scene' },
  boss_recall: { num: 4, ar: 'الاختبار', en: 'Boss Check' },
};

function getNextUnlockGoal(completedCount: number, activeLevelNumber: number, isArabic: boolean): {
  title: string;
  progressText: string;
  pct: number;
} {
  if (completedCount === 0) {
    return {
      title: isArabic
        ? `أكمل المستوى ${activeLevelNumber} لفتح المستوى ${activeLevelNumber + 1} (+50 عملة)`
        : `Finish Level ${activeLevelNumber} to unlock Level ${activeLevelNumber + 1} (+50 coins)`,
      progressText: '0/1',
      pct: 8,
    };
  }
  const milestones: Array<{ target: number; ar: string; en: string }> = [
    { target: 3, ar: 'فتح قسم محو الأمية وعلوم+', en: 'Unlock Literacy & Science+' },
    { target: 10, ar: 'فتح تحدي فقاعات الكلمات (مستوى 10)', en: 'Unlock Word Bubbles (Level 10)' },
    { target: 20, ar: 'التخرج من المرحلة 1 وفتح المرحلة 2', en: 'Graduate Band 1 & unlock Band 2' },
    { target: 30, ar: 'فتح تحدي 60 ثانية (مستوى 30)', en: 'Unlock 60-Second Blitz (Level 30)' },
    { target: 40, ar: 'فتح المرحلة 3 (المتوسط)', en: 'Unlock Band 3 (Intermediate)' },
    { target: 50, ar: 'فتح القصة التفاعلية (مستوى 50)', en: 'Unlock Interactive Story (Level 50)' },
    { target: 60, ar: 'فتح المرحلة 4 (فوق المتوسط)', en: 'Unlock Band 4 (Upper-Mid)' },
    { target: 70, ar: 'فتح مترجم السفر (مستوى 70)', en: 'Unlock Travel Translator (Level 70)' },
    { target: 80, ar: 'فتح المرحلة 5 (المتقدم)', en: 'Unlock Band 5 (Advanced)' },
    { target: 90, ar: 'فتح مدرب الشطرنج اللغوي (مستوى 90)', en: 'Unlock Chess Trainer (Level 90)' },
    { target: TOTAL_CEFR_LEVELS, ar: 'تحدي الإتقان النهائي (مستوى 100)', en: 'Final Mastery Boss (Level 100)' },
  ];

  const next = milestones.find((m) => completedCount < m.target);
  if (!next) {
    return {
      title: isArabic ? 'أتممت المسار بالكامل — راجع أي مستوى بحرية!' : 'Full path mastered — review any level freely!',
      progressText: `${TOTAL_CEFR_LEVELS}/${TOTAL_CEFR_LEVELS}`,
      pct: 100,
    };
  }
  const remaining = Math.max(1, next.target - completedCount);
  const pct = Math.min(100, Math.max(6, Math.round((completedCount / next.target) * 100)));
  return {
    title: isArabic
      ? `باقي ${remaining} ${remaining === 1 ? 'مستوى' : 'مستويات'}: ${next.ar}`
      : `${remaining} more ${remaining === 1 ? 'level' : 'levels'}: ${next.en}`,
    progressText: `${completedCount}/${next.target}`,
    pct,
  };
}

const S_CURVE_PATTERN = [0, 1, 0, -1] as const;

interface PresetMetrics {
  offsetPct: number;
  nodePx: number;
  bossPx: number;
  connectorH: number;
  labelClass: string;
  subLabelClass: string;
  ctaMinH: string;
  iconSize: number;
  bossIconSize: number;
}

const PRESET_METRICS: Record<UiPreset, PresetMetrics> = {
  beginner_big: {
    offsetPct: 8,
    nodePx: 80,
    bossPx: 86,
    connectorH: 44,
    labelClass: 'text-[15px]',
    subLabelClass: 'text-xs',
    ctaMinH: 'min-h-[56px]',
    iconSize: 28,
    bossIconSize: 32,
  },
  standard: {
    offsetPct: 10,
    nodePx: 68,
    bossPx: 74,
    connectorH: 36,
    labelClass: 'text-sm',
    subLabelClass: 'text-[11px]',
    ctaMinH: 'min-h-[50px]',
    iconSize: 24,
    bossIconSize: 28,
  },
  pro_compact: {
    offsetPct: 9,
    nodePx: 56,
    bossPx: 60,
    connectorH: 28,
    labelClass: 'text-xs',
    subLabelClass: 'text-[10px]',
    ctaMinH: 'min-h-[48px]',
    iconSize: 20,
    bossIconSize: 24,
  },
};

function BandProgressRing({
  completed,
  total,
  accentColor,
  locked,
}: {
  completed: number;
  total: number;
  accentColor: string;
  locked: boolean;
}) {
  const radius = 6;
  const circumference = 2 * Math.PI * radius;
  const pct = total > 0 ? Math.min(1, completed / total) : 0;
  const dashOffset = circumference * (1 - pct);

  if (locked) {
    return (
      <span
        className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)' }}
        aria-hidden="true"
      >
        <Lock size={10} strokeWidth={2.5} />
      </span>
    );
  }

  return (
    <svg width="15" height="15" viewBox="0 0 16 16" className="shrink-0 -rotate-90" aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth="2.2"
      />
      {pct > 0 && (
        <circle
          cx="8"
          cy="8"
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      )}
    </svg>
  );
}

export const VerticalProgressionRoad: React.FC<VerticalProgressionRoadProps> = ({
  lang,
  curriculum,
  getBandLevels,
  packReady = true,
  totalLevels = TOTAL_CEFR_LEVELS,
  pathState,
  activeLevelNumber,
  xp = 0,
  streak = 0,
  isArabic,
  onLaunchLevel,
  onUnlockBand,
  onGenerateFreshLevel,
  onOpenFlashcards,
  onOpenWordBank,
  onOpenVoice,
  onOpenStory,
  onOpenBubbleArcade,
  onOpenLightningBlitz,
  onOpenLiveTranslator,
  onOpenChess,
  onOpenTravelSprint,
  onOpenExam,
  onToast,
}) => {
  const [uiPreset] = useUiPreset();
  const { economy } = useEconomy();
  const metrics = PRESET_METRICS[uiPreset];
  const activeBandKey = getCefrBandForLevelNumber(activeLevelNumber);

  const [selectedBandKey, setSelectedBandKey] = useState<CefrBandKey>(activeBandKey);
  const [jumpModalBand, setJumpModalBand] = useState<CefrBandDefinition | null>(null);
  const tabButtonRefs = useRef<Partial<Record<CefrBandKey, HTMLButtonElement | null>>>({});

  // Sync selected band when switching target language
  const prevLangRef = useRef(lang);
  useEffect(() => {
    if (prevLangRef.current !== lang) {
      prevLangRef.current = lang;
      setSelectedBandKey(getCefrBandForLevelNumber(activeLevelNumber));
    }
  }, [lang, activeLevelNumber]);

  const selectedBand = useMemo(() => getBandDefinition(selectedBandKey), [selectedBandKey]);

  // Lazily load ONLY the selected 20-level band (zero 100-node DOM overhead)
  const selectedBandLevels = useMemo(() => {
    if (!packReady) return [];
    const raw = getBandLevels
      ? getBandLevels(selectedBandKey)
      : curriculum && curriculum.length > 0
        ? curriculum.filter(
            (l) => l.levelNumber >= selectedBand.startLevel && l.levelNumber <= selectedBand.endLevel
          )
        : getLanguageBandCurriculum(lang, selectedBandKey);
    return RELEASE_FLAGS.SHOW_WIP_LANGUAGES ? raw : raw.filter((l) => l.status === 'ready');
  }, [packReady, getBandLevels, selectedBandKey, curriculum, selectedBand, lang]);

  // Lazily retrieve active level metadata from the active band only
  const activeLvl = useMemo(() => {
    if (!packReady) return null;
    const activeBandLevels =
      selectedBandKey === activeBandKey
        ? selectedBandLevels
        : getBandLevels
          ? getBandLevels(activeBandKey)
          : getLanguageBandCurriculum(lang, activeBandKey);
    return (
      activeBandLevels.find((l) => l.levelNumber === activeLevelNumber) ||
      activeBandLevels[0] ||
      selectedBandLevels[0] ||
      null
    );
  }, [packReady, selectedBandKey, activeBandKey, selectedBandLevels, getBandLevels, lang, activeLevelNumber]);

  const bandSummaries = useMemo(
    () =>
      CEFR_BAND_DEFINITIONS.map((band) => ({
        band,
        completed: getBandCompletedCount(pathState, lang, band.key),
        total: LEVELS_PER_BAND,
        unlocked: isBandUnlocked(pathState, lang, band.key),
      })),
    [pathState, lang]
  );

  const completedLevelsCount = useMemo(
    () => bandSummaries.reduce((sum, b) => sum + b.completed, 0),
    [bandSummaries]
  );

  const selectedBandSummary = useMemo(
    () => bandSummaries.find((s) => s.band.key === selectedBandKey) || bandSummaries[0],
    [bandSummaries, selectedBandKey]
  );

  const playerRank = Math.floor(xp / 120) + 1;
  const rankProgressPct = xp === 0 ? 0 : Math.min(100, Math.round(((xp % 120) / 120) * 100));
  const stageMilestones = [
    { id: 'm1', minDone: 1, Icon: Sprout, ar: 'أول خطوة', en: 'First Step' },
    { id: 'm2', minDone: 20, Icon: Blocks, ar: 'خريج A1', en: 'A1 Done' },
    { id: 'm3', minDone: 40, Icon: Mic, ar: 'متحدث A2', en: 'A2 Done' },
    { id: 'm4', minDone: 80, Icon: Crown, ar: 'بطل اللغة', en: 'Master' },
  ];

  const prevCompletedRef = useRef<number>(completedLevelsCount);
  const activeNodeRef = useRef<HTMLDivElement | null>(null);
  const [recentlyUnlockedLevel, setRecentlyUnlockedLevel] = useState<number | null>(null);

  useEffect(() => {
    if (completedLevelsCount > prevCompletedRef.current) {
      setRecentlyUnlockedLevel(activeLevelNumber);
      setSelectedBandKey(getCefrBandForLevelNumber(activeLevelNumber));
      const scrollTimer = window.setTimeout(() => {
        activeNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 220);
      const clearTimer = window.setTimeout(() => setRecentlyUnlockedLevel(null), 1600);
      prevCompletedRef.current = completedLevelsCount;
      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(clearTimer);
      };
    }
    prevCompletedRef.current = completedLevelsCount;
  }, [completedLevelsCount, activeLevelNumber]);

  const handleSelectBand = (bandKey: CefrBandKey) => {
    haptics.tap();
    soundFX.playChipSelect();
    setSelectedBandKey(bandKey);
    const btn = tabButtonRefs.current[bandKey];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  };

  const handleBandTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const isNext = isArabic ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
    const isPrev = isArabic ? e.key === 'ArrowRight' : e.key === 'ArrowLeft';
    if (!isNext && !isPrev && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    let targetIdx = idx;
    if (isNext) targetIdx = (idx + 1) % CEFR_BAND_DEFINITIONS.length;
    else if (isPrev) targetIdx = (idx - 1 + CEFR_BAND_DEFINITIONS.length) % CEFR_BAND_DEFINITIONS.length;
    else if (e.key === 'Home') targetIdx = 0;
    else if (e.key === 'End') targetIdx = CEFR_BAND_DEFINITIONS.length - 1;
    const nextBand = CEFR_BAND_DEFINITIONS[targetIdx];
    handleSelectBand(nextBand.key);
    tabButtonRefs.current[nextBand.key]?.focus();
  };

  const handleLaunchLesson = (lvl: CognitiveLevelDefinition, nextStage: CognitiveStageKey) => {
    haptics.tap();
    soundFX.playChipSelect();
    onLaunchLevel(lvl, nextStage);
  };

  const [lockedShakeId, setLockedShakeId] = useState<string | null>(null);
  const handleLockedLessonTap = (lvl: CognitiveLevelDefinition) => {
    haptics.gentleNudge();
    setLockedShakeId(lvl.id);
    window.setTimeout(() => setLockedShakeId((cur) => (cur === lvl.id ? null : cur)), 420);
    const prevNum = Math.max(1, lvl.levelNumber - 1);
    onToast?.(
      isArabic
        ? `أكمل المستوى ${prevNum} لفتح المستوى ${lvl.levelNumber}`
        : `Complete Level ${prevNum} to unlock Level ${lvl.levelNumber}`
    );
  };

  // Build ONLY the 20 levels + 1 distributed special milestone for the active band
  const bandTimelineNodes = useMemo<TimelineNode[]>(() => {
    const nodes: TimelineNode[] = [];

    selectedBandLevels.forEach((lvl) => {
      const rec = getLevelRecord(pathState, lang, lvl.id);
      const unlocked = isLevelUnlocked(pathState, lang, lvl, selectedBandLevels);
      const completed = rec.stars >= 1;
      const isCurrent = lvl.levelNumber === activeLevelNumber && lvl.status === 'ready';
      const nextStage =
        STAGE_ORDER.find((s) => !rec.completedStages.includes(s)) || 'mental_model';

      nodes.push({
        kind: 'lesson',
        id: lvl.id,
        level: lvl,
        unlocked,
        completed,
        isCurrent,
        stars: rec.stars,
        completedStages: rec.completedStages,
        nextStage,
      });

      // 5 Integrated Special Milestone Nodes distributed cleanly 1-per-band:
      // A1 -> Word Bubbles (after Lv 10)
      // A2 -> 60s Blitz (after Lv 30)
      // B1 -> Interactive Story (after Lv 50)
      // B2 -> Travel Translator (after Lv 70)
      // C1 -> Chess Language Trainer (after Lv 90) + Final Mastery Boss (after Lv 100)
      if (lvl.levelNumber === 10) {
        nodes.push({
          kind: 'practice',
          id: `milestone-bubbles-${lvl.id}`,
          anchorLevel: lvl,
          unlocked,
          completed,
          variant: 'bubbles',
          emoji: '🫧',
          xpReward: 25,
          titleAr: 'فقاعات الكلمات',
          titleEn: 'Word Bubbles',
        });
      } else if (lvl.levelNumber === 30) {
        nodes.push({
          kind: 'boss',
          id: `milestone-blitz-${lvl.id}`,
          anchorLevel: lvl,
          unlocked,
          completed,
          variant: 'blitz',
          emoji: '⚡',
          xpReward: 40,
          titleAr: 'تحدي ٦٠ ثانية',
          titleEn: '60-Second Blitz',
        });
      } else if (lvl.levelNumber === 50) {
        nodes.push({
          kind: 'boss',
          id: `milestone-story-${lvl.id}`,
          anchorLevel: lvl,
          unlocked,
          completed,
          variant: 'story',
          emoji: '✈️',
          xpReward: 50,
          titleAr: 'القصة التفاعلية',
          titleEn: 'Interactive Story',
        });
      } else if (lvl.levelNumber === 70) {
        nodes.push({
          kind: 'practice',
          id: `milestone-translator-${lvl.id}`,
          anchorLevel: lvl,
          unlocked,
          completed,
          variant: 'translator',
          emoji: '🎙️',
          xpReward: 45,
          titleAr: 'مترجم السفر',
          titleEn: 'Travel Translator',
        });
      } else if (lvl.levelNumber === 90) {
        nodes.push({
          kind: 'boss',
          id: `milestone-chess-${lvl.id}`,
          anchorLevel: lvl,
          unlocked,
          completed,
          variant: 'chess',
          emoji: '♟️',
          xpReward: 60,
          titleAr: 'مدرب الشطرنج اللغوي',
          titleEn: 'Chess Language Trainer',
        });
      } else if (lvl.levelNumber === TOTAL_CEFR_LEVELS) {
        nodes.push({
          kind: 'boss',
          id: `boss-final-${lvl.id}`,
          anchorLevel: lvl,
          unlocked,
          completed,
          variant: 'final',
          emoji: '👑',
          xpReward: 100,
          titleAr: 'تحدي الإتقان النهائي',
          titleEn: 'Final Mastery Boss',
        });
      }
    });

    return nodes;
  }, [selectedBandLevels, pathState, lang, activeLevelNumber]);

  const handleLaunchPractice = (node: Extract<TimelineNode, { kind: 'practice' }>) => {
    if (!node.unlocked) {
      haptics.gentleNudge();
      onToast?.(
        isArabic
          ? `أكمل المستوى ${Math.max(1, node.anchorLevel.levelNumber - 1)} لفتح ${node.titleAr}`
          : `Complete Level ${Math.max(1, node.anchorLevel.levelNumber - 1)} to unlock ${node.titleEn}`
      );
      return;
    }

    haptics.tap();
    soundFX.playChipSelect();

    if (node.variant === 'bubbles') {
      if (onOpenBubbleArcade) return onOpenBubbleArcade();
      if (onOpenFlashcards) return onOpenFlashcards();
      if (onOpenWordBank) return onOpenWordBank();
      return onLaunchLevel(node.anchorLevel, 'micro_pattern');
    }
    if (node.variant === 'translator') {
      if (onOpenLiveTranslator) return onOpenLiveTranslator();
      if (onOpenVoice) return onOpenVoice();
      return onLaunchLevel(node.anchorLevel, 'living_context');
    }
    return onLaunchLevel(node.anchorLevel, 'micro_pattern');
  };

  const handleLaunchBoss = (node: Extract<TimelineNode, { kind: 'boss' }>) => {
    if (!node.unlocked) {
      haptics.gentleNudge();
      onToast?.(
        isArabic
          ? `أكمل المستوى ${Math.max(1, node.anchorLevel.levelNumber - 1)} لفتح ${node.titleAr}`
          : `Complete Level ${Math.max(1, node.anchorLevel.levelNumber - 1)} to unlock ${node.titleEn}`
      );
      return;
    }

    haptics.tap();
    soundFX.playChipSelect();

    if (node.variant === 'blitz') {
      if (onOpenLightningBlitz) return onOpenLightningBlitz();
      return onLaunchLevel(node.anchorLevel, 'boss_recall');
    }
    if (node.variant === 'story') {
      if (onOpenStory) return onOpenStory();
      if (onOpenTravelSprint) return onOpenTravelSprint();
      return onLaunchLevel(node.anchorLevel, 'boss_recall');
    }
    if (node.variant === 'chess') {
      if (onOpenChess) return onOpenChess();
      return onLaunchLevel(node.anchorLevel, 'boss_recall');
    }
    if (onOpenExam) return onOpenExam();
    if (onOpenLightningBlitz) return onOpenLightningBlitz();
    return onLaunchLevel(node.anchorLevel, 'boss_recall');
  };

  if (!packReady || selectedBandLevels.length === 0) {
    return (
      <div
        data-testid="cognitive-pack-loading"
        className="w-full max-w-md mx-auto rounded-3xl border p-6 text-center space-y-2"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        <div className="text-sm font-black inline-flex items-center justify-center gap-2">
          <Loader2 size={16} className="animate-spin" style={{ color: 'var(--accent)' }} />
          <span>{isArabic ? 'جاري تجهيز حزمة اللغة...' : 'Loading language pack...'}</span>
        </div>
        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          {isArabic
            ? 'تُحمَّل الحزمة مرة واحدة وتعمل بعدها أوفلاين بالكامل.'
            : 'Loaded once and cached for full offline learning.'}
        </p>
      </div>
    );
  }

  const toAr = (n: number | string) => String(n);

  const activeLevelRec = activeLvl ? getLevelRecord(pathState, lang, activeLvl.id) : null;
  const activeCompletedStages = activeLevelRec?.completedStages ?? [];
  const activeNextStage: CognitiveStageKey =
    STAGE_ORDER.find((s) => !activeCompletedStages.includes(s)) || 'mental_model';
  const activeNextStageLabel = STAGE_GUIDE_LABELS[activeNextStage];
  const activeStagesDoneCount = activeCompletedStages.length;
  const nextUnlockGoal = getNextUnlockGoal(completedLevelsCount, activeLevelNumber, isArabic);

  const ctaLabel = (() => {
    if (activeStagesDoneCount === 0) {
      return isArabic
        ? `ابدأ المستوى ${toAr(activeLevelNumber)} — ${activeNextStageLabel.ar}`
        : `Start Level ${activeLevelNumber} — ${activeNextStageLabel.en}`;
    }
    if (activeStagesDoneCount < STAGE_ORDER.length) {
      return isArabic
        ? `كمّل المستوى ${toAr(activeLevelNumber)} — ${activeNextStageLabel.ar} (${activeStagesDoneCount}/4)`
        : `Continue Level ${activeLevelNumber} — ${activeNextStageLabel.en} (${activeStagesDoneCount}/4)`;
    }
    return isArabic
      ? `ابدأ المستوى ${toAr(activeLevelNumber)}`
      : `Start Level ${activeLevelNumber}`;
  })();

  const rangeLabel = isArabic
    ? `المستويات ${toAr(selectedBand.startLevel)}–${toAr(selectedBand.endLevel)}`
    : `Levels ${selectedBand.startLevel}–${selectedBand.endLevel}`;

  return (
    <div data-testid="vertical-progression-road" className="relative space-y-3.5">
      {/* Compact Unified Progress Strip (Active Level + 4-Step Guide + CTA + Next Unlock + Milestones) */}
      <section
        data-testid="progression-momentum-strip"
        className="tb-card-elevated rounded-3xl p-4 space-y-3"
        style={{
          borderColor: 'var(--accent)',
          background: 'linear-gradient(135deg, var(--accent-soft), var(--surface))',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <MapPin size={20} />
            </div>
            <div className="min-w-0 flex-1 text-start">
              <div
                className="text-xs font-black flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums"
                style={{ color: 'var(--accent)' }}
              >
                <span>
                  {isArabic
                    ? `خطوتك الجاية · المستوى ${toAr(activeLevelNumber)} من ${toAr(totalLevels)}`
                    : `Your Next Step · Level ${activeLevelNumber} of ${totalLevels}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Award size={12} />
                  {isArabic ? `الرتبة ${toAr(playerRank)}` : `Rank ${playerRank}`}
                </span>
              </div>
              <h1
                className="text-sm sm:text-base font-black break-words leading-snug mt-0.5"
                style={{ color: 'var(--ink)' }}
              >
                {activeLvl
                  ? isArabic
                    ? renderBidiText(activeLvl.titleAr)
                    : activeLvl.titleEn
                  : ''}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              data-testid="beacon-launch-active-level"
              onClick={() => {
                if (!activeLvl || activeLvl.status === 'under_construction') return;
                handleLaunchLesson(activeLvl, activeNextStage);
              }}
              className={`${metrics.ctaMinH} flex-1 sm:flex-none justify-center px-4 sm:px-5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-150 min-w-0`}
              style={{
                backgroundColor: 'var(--accent)',
                borderBottomColor: 'var(--accent-lip)',
                color: 'var(--accent-ink)',
              }}
            >
              <Play size={15} className="fill-current shrink-0" />
              <span className="truncate">{ctaLabel}</span>
            </button>

            {onGenerateFreshLevel && (
              <button
                type="button"
                data-testid="or-generate-level-btn"
                onClick={() => {
                  haptics.tap();
                  soundFX.playChipSelect();
                  onGenerateFreshLevel();
                }}
                aria-label={isArabic ? 'ولّد مستوى جديد' : 'Generate Fresh Level'}
                title={isArabic ? 'ولّد مستوى جديد' : 'Generate Fresh Level'}
                className="min-h-[48px] min-w-[48px] px-3 rounded-2xl border border-b-4 active:translate-y-[3px] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-transform duration-150 shrink-0"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  borderBottomColor: 'var(--fever)',
                  color: 'var(--fever)',
                }}
              >
                <Shuffle size={15} className="shrink-0" />
                <span className="hidden sm:inline">{isArabic ? 'مستوى جديد' : 'Fresh'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="road-share-progress-btn"
              onClick={async () => {
                const outcome = await shareAchievementCard({
                  kind: 'band-mastery',
                  titleAr: `رحلتي في جسر التفكير · مسار ${selectedBand.badge}`,
                  titleEn: `My Thinking Bridge Journey · ${selectedBand.badge}`,
                  headline: isArabic
                    ? `المستوى ${activeLevelNumber} من ${totalLevels}`
                    : `Level ${activeLevelNumber} of ${totalLevels}`,
                  subtitle: isArabic ? selectedBand.titleAr : selectedBand.titleEn,
                  stats: [
                    { label: isArabic ? 'المكتمل' : 'Done', value: `${completedLevelsCount}/${totalLevels}` },
                    { label: isArabic ? 'الرتبة' : 'Rank', value: `${playerRank}` },
                    { label: isArabic ? 'السلسلة' : 'Streak', value: `${streak}d` },
                  ],
                  isArabic,
                });
                if (outcome === 'downloaded') {
                  onToast?.(isArabic ? 'تم حفظ بطاقة إنجازك كصورة!' : 'Achievement card PNG saved!');
                } else if (outcome === 'copied') {
                  onToast?.(isArabic ? 'تم نسخ نص إنجازك للمشاركة!' : 'Achievement summary copied!');
                }
              }}
              aria-label={isArabic ? 'شارك بطاقة تقدمك' : 'Share Progress Card'}
              title={isArabic ? 'شارك بطاقة تقدمك' : 'Share Progress Card'}
              className="min-h-[48px] min-w-[48px] px-2.5 rounded-2xl border border-b-4 active:translate-y-[3px] font-black text-xs flex items-center justify-center cursor-pointer transition-transform duration-150 shrink-0"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                borderBottomColor: 'var(--gold)',
                color: 'var(--gold)',
              }}
            >
              <Share2 size={16} className="shrink-0" />
            </button>
          </div>
        </div>

        {/* Visual 4-Step Level Guide (shows exactly how every level progresses) */}
        <div
          data-testid="active-level-stage-guide"
          role="list"
          aria-label={isArabic ? 'مراحل المستوى الحالي' : 'Current level stages'}
          className="grid grid-cols-4 gap-1.5"
        >
          {STAGE_ORDER.map((sKey) => {
            const meta = STAGE_GUIDE_LABELS[sKey];
            const done = activeCompletedStages.includes(sKey);
            const isNext = !done && sKey === activeNextStage;
            return (
              <div
                key={sKey}
                role="listitem"
                className="min-w-0 px-1.5 py-1.5 rounded-xl border text-center flex flex-col items-center justify-center gap-0.5"
                style={{
                  backgroundColor: done
                    ? 'var(--fever-soft)'
                    : isNext
                      ? 'var(--surface)'
                      : 'var(--bg)',
                  borderColor: done
                    ? 'var(--fever)'
                    : isNext
                      ? 'var(--accent)'
                      : 'var(--border)',
                }}
              >
                <span
                  className="text-[10px] font-black tabular-nums leading-none"
                  style={{
                    color: done
                      ? 'var(--fever)'
                      : isNext
                        ? 'var(--accent)'
                        : 'var(--ink-muted)',
                  }}
                >
                  {done ? '✓' : `${meta.num}/4`}
                </span>
                <span
                  className="text-[10.5px] font-black leading-tight break-words max-w-full"
                  style={{
                    color: done
                      ? 'var(--fever)'
                      : isNext
                        ? 'var(--ink)'
                        : 'var(--ink-muted)',
                  }}
                >
                  {isArabic ? meta.ar : meta.en}
                </span>
              </div>
            );
          })}
        </div>

        {/* Concrete Next Unlock Goal + XP Bar + Streak + Milestones */}
        <div className="space-y-2">
          <div
            data-testid="next-unlock-goal-strip"
            className="px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 text-start"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="min-w-0 flex-1">
              <span className="text-[10.5px] font-black block leading-tight" style={{ color: 'var(--accent)' }}>
                {isArabic ? 'الهدف القادم' : 'Next Unlock'}
              </span>
              <span className="text-xs font-bold block leading-snug break-words" style={{ color: 'var(--ink)' }}>
                {nextUnlockGoal.title}
              </span>
            </div>
            <span
              dir="ltr"
              className="px-2 py-0.5 rounded-lg text-[11px] font-black tabular-nums shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
              }}
            >
              {nextUnlockGoal.progressText}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span className="tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? `${toAr(xp % 120)}/${toAr(120)} للرتبة الجاية`
                : `${xp % 120}/120 to next rank`}
            </span>
            <span
              className="inline-flex items-center gap-1 font-black tabular-nums"
              style={{ color: 'var(--gold)' }}
            >
              <Flame size={13} />
              <span>{isArabic ? `سلسلة ${toAr(streak)} يوم` : `${streak}d streak`}</span>
            </span>
          </div>

          <div
            data-testid="rank-xp-progress-track"
            className="h-2 w-full rounded-full overflow-hidden border"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <div
              data-testid="rank-xp-progress-fill"
              className="h-full rounded-full transition-[width] duration-500 ease-out"
              style={{
                width: `${rankProgressPct}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
            {stageMilestones.map((m) => {
              const unlocked = completedLevelsCount >= m.minDone;
              const MilestoneIcon = unlocked ? m.Icon : Lock;
              const progressCount = Math.min(completedLevelsCount, m.minDone);
              return (
                <div
                  key={m.id}
                  className="px-2 py-2 rounded-xl border text-center flex items-center justify-between gap-1.5"
                  style={{
                    backgroundColor: unlocked ? 'var(--fever-soft)' : 'var(--bg)',
                    borderColor: unlocked ? 'var(--fever)' : 'var(--border)',
                    borderStyle: unlocked ? 'solid' : 'dashed',
                  }}
                >
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <MilestoneIcon
                      size={13}
                      style={{ color: unlocked ? 'var(--fever)' : 'var(--ink-muted)' }}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                    <span
                      className="text-[11px] font-black leading-tight truncate"
                      style={{ color: unlocked ? 'var(--fever)' : 'var(--ink-muted)' }}
                    >
                      {isArabic ? m.ar : m.en}
                    </span>
                  </span>
                  <span
                    dir="ltr"
                    className="text-[10px] font-black tabular-nums shrink-0"
                    style={{ color: unlocked ? 'var(--fever)' : 'var(--ink-muted)' }}
                  >
                    {unlocked ? '✓' : `${progressCount}/${m.minDone}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sticky Single-Row Band Switcher Bar (A1 | A2 | B1 | B2 | C1) */}
      <nav
        aria-label={isArabic ? 'مراحل المسار اللغوي' : 'Language Progression Bands'}
        data-testid="cefr-band-switcher"
        className="sticky top-0 z-20 py-1.5"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div
          role="tablist"
          aria-label={isArabic ? 'اختيار المرحلة' : 'Select Level Band'}
          className="grid grid-cols-5 gap-1 w-full"
        >
          {bandSummaries.map(({ band, completed, total, unlocked }, idx) => {
            const isSelected = band.key === selectedBandKey;
            const isComplete = completed >= total;
            return (
              <button
                key={band.key}
                ref={(el) => {
                  tabButtonRefs.current[band.key] = el;
                }}
                id={`band-tab-${band.key}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                data-testid={`band-tab-${band.key}`}
                onClick={() => handleSelectBand(band.key)}
                onKeyDown={(e) => handleBandTabKeyDown(e, idx)}
                className="relative min-w-0 min-h-[48px] px-1 py-1.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: isSelected ? band.bgVar : 'var(--surface)',
                  borderColor: isSelected ? band.accentVar : 'var(--border)',
                  color: isSelected ? band.accentVar : unlocked ? 'var(--ink)' : 'var(--ink-muted)',
                }}
              >
                <div className="flex items-center justify-center gap-0.5 max-w-full">
                  <BandProgressRing
                    completed={completed}
                    total={total}
                    accentColor={band.accentVar}
                    locked={!unlocked}
                  />
                  <span dir="ltr" className="text-[11px] font-black tracking-tight leading-none">
                    {band.badge}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className="text-[10px] font-black tabular-nums leading-none"
                  style={{
                    color: isSelected
                      ? band.accentVar
                      : isComplete
                        ? 'var(--fever)'
                        : 'var(--ink-muted)',
                  }}
                >
                  {isArabic ? `${toAr(completed)}/${toAr(total)}` : `${completed}/${total}`}
                </span>
                {/* Non-color-only active shape indicator (WCAG 1.4.1) */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-[3px] rounded-full"
                    style={{ backgroundColor: band.accentVar }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active 20-Level Band Zone ONLY (Zero 100-node scroll fatigue) */}
      <div
        data-testid="unified-timeline"
        data-ui-preset={uiPreset}
        dir="ltr"
        role="tabpanel"
        aria-labelledby={`band-tab-${selectedBand.key}`}
        className="tb-timeline-scroll max-w-2xl w-full mx-auto overflow-x-clip"
      >
        <section
          key={selectedBand.key}
          data-testid={`cefr-band-section-${selectedBand.key}`}
          aria-label={`${selectedBand.badge} — ${isArabic ? selectedBand.titleAr : selectedBand.titleEn}`}
          className="rounded-[28px] border-2 px-3 py-5 transition-colors"
          style={{
            backgroundColor: selectedBand.bgVar,
            borderColor: selectedBand.borderVar,
          }}
        >
          {/* Band Header */}
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            data-testid={`chapter-header-${selectedBand.key}`}
            className="w-full flex items-center justify-between gap-2 px-2 pb-4 mb-3 border-b"
            style={{ borderColor: selectedBand.borderVar }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                data-testid={`cefr-badge-${selectedBand.key}`}
                dir="ltr"
                className="px-2.5 py-1 rounded-xl border-2 text-xs font-black tracking-wide shrink-0"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: selectedBand.accentVar,
                  color: selectedBand.accentVar,
                }}
              >
                {selectedBand.badge}
              </span>
              <span
                className="text-xs sm:text-sm font-black leading-snug break-words"
                style={{ color: 'var(--ink)' }}
              >
                {isArabic ? selectedBand.titleAr : selectedBand.titleEn}
              </span>
            </div>
            <span
              className="text-[11px] font-bold shrink-0 tabular-nums"
              style={{ color: selectedBand.accentVar }}
            >
              {rangeLabel}
            </span>
          </div>

          {/* Locked Band Jump / Test-Out Banner (A2 / B1 / B2 / C1 when locked) */}
          {!selectedBandSummary.unlocked && selectedBand.startLevel > 1 && (
            <div
              dir={isArabic ? 'rtl' : 'ltr'}
              data-testid={`locked-band-banner-${selectedBand.key}`}
              className="mx-1 mb-5 p-3.5 rounded-2xl border-2 space-y-3 text-start"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: selectedBand.accentVar,
                color: 'var(--ink)',
              }}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: selectedBand.bgVar,
                    borderColor: selectedBand.borderVar,
                    color: selectedBand.accentVar,
                  }}
                >
                  <FastForward size={18} />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h3 className="text-xs sm:text-sm font-black leading-snug" style={{ color: 'var(--ink)' }}>
                    {isArabic
                      ? `هل تتقن ما قبل ${selectedBand.badge} بالفعل؟`
                      : `Already comfortable before ${selectedBand.badge}?`}
                  </h3>
                  <p className="text-[11px] font-semibold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic
                      ? `اجتز اختباراً سريعاً من ٤ أسئلة لفتح مسار ${selectedBand.badge} فوراً، أو أكمل المستويات السابقة بالترتيب.`
                      : `Pass a quick 4-question check to unlock ${selectedBand.badge} immediately, or complete prior levels in order.`}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  data-testid={`band-jump-test-btn-${selectedBand.key}`}
                  onClick={() => {
                    haptics.tap();
                    soundFX.playChipSelect();
                    setJumpModalBand(selectedBand);
                  }}
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer border-b-4 active:translate-y-[2px] active:border-b-0 transition-transform"
                  style={{
                    backgroundColor: 'var(--accent)',
                    borderBottomColor: 'var(--accent-lip)',
                    color: 'var(--accent-ink)',
                  }}
                >
                  <FastForward size={15} className="shrink-0" />
                  <span>
                    {isArabic
                      ? `تجاوز إلى ${selectedBand.badge} · اختبار سريع`
                      : `Jump to ${selectedBand.badge} · Test Out`}
                  </span>
                </button>

                {economy.bandJumpTokens > 0 && (
                  <button
                    type="button"
                    data-testid={`band-jump-token-use-btn-${selectedBand.key}`}
                    onClick={() => {
                      const consumed = consumeBandJumpToken();
                      if (!consumed.ok) return;
                      haptics.success();
                      soundFX.playCorrect();
                      onUnlockBand?.(selectedBand.key);
                      setSelectedBandKey(selectedBand.key);
                      onToast?.(
                        isArabic
                          ? `🎫 تم استخدام تذكرة القفز وفتح مسار ${selectedBand.badge} فوراً!`
                          : `🎫 Band-Jump Token used — ${selectedBand.badge} unlocked!`
                      );
                    }}
                    className="min-h-[48px] px-4 py-2.5 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer tb-pressable shrink-0"
                    style={{
                      backgroundColor: 'var(--gold)',
                      borderColor: 'var(--gold)',
                      color: 'var(--gold-ink)',
                    }}
                  >
                    <span>🎫</span>
                    <span>
                      {isArabic
                        ? `استخدم تذكرة القفز (${economy.bandJumpTokens})`
                        : `Use Jump Token (${economy.bandJumpTokens})`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 20-Level Winding S-Curve Nodes */}
          <div className="flex flex-col items-center w-full">
            {bandTimelineNodes.map((node, idx) => {
              const patternOffset = S_CURVE_PATTERN[idx % S_CURVE_PATTERN.length];
              const shiftPct = patternOffset * metrics.offsetPct;
              const nextNode = bandTimelineNodes[idx + 1];
              const nextPatternOffset =
                nextNode !== undefined ? S_CURVE_PATTERN[(idx + 1) % S_CURVE_PATTERN.length] : 0;
              const nextShiftPct = nextPatternOffset * metrics.offsetPct;

              const startX = 160 + (shiftPct / 100) * 320;
              const endX = 160 + (nextShiftPct / 100) * 320;
              const padY = 4;
              const midY = metrics.connectorH / 2;
              const nextLevelNum = nextNode
                ? nextNode.kind === 'lesson'
                  ? nextNode.level.levelNumber
                  : nextNode.anchorLevel.levelNumber
                : 999;
              const pathReached =
                node.completed || (nextNode?.kind === 'lesson' && nextLevelNum <= activeLevelNumber);
              const isUnlockAnimating =
                recentlyUnlockedLevel !== null && nextLevelNum === recentlyUnlockedLevel;

              return (
                <React.Fragment key={node.id}>
                  <div
                    ref={node.kind === 'lesson' && node.isCurrent ? activeNodeRef : undefined}
                    className="w-full flex flex-col items-center overflow-visible"
                    style={
                      shiftPct !== 0
                        ? { transform: `translateX(${shiftPct}%)` }
                        : undefined
                    }
                  >
                    {node.kind === 'lesson' && (
                      <LessonTimelineNode
                        node={node}
                        metrics={metrics}
                        isArabic={isArabic}
                        isShaking={lockedShakeId === node.level.id}
                        onLaunch={handleLaunchLesson}
                        onLockedTap={handleLockedLessonTap}
                      />
                    )}

                    {node.kind === 'practice' && (
                      <PracticeTimelineNode
                        node={node}
                        bandAccent={selectedBand.accentVar}
                        metrics={metrics}
                        isArabic={isArabic}
                        onLaunch={handleLaunchPractice}
                      />
                    )}

                    {node.kind === 'boss' && (
                      <BossTimelineNode
                        node={node}
                        bandAccent={selectedBand.accentVar}
                        metrics={metrics}
                        isArabic={isArabic}
                        onLaunch={handleLaunchBoss}
                      />
                    )}
                  </div>

                  {nextNode && (
                    <svg
                      viewBox={`0 0 320 ${metrics.connectorH}`}
                      preserveAspectRatio="none"
                      className="w-full pointer-events-none block my-0.5"
                      style={{ height: `${metrics.connectorH}px` }}
                      aria-hidden="true"
                    >
                      <path
                        d={`M ${startX} ${padY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${metrics.connectorH - padY}`}
                        fill="none"
                        stroke={selectedBand.borderVar}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="7 7"
                      />
                      {pathReached && (
                        <path
                          d={`M ${startX} ${padY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${metrics.connectorH - padY}`}
                          fill="none"
                          stroke={selectedBand.accentVar}
                          strokeWidth="6"
                          strokeLinecap="round"
                          pathLength={100}
                          className={isUnlockAnimating ? 'tb-road-stroke-unlock' : 'tb-road-stroke-active'}
                        />
                      )}
                    </svg>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </section>
      </div>

      {/* Band Jump / Test-Out Modal */}
      {jumpModalBand && (
        <BandJumpTestModal
          isOpen={Boolean(jumpModalBand)}
          lang={lang}
          targetBand={jumpModalBand}
          isArabic={isArabic}
          onClose={() => setJumpModalBand(null)}
          onPassed={(bandKey) => {
            onUnlockBand?.(bandKey);
            setSelectedBandKey(bandKey);
            const targetDef = getBandDefinition(bandKey);
            onToast?.(
              isArabic
                ? `تم فتح مسار ${targetDef.badge} بنجاح! ابدأ من المستوى ${targetDef.startLevel}`
                : `${targetDef.badge} unlocked! Start at Level ${targetDef.startLevel}`
            );
          }}
        />
      )}
    </div>
  );
};

function LessonTimelineNode({
  node,
  metrics,
  isArabic,
  isShaking,
  onLaunch,
  onLockedTap,
}: {
  node: Extract<TimelineNode, { kind: 'lesson' }>;
  metrics: PresetMetrics;
  isArabic: boolean;
  isShaking: boolean;
  onLaunch: (lvl: CognitiveLevelDefinition, stage: CognitiveStageKey) => void;
  onLockedTap: (lvl: CognitiveLevelDefinition) => void;
}) {
  const { level: lvl, unlocked, completed, isCurrent, stars, completedStages, nextStage } = node;
  const canLaunch = unlocked && lvl.status === 'ready';

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="tb-cv-card relative flex flex-col items-center text-center"
    >
      {isCurrent && (
        <div
          data-testid="you-are-here-beacon"
          className="tb-beacon-float mb-2.5 px-3 py-1 rounded-full text-xs font-black border-2 whitespace-nowrap max-w-[calc(100%-16px)] shadow-sm inline-flex items-center gap-1.5"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
            borderColor: 'var(--accent-lip)',
          }}
        >
          <MapPin size={12} className="shrink-0" />
          <span>{isArabic ? 'أنت هنا الآن' : 'You are here'}</span>
        </div>
      )}

      {completed && (
        <div
          className="flex items-center gap-1 mb-1.5 px-2.5 py-0.5 rounded-full border-2 shadow-sm"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)' }}
          aria-label={`${stars} stars`}
        >
          {[1, 2, 3].map((slot) => (
            <Star
              key={slot}
              size={13}
              fill={stars >= slot ? 'var(--gold)' : 'transparent'}
              style={{ color: stars >= slot ? 'var(--gold)' : 'var(--border)' }}
            />
          ))}
        </div>
      )}

      <div className="relative flex items-center justify-center">
        {isCurrent && (
          <span
            aria-hidden="true"
            className="tb-breathing-halo absolute -inset-2.5 rounded-[30px] border-2 pointer-events-none"
            style={{ borderColor: 'var(--accent)' }}
          />
        )}

        <button
          type="button"
          data-testid={`road-level-card-${lvl.id}`}
          aria-disabled={!canLaunch}
          onClick={() => (canLaunch ? onLaunch(lvl, nextStage) : onLockedTap(lvl))}
          aria-label={
            isArabic
              ? `المستوى ${lvl.levelNumber}: ${lvl.titleAr}`
              : `Level ${lvl.levelNumber}: ${lvl.titleEn}`
          }
          className={`relative rounded-[24px] border-2 flex flex-col items-center justify-center font-black transition-transform duration-150 cursor-pointer active:translate-y-[4px] ${
            isShaking ? 'tb-boss-hit' : ''
          }`}
          style={{
            width: `${metrics.nodePx + 6}px`,
            height: `${metrics.nodePx + 6}px`,
            minWidth: '56px',
            minHeight: '56px',
            backgroundColor: isCurrent
              ? 'var(--accent)'
              : completed
                ? 'var(--fever)'
                : 'var(--surface-2)',
            borderColor: isCurrent
              ? 'var(--accent-lip)'
              : completed
                ? 'var(--fever-lip)'
                : 'var(--border)',
            boxShadow: isCurrent
              ? '0 6px 0 var(--accent-lip)'
              : completed
                ? '0 5px 0 var(--fever-lip)'
                : '0 4px 0 var(--border)',
            color: isCurrent || completed
              ? 'var(--accent-ink)'
              : 'var(--ink-muted)',
          }}
        >
          {completed ? (
            <Check size={metrics.iconSize} strokeWidth={3} />
          ) : unlocked ? (
            <BookOpen size={metrics.iconSize} strokeWidth={2.4} />
          ) : (
            <Lock size={Math.max(18, metrics.iconSize - 3)} strokeWidth={2.4} />
          )}
          <span className="text-[11px] font-black leading-none mt-1 tabular-nums">
            {isArabic ? `مستوى ${lvl.levelNumber}` : `Lv ${lvl.levelNumber}`}
          </span>
        </button>
      </div>

      {/* Stage progress bar dots */}
      <div className="flex items-center gap-1.5 mt-3" aria-hidden="true">
        {STAGE_ORDER.map((sKey) => {
          const stageDone = completedStages.includes(sKey);
          return (
            <span
              key={sKey}
              className="h-2 rounded-full transition-all"
              style={{
                width: stageDone ? '14px' : '8px',
                backgroundColor: stageDone ? 'var(--fever)' : 'var(--border)',
              }}
            />
          );
        })}
      </div>

      {/* Crisp elevated title card with clear next-action hint */}
      <div
        className={`mt-2 px-3 py-2 rounded-2xl border-2 font-black text-center max-w-[min(220px,calc(100%-24px))] leading-snug break-words shadow-sm ${metrics.labelClass}`}
        style={{
          backgroundColor: isCurrent ? 'var(--surface-2)' : 'var(--surface)',
          borderColor: isCurrent ? 'var(--accent)' : completed ? 'var(--fever)' : 'var(--border)',
          borderStyle: unlocked ? 'solid' : 'dashed',
          color: unlocked ? 'var(--ink)' : 'var(--ink-muted)',
        }}
      >
        <div>{isArabic ? renderBidiText(lvl.titleAr) : lvl.titleEn}</div>
        {isCurrent && (
          <span
            className="mt-1 block text-[11px] font-bold leading-tight"
            style={{ color: 'var(--accent)' }}
          >
            {completedStages.length === 0
              ? isArabic
                ? 'اضغط للبدء · 4 خطوات سريعة'
                : 'Tap to start · 4 quick steps'
              : isArabic
                ? `كمّل: ${STAGE_GUIDE_LABELS[nextStage].ar} (${completedStages.length}/4)`
                : `Resume: ${STAGE_GUIDE_LABELS[nextStage].en} (${completedStages.length}/4)`}
          </span>
        )}
      </div>
    </div>
  );
}

function PracticeTimelineNode({
  node,
  bandAccent,
  metrics,
  isArabic,
  onLaunch,
}: {
  node: Extract<TimelineNode, { kind: 'practice' }>;
  bandAccent: string;
  metrics: PresetMetrics;
  isArabic: boolean;
  onLaunch: (node: Extract<TimelineNode, { kind: 'practice' }>) => void;
}) {
  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="tb-cv-card relative flex flex-col items-center text-center"
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        <span
          className="px-2.5 py-0.5 rounded-full text-[11px] font-black border-2 whitespace-nowrap"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: node.unlocked ? bandAccent : 'var(--border)',
            color: node.unlocked ? bandAccent : 'var(--ink-muted)',
          }}
        >
          {isArabic ? 'محطة خاصة' : 'Special Milestone'}
        </span>
        <span
          dir="ltr"
          className="px-2 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap tabular-nums"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: node.unlocked ? 'var(--gold)' : 'var(--border)',
            color: node.unlocked ? 'var(--gold)' : 'var(--ink-muted)',
          }}
        >
          +{node.xpReward} XP
        </span>
      </div>

      <button
        type="button"
        data-testid={`timeline-node-practice-${node.variant}`}
        aria-disabled={!node.unlocked}
        onClick={() => onLaunch(node)}
        aria-label={`${isArabic ? node.titleAr : node.titleEn} (+${node.xpReward} XP)`}
        className="relative rounded-2xl border-2 flex flex-col items-center justify-center font-black cursor-pointer transition-transform duration-150 active:translate-y-[4px]"
        style={{
          width: `${metrics.nodePx}px`,
          height: `${metrics.nodePx}px`,
          minWidth: '52px',
          minHeight: '52px',
          backgroundColor: node.unlocked ? 'var(--surface)' : 'var(--surface-2)',
          borderColor: node.unlocked ? bandAccent : 'var(--border)',
          boxShadow: node.unlocked ? `0 5px 0 ${bandAccent}` : '0 4px 0 var(--border)',
          color: node.unlocked ? bandAccent : 'var(--ink-muted)',
        }}
      >
        {node.unlocked ? (
          <span aria-hidden="true" className="text-2xl leading-none">
            {node.emoji}
          </span>
        ) : (
          <Lock size={Math.max(18, metrics.iconSize - 4)} />
        )}
        {node.completed && (
          <span
            className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full flex items-center justify-center border-2"
            style={{
              backgroundColor: 'var(--fever)',
              color: 'var(--accent-ink)',
              borderColor: 'var(--bg)',
            }}
          >
            <Check size={12} strokeWidth={3} />
          </span>
        )}
      </button>

      <div
        className={`mt-2.5 px-3 py-1.5 rounded-2xl border-2 font-black text-center max-w-[min(200px,calc(100%-24px))] leading-snug break-words ${metrics.subLabelClass}`}
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: node.unlocked ? bandAccent : 'var(--border)',
          borderStyle: node.unlocked ? 'solid' : 'dashed',
          color: node.unlocked ? 'var(--ink)' : 'var(--ink-muted)',
        }}
      >
        <span aria-hidden="true" className="me-1">{node.emoji}</span>
        <span>{isArabic ? node.titleAr : node.titleEn}</span>
      </div>
    </div>
  );
}

function BossTimelineNode({
  node,
  bandAccent,
  metrics,
  isArabic,
  onLaunch,
}: {
  node: Extract<TimelineNode, { kind: 'boss' }>;
  bandAccent: string;
  metrics: PresetMetrics;
  isArabic: boolean;
  onLaunch: (node: Extract<TimelineNode, { kind: 'boss' }>) => void;
}) {
  const FallbackIcon = node.variant === 'final' ? Crown : Trophy;

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="tb-cv-card relative flex flex-col items-center text-center"
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        <span
          className="px-2.5 py-0.5 rounded-full text-[11px] font-black border-2 whitespace-nowrap inline-flex items-center gap-1"
          style={{
            backgroundColor: 'var(--gold)',
            borderColor: 'var(--gold)',
            color: 'var(--gold-ink)',
          }}
        >
          <Swords size={11} className="shrink-0" />
          <span>{isArabic ? 'تحدي خاص' : 'Special Challenge'}</span>
        </span>
        <span
          dir="ltr"
          className="px-2 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap tabular-nums"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: node.unlocked ? bandAccent : 'var(--border)',
            color: node.unlocked ? bandAccent : 'var(--ink-muted)',
          }}
        >
          +{node.xpReward} XP
        </span>
      </div>

      <button
        type="button"
        data-testid={`timeline-node-boss-${node.variant}`}
        aria-disabled={!node.unlocked}
        onClick={() => onLaunch(node)}
        aria-label={`${isArabic ? node.titleAr : node.titleEn} (+${node.xpReward} XP)`}
        className="relative rounded-[26px] border-2 flex flex-col items-center justify-center font-black cursor-pointer transition-transform duration-150 active:translate-y-[4px]"
        style={{
          width: `${metrics.bossPx}px`,
          height: `${metrics.bossPx}px`,
          minWidth: '56px',
          minHeight: '56px',
          backgroundColor: node.unlocked ? 'var(--surface)' : 'var(--surface-2)',
          borderColor: node.unlocked ? 'var(--gold)' : 'var(--border)',
          boxShadow: node.unlocked ? '0 5px 0 var(--gold)' : '0 4px 0 var(--border)',
          color: node.unlocked ? 'var(--gold)' : 'var(--ink-muted)',
        }}
      >
        {node.unlocked ? (
          node.emoji ? (
            <span aria-hidden="true" className="text-2xl leading-none">
              {node.emoji}
            </span>
          ) : (
            <FallbackIcon size={metrics.bossIconSize} />
          )
        ) : (
          <Lock size={Math.max(18, metrics.bossIconSize - 4)} />
        )}
        {node.completed && (
          <span
            className="absolute -top-1.5 -end-1.5 w-6 h-6 rounded-full flex items-center justify-center border-2"
            style={{
              backgroundColor: 'var(--gold)',
              color: 'var(--gold-ink)',
              borderColor: 'var(--bg)',
            }}
          >
            <Check size={13} strokeWidth={3} />
          </span>
        )}
      </button>

      <div
        className={`mt-2.5 px-3 py-1.5 rounded-2xl border-2 font-black text-center max-w-[min(204px,calc(100%-24px))] leading-snug break-words ${metrics.subLabelClass}`}
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: node.unlocked ? 'var(--gold)' : 'var(--border)',
          borderStyle: node.unlocked ? 'solid' : 'dashed',
          color: node.unlocked ? 'var(--ink)' : 'var(--ink-muted)',
        }}
      >
        <span aria-hidden="true" className="me-1">{node.emoji}</span>
        <span>{isArabic ? node.titleAr : node.titleEn}</span>
      </div>
    </div>
  );
}

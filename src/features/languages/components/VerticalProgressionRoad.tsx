// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef } from 'react';
import {
  Award,
  Blocks,
  BookOpen,
  Briefcase,
  Check,
  Crown,
  Dumbbell,
  Flame,
  Loader2,
  Lock,
  MapPin,
  Mic,
  Play,
  RefreshCw,
  Shuffle,
  Sprout,
  Star,
  Swords,
  Trophy,
} from 'lucide-react';
import { renderBidiText } from '../../../utils/bidiText';
import {
  STAGE_ORDER,
  getLevelRecord,
  isLevelUnlocked,
} from '../engine/cognitiveEngine';
import type {
  CognitiveLevelDefinition,
  CognitivePathState,
  CognitiveStageKey,
} from '../engine/types';
import { RELEASE_FLAGS } from '../../../config/releaseFlags';
import { haptics } from '../../../utils/haptics';
import { soundFX } from '../../../utils/soundFX';
import { useUiPreset, type UiPreset } from '../../../utils/uiMode';

export interface VerticalProgressionRoadProps {
  lang: string;
  curriculum: readonly CognitiveLevelDefinition[];
  pathState: CognitivePathState;
  activeLevelNumber: number;
  xp?: number;
  streak?: number;
  isArabic: boolean;
  onLaunchLevel: (level: CognitiveLevelDefinition, startStage: CognitiveStageKey) => void;
  onGenerateFreshLevel?: () => void;
  onOpenFlashcards?: () => void;
  onOpenWordBank?: () => void;
  onOpenPronunciation?: () => void;
  onOpenVoice?: () => void;
  onOpenStory?: () => void;
  onOpenLightningBlitz?: () => void;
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
      variant: 'flashcards' | 'speaking' | 'wordbank';
      titleAr: string;
      titleEn: string;
    }
  | {
      kind: 'boss';
      id: string;
      anchorLevel: CognitiveLevelDefinition;
      unlocked: boolean;
      completed: boolean;
      variant: 'blitz' | 'story' | 'workplace' | 'final';
      titleAr: string;
      titleEn: string;
    };

interface ChapterMeta {
  id: number;
  startLevel: number;
  endLevel: number;
  ar: string;
  en: string;
}

const CHAPTERS: readonly ChapterMeta[] = [
  { id: 1, startLevel: 1, endLevel: 3, ar: 'الفصل ١ · الأساسيات وبناء الجملة', en: 'Chapter 1 · Core Foundations' },
  { id: 2, startLevel: 4, endLevel: 7, ar: 'الفصل ٢ · الحياة اليومية والزمن', en: 'Chapter 2 · Daily Life & Tenses' },
  { id: 3, startLevel: 8, endLevel: 10, ar: 'الفصل ٣ · العمل والطلاقة الكاملة', en: 'Chapter 3 · Workplace & Mastery' },
];

function getChapterForLevel(levelNumber: number): ChapterMeta {
  if (levelNumber <= 3) return CHAPTERS[0];
  if (levelNumber <= 7) return CHAPTERS[1];
  return CHAPTERS[2];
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
    offsetPct: 14,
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
    offsetPct: 18,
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
    offsetPct: 15,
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

export const VerticalProgressionRoad: React.FC<VerticalProgressionRoadProps> = ({
  lang,
  curriculum,
  pathState,
  activeLevelNumber,
  xp = 0,
  streak = 0,
  isArabic,
  onLaunchLevel,
  onGenerateFreshLevel,
  onOpenFlashcards,
  onOpenWordBank,
  onOpenPronunciation,
  onOpenVoice,
  onOpenStory,
  onOpenLightningBlitz,
  onOpenTravelSprint,
  onOpenExam,
  onToast,
}) => {
  const [uiPreset] = useUiPreset();
  const metrics = PRESET_METRICS[uiPreset];

  const visibleCurriculum = useMemo(
    () =>
      RELEASE_FLAGS.SHOW_WIP_LANGUAGES
        ? curriculum
        : curriculum.filter((lvl) => lvl.status === 'ready'),
    [curriculum]
  );

  const totalLevels = visibleCurriculum.length || 1;
  const activeLvl =
    visibleCurriculum.find((l) => l.levelNumber === activeLevelNumber) || visibleCurriculum[0];
  const completedLevelsCount = visibleCurriculum.filter(
    (lvl) => getLevelRecord(pathState, lang, lvl.id).stars >= 1
  ).length;
  const playerRank = Math.floor(xp / 120) + 1;
  const rankProgressPct = xp === 0 ? 0 : Math.min(100, Math.round(((xp % 120) / 120) * 100));
  const stageMilestones = [
    { id: 'm1', minDone: 1, Icon: Sprout, ar: 'أول خطوة', en: 'First Step' },
    { id: 'm2', minDone: 3, Icon: Blocks, ar: 'باني الجمل', en: 'Builder' },
    { id: 'm3', minDone: 5, Icon: Mic, ar: 'متحدث واثق', en: 'Speaker' },
    { id: 'm4', minDone: Math.min(8, totalLevels), Icon: Crown, ar: 'بطل اللغة', en: 'Master' },
  ];

  const prevCompletedRef = useRef<number>(completedLevelsCount);
  const activeNodeRef = useRef<HTMLDivElement | null>(null);
  const [recentlyUnlockedLevel, setRecentlyUnlockedLevel] = React.useState<number | null>(null);

  useEffect(() => {
    if (completedLevelsCount > prevCompletedRef.current) {
      setRecentlyUnlockedLevel(activeLevelNumber);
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

  const handleLaunchLesson = (lvl: CognitiveLevelDefinition, nextStage: CognitiveStageKey) => {
    haptics.tap();
    soundFX.playChipSelect();
    onLaunchLevel(lvl, nextStage);
  };

  const [lockedShakeId, setLockedShakeId] = React.useState<string | null>(null);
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

  const timelineNodes = useMemo<TimelineNode[]>(() => {
    const nodes: TimelineNode[] = [];
    const lastIdx = visibleCurriculum.length - 1;

    visibleCurriculum.forEach((lvl, idx) => {
      const rec = getLevelRecord(pathState, lang, lvl.id);
      const unlocked = isLevelUnlocked(pathState, lang, lvl, visibleCurriculum);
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

      const isThird = lvl.levelNumber % 3 === 0;
      const isFinal = idx === lastIdx && visibleCurriculum.length >= 2;
      const isEvenPractice = lvl.levelNumber % 2 === 0 && !isThird && !isFinal;

      if (isEvenPractice) {
        if (lvl.levelNumber === 2) {
          nodes.push({
            kind: 'practice',
            id: `practice-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'flashcards',
            titleAr: 'تدريب المفردات والبطاقات',
            titleEn: 'Vocab & Flashcards Drill',
          });
        } else if (lvl.levelNumber === 4) {
          nodes.push({
            kind: 'practice',
            id: `practice-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'speaking',
            titleAr: 'تدريب النطق والمحادثة',
            titleEn: 'Speaking & Context Drill',
          });
        } else {
          nodes.push({
            kind: 'practice',
            id: `practice-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'wordbank',
            titleAr: 'مراجعة بنك الكلمات',
            titleEn: 'Word Bank Review',
          });
        }
      }

      if (isThird || isFinal) {
        if (isFinal && !isThird) {
          nodes.push({
            kind: 'boss',
            id: `boss-final-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'final',
            titleAr: 'تحدي الإتقان النهائي',
            titleEn: 'Final Mastery Boss',
          });
        } else if (lvl.levelNumber === 3) {
          nodes.push({
            kind: 'boss',
            id: `boss-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'blitz',
            titleAr: 'تحدي السرعة ٦٠ ثانية',
            titleEn: '60s Lightning Boss',
          });
        } else if (lvl.levelNumber === 6) {
          nodes.push({
            kind: 'boss',
            id: `boss-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'story',
            titleAr: 'تحدي القصة والسفر',
            titleEn: 'Story & Travel Challenge',
          });
        } else if (lvl.levelNumber === 9) {
          nodes.push({
            kind: 'boss',
            id: `boss-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'workplace',
            titleAr: 'تحدي بيئة العمل',
            titleEn: 'Workplace Boss',
          });
        } else {
          nodes.push({
            kind: 'boss',
            id: `boss-${lvl.id}`,
            anchorLevel: lvl,
            unlocked,
            completed,
            variant: 'final',
            titleAr: 'تحدي الإتقان النهائي',
            titleEn: 'Final Mastery Boss',
          });
        }
      }
    });

    return nodes;
  }, [visibleCurriculum, pathState, lang, activeLevelNumber]);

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

    if (node.variant === 'flashcards') {
      if (onOpenFlashcards) return onOpenFlashcards();
      if (onOpenWordBank) return onOpenWordBank();
      return onLaunchLevel(node.anchorLevel, 'micro_pattern');
    }
    if (node.variant === 'speaking') {
      if (onOpenPronunciation) return onOpenPronunciation();
      if (onOpenVoice) return onOpenVoice();
      return onLaunchLevel(node.anchorLevel, 'living_context');
    }
    if (onOpenWordBank) return onOpenWordBank();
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
    if (onOpenExam) return onOpenExam();
    if (onOpenLightningBlitz) return onOpenLightningBlitz();
    return onLaunchLevel(node.anchorLevel, 'boss_recall');
  };

  if (visibleCurriculum.length === 0) {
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

  return (
    <div data-testid="vertical-progression-road" className="relative space-y-4">
      {/* Compact Unified Progress Strip (Active Level + CTA + Rank XP Bar + Milestones) */}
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
                    ? `المستوى ${activeLevelNumber} من ${totalLevels}`
                    : `Level ${activeLevelNumber} of ${totalLevels}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Award size={12} />
                  {isArabic ? `الرتبة ${playerRank}` : `Rank ${playerRank}`}
                </span>
              </div>
              <h2
                className="text-sm sm:text-base font-black break-words leading-snug mt-0.5"
                style={{ color: 'var(--ink)' }}
              >
                {activeLvl
                  ? isArabic
                    ? renderBidiText(activeLvl.titleAr)
                    : activeLvl.titleEn
                  : ''}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              data-testid="beacon-launch-active-level"
              onClick={() => {
                if (!activeLvl || activeLvl.status === 'under_construction') return;
                const rec = getLevelRecord(pathState, lang, activeLvl.id);
                const nextStage =
                  STAGE_ORDER.find((s) => !rec.completedStages.includes(s)) || 'mental_model';
                handleLaunchLesson(activeLvl, nextStage);
              }}
              className={`${metrics.ctaMinH} flex-1 sm:flex-none justify-center px-4 sm:px-5 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform duration-150 shrink-0`}
              style={{
                backgroundColor: 'var(--accent)',
                borderBottomColor: 'var(--accent-lip)',
                color: 'var(--accent-ink)',
              }}
            >
              <Play size={15} className="fill-current shrink-0" />
              <span>{isArabic ? 'ابدأ الآن' : 'Start Now'}</span>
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
          </div>
        </div>

        {/* XP Bar (0 XP renders 0% fill) + Streak + Milestones */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span className="tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? `${xp % 120}/120 للرتبة الجاية` : `${xp % 120}/120 to next rank`}
            </span>
            <span
              className="inline-flex items-center gap-1 font-black tabular-nums"
              style={{ color: 'var(--gold)' }}
            >
              <Flame size={13} />
              <span>{isArabic ? `سلسلة ${streak} يوم` : `${streak}d streak`}</span>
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
              return (
                <div
                  key={m.id}
                  className="px-2 py-2 rounded-xl border text-center flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: unlocked ? 'var(--fever-soft)' : 'var(--bg)',
                    borderColor: unlocked ? 'var(--fever)' : 'var(--border)',
                    borderStyle: unlocked ? 'solid' : 'dashed',
                  }}
                >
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
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Winding Vertical Timeline grouped into 3 Chapters */}
      <div
        data-testid="unified-timeline"
        data-ui-preset={uiPreset}
        dir="ltr"
        className="tb-timeline-scroll tb-card-surface rounded-[28px] border px-3 py-5 max-w-[440px] w-full mx-auto overflow-x-clip"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex flex-col items-center w-full">
          {timelineNodes.map((node, idx) => {
            const levelNum = node.kind === 'lesson' ? node.level.levelNumber : node.anchorLevel.levelNumber;
            const prevNode = idx > 0 ? timelineNodes[idx - 1] : null;
            const prevLevelNum = prevNode
              ? prevNode.kind === 'lesson'
                ? prevNode.level.levelNumber
                : prevNode.anchorLevel.levelNumber
              : -1;
            const chapter = getChapterForLevel(levelNum);
            const showChapterHeader = idx === 0 || getChapterForLevel(prevLevelNum).id !== chapter.id;

            const patternOffset = S_CURVE_PATTERN[idx % S_CURVE_PATTERN.length];
            const shiftPct = patternOffset * metrics.offsetPct;
            const nextNode = timelineNodes[idx + 1];
            const nextPatternOffset =
              nextNode !== undefined ? S_CURVE_PATTERN[(idx + 1) % S_CURVE_PATTERN.length] : 0;
            const nextShiftPct = nextPatternOffset * metrics.offsetPct;

            const startX = 160 + (shiftPct / 100) * 320;
            const endX = 160 + (nextShiftPct / 100) * 320;
            const midY = metrics.connectorH / 2;
            const nextLevelNum = nextNode
              ? nextNode.kind === 'lesson'
                ? nextNode.level.levelNumber
                : nextNode.anchorLevel.levelNumber
              : 999;
            const pathReached = node.completed || nextLevelNum <= activeLevelNumber;
            const isUnlockAnimating =
              recentlyUnlockedLevel !== null && nextLevelNum === recentlyUnlockedLevel;

            return (
              <React.Fragment key={node.id}>
                {showChapterHeader && (
                  <div
                    dir={isArabic ? 'rtl' : 'ltr'}
                    data-testid={`chapter-header-${chapter.id}`}
                    className={`w-full flex items-center gap-2 px-2 ${idx === 0 ? 'mb-3' : 'mt-4 mb-3'}`}
                  >
                    <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
                    <span
                      className="px-3 py-1 rounded-full border text-[11px] font-black tracking-tight"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        color: 'var(--accent)',
                      }}
                    >
                      {isArabic ? chapter.ar : chapter.en}
                    </span>
                    <span className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
                  </div>
                )}

                <div
                  ref={node.kind === 'lesson' && node.isCurrent ? activeNodeRef : undefined}
                  className="w-full flex flex-col items-center"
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
                      metrics={metrics}
                      isArabic={isArabic}
                      onLaunch={handleLaunchPractice}
                    />
                  )}

                  {node.kind === 'boss' && (
                    <BossTimelineNode
                      node={node}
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
                    className="w-full pointer-events-none block"
                    style={{ height: `${metrics.connectorH}px` }}
                    aria-hidden="true"
                  >
                    <path
                      d={`M ${startX} 0 C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${metrics.connectorH}`}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray="7 7"
                    />
                    {pathReached && (
                      <path
                        d={`M ${startX} 0 C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${metrics.connectorH}`}
                        fill="none"
                        stroke="var(--accent)"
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
      </div>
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
      className="relative flex flex-col items-center text-center"
    >
      {isCurrent && (
        <div
          data-testid="you-are-here-beacon"
          className="tb-beacon-float mb-2.5 px-3.5 py-1 rounded-full text-xs font-black border-2 whitespace-nowrap shadow-sm inline-flex items-center gap-1.5"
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

      {/* Crisp elevated title card */}
      <div
        className={`mt-2 px-3.5 py-2 rounded-2xl border-2 font-black text-center max-w-[210px] leading-snug break-words shadow-sm ${metrics.labelClass}`}
        style={{
          backgroundColor: isCurrent ? 'var(--surface-2)' : 'var(--surface)',
          borderColor: isCurrent ? 'var(--accent)' : completed ? 'var(--fever)' : 'var(--border)',
          borderStyle: unlocked ? 'solid' : 'dashed',
          color: unlocked ? 'var(--ink)' : 'var(--ink-muted)',
        }}
      >
        {isArabic ? renderBidiText(lvl.titleAr) : lvl.titleEn}
      </div>
    </div>
  );
}

function PracticeTimelineNode({
  node,
  metrics,
  isArabic,
  onLaunch,
}: {
  node: Extract<TimelineNode, { kind: 'practice' }>;
  metrics: PresetMetrics;
  isArabic: boolean;
  onLaunch: (node: Extract<TimelineNode, { kind: 'practice' }>) => void;
}) {
  const Icon = node.variant === 'wordbank' ? RefreshCw : Dumbbell;

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative flex flex-col items-center text-center"
    >
      <span
        className="mb-1.5 px-3 py-0.5 rounded-full text-[11px] font-black border-2 whitespace-nowrap"
        style={{
          backgroundColor: node.unlocked ? 'var(--fever-soft)' : 'var(--surface)',
          borderColor: node.unlocked ? 'var(--fever)' : 'var(--border)',
          color: node.unlocked ? 'var(--fever)' : 'var(--ink-muted)',
        }}
      >
        {isArabic ? 'التدريب' : 'Practice'}
      </span>

      <button
        type="button"
        data-testid={`timeline-node-practice-${node.id}`}
        aria-disabled={!node.unlocked}
        onClick={() => onLaunch(node)}
        aria-label={isArabic ? node.titleAr : node.titleEn}
        className="relative rounded-2xl border-2 flex flex-col items-center justify-center font-black cursor-pointer transition-transform duration-150 active:translate-y-[4px]"
        style={{
          width: `${metrics.nodePx}px`,
          height: `${metrics.nodePx}px`,
          minWidth: '52px',
          minHeight: '52px',
          backgroundColor: node.unlocked ? 'var(--fever-soft)' : 'var(--surface-2)',
          borderColor: node.unlocked ? 'var(--fever)' : 'var(--border)',
          boxShadow: node.unlocked ? '0 5px 0 var(--fever-lip)' : '0 4px 0 var(--border)',
          color: node.unlocked ? 'var(--fever)' : 'var(--ink-muted)',
        }}
      >
        {node.unlocked ? (
          <Icon size={metrics.iconSize} />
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
        className={`mt-2.5 px-3.5 py-1.5 rounded-2xl border-2 font-bold text-center max-w-[190px] leading-snug break-words ${metrics.subLabelClass}`}
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: node.unlocked ? 'var(--fever)' : 'var(--border)',
          borderStyle: node.unlocked ? 'solid' : 'dashed',
          color: node.unlocked ? 'var(--ink)' : 'var(--ink-muted)',
        }}
      >
        {isArabic ? node.titleAr : node.titleEn}
      </div>
    </div>
  );
}

function BossTimelineNode({
  node,
  metrics,
  isArabic,
  onLaunch,
}: {
  node: Extract<TimelineNode, { kind: 'boss' }>;
  metrics: PresetMetrics;
  isArabic: boolean;
  onLaunch: (node: Extract<TimelineNode, { kind: 'boss' }>) => void;
}) {
  const Icon =
    node.variant === 'final' ? Crown : node.variant === 'workplace' ? Briefcase : Trophy;

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative flex flex-col items-center text-center"
    >
      <span
        className="mb-1.5 px-3 py-0.5 rounded-full text-[11px] font-black border-2 whitespace-nowrap inline-flex items-center gap-1"
        style={{
          backgroundColor: 'var(--gold)',
          borderColor: 'var(--gold)',
          color: 'var(--gold-ink)',
        }}
      >
        <Swords size={11} className="shrink-0" />
        <span>{isArabic ? 'التحديات' : 'Boss Challenge'}</span>
      </span>

      <button
        type="button"
        data-testid={`timeline-node-boss-${node.id}`}
        aria-disabled={!node.unlocked}
        onClick={() => onLaunch(node)}
        aria-label={isArabic ? node.titleAr : node.titleEn}
        className="relative rounded-[26px] border-2 flex flex-col items-center justify-center font-black cursor-pointer transition-transform duration-150 active:translate-y-[4px]"
        style={{
          width: `${metrics.bossPx}px`,
          height: `${metrics.bossPx}px`,
          minWidth: '56px',
          minHeight: '56px',
          backgroundColor: node.unlocked ? 'var(--gold-soft)' : 'var(--surface-2)',
          borderColor: node.unlocked ? 'var(--gold)' : 'var(--border)',
          boxShadow: node.unlocked ? '0 5px 0 var(--gold)' : '0 4px 0 var(--border)',
          color: node.unlocked ? 'var(--gold)' : 'var(--ink-muted)',
        }}
      >
        {node.unlocked ? (
          <Icon size={metrics.bossIconSize} />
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
        className={`mt-2.5 px-3.5 py-1.5 rounded-2xl border-2 font-black text-center max-w-[196px] leading-snug break-words ${metrics.subLabelClass}`}
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: node.unlocked ? 'var(--gold)' : 'var(--border)',
          borderStyle: node.unlocked ? 'solid' : 'dashed',
          color: node.unlocked ? 'var(--ink)' : 'var(--ink-muted)',
        }}
      >
        {isArabic ? node.titleAr : node.titleEn}
      </div>
    </div>
  );
}

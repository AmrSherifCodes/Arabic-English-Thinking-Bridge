// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Crown,
  Dumbbell,
  Flame,
  Lock,
  MapPin,
  Play,
  RefreshCw,
  Shuffle,
  Star,
  Trophy,
} from 'lucide-react';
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
      variant: 'blitz' | 'story' | 'final';
      titleAr: string;
      titleEn: string;
    };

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
  const rankProgressPct = Math.min(100, Math.round(((xp % 120) / 120) * 100));
  const stageMilestones = [
    { id: 'm1', minDone: 1, icon: '🌱', ar: 'أول خطوة', en: 'First Step' },
    { id: 'm2', minDone: 3, icon: '🧱', ar: 'باني الجمل', en: 'Builder' },
    { id: 'm3', minDone: 5, icon: '🎙️', ar: 'متحدث واثق', en: 'Speaker' },
    { id: 'm4', minDone: Math.min(8, totalLevels), icon: '👑', ar: 'بطل اللغة', en: 'Master' },
  ];

  const handleLaunchLesson = (lvl: CognitiveLevelDefinition, nextStage: CognitiveStageKey) => {
    haptics.tap();
    soundFX.playChipSelect();
    onLaunchLevel(lvl, nextStage);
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
          ? `🔒 أكمل المستوى ${Math.max(1, node.anchorLevel.levelNumber - 1)} لفتح ${node.titleAr}`
          : `🔒 Complete Level ${Math.max(1, node.anchorLevel.levelNumber - 1)} to unlock ${node.titleEn}`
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
          ? `🔒 أكمل المستوى ${Math.max(1, node.anchorLevel.levelNumber - 1)} لفتح ${node.titleAr}`
          : `🔒 Complete Level ${Math.max(1, node.anchorLevel.levelNumber - 1)} to unlock ${node.titleEn}`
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
        <div className="text-sm font-black">
          {isArabic ? '⏳ جاري تجهيز حزمة اللغة...' : '⏳ Loading language pack...'}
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
      {/* 5-Second Clarity Hero Beacon */}
      <div
        className="tb-card-elevated rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3.5"
        style={{
          borderColor: 'var(--accent)',
          background: 'linear-gradient(135deg, var(--accent-soft), var(--surface))',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 animate-anticipate"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <MapPin size={24} />
          </div>
          <div className="min-w-0 text-start">
            <div
              className="text-xs font-black flex items-center gap-1.5 tabular-nums"
              style={{ color: 'var(--accent)' }}
            >
              <span>
                📍{' '}
                {isArabic
                  ? `أنت هنا الآن (المستوى ${activeLevelNumber} من ${totalLevels})`
                  : `You are here (Level ${activeLevelNumber} of ${totalLevels})`}
              </span>
            </div>
            <h2
              className="text-base sm:text-lg font-black truncate"
              style={{ color: 'var(--ink)' }}
            >
              {activeLvl ? (isArabic ? activeLvl.titleAr : activeLvl.titleEn) : ''}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
            className={`${metrics.ctaMinH} px-5 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald shrink-0`}
          >
            <Play size={16} className="fill-current" />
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
              className={`${metrics.ctaMinH} px-4 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0`}
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--fever)',
                color: 'var(--fever)',
              }}
            >
              <Shuffle size={15} className="shrink-0" />
              <span>{isArabic ? 'ولّد مستوى جديد' : 'Generate Fresh Level'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Animated Level-Up Progress + Unlockable Stage Milestones Strip */}
      <section
        data-testid="progression-momentum-strip"
        className="tb-card-calm rounded-3xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="px-2.5 py-1 rounded-xl text-xs font-black inline-flex items-center gap-1"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Award size={14} />
              <span>{isArabic ? `الرتبة ${playerRank}` : `Rank ${playerRank}`}</span>
            </span>
            <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? `${xp % 120}/120 للرتبة الجاية` : `${xp % 120}/120 to next rank`}
            </span>
          </div>

          <span
            className="px-2.5 py-1 rounded-xl text-xs font-black inline-flex items-center gap-1 border"
            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--border)', color: 'var(--gold)' }}
          >
            <Flame size={13} />
            <span className="tabular-nums">
              {isArabic ? `سلسلة ${streak} يوم` : `${streak}d streak`}
            </span>
          </span>
        </div>

        {/* Animated XP Progress Bar */}
        <div
          className="h-2.5 w-full rounded-full overflow-hidden border"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.max(8, rankProgressPct)}%`,
              backgroundColor: 'var(--fever)',
            }}
          />
        </div>

        {/* Unlockable Stage Milestone Badges */}
        <div className="grid grid-cols-4 gap-1.5">
          {stageMilestones.map((m) => {
            const unlocked = completedLevelsCount >= m.minDone;
            return (
              <div
                key={m.id}
                className="px-2 py-2 rounded-2xl border text-center flex flex-col items-center gap-0.5 transition-all"
                style={{
                  backgroundColor: unlocked ? 'var(--fever-soft)' : 'var(--bg)',
                  borderColor: unlocked ? 'var(--fever)' : 'var(--border)',
                  opacity: unlocked ? 1 : 0.65,
                }}
              >
                <span className="text-base leading-none" aria-hidden="true">
                  {unlocked ? m.icon : '🔒'}
                </span>
                <span
                  className="text-[10px] font-black leading-tight"
                  style={{ color: unlocked ? 'var(--fever)' : 'var(--ink-muted)' }}
                >
                  {isArabic ? m.ar : m.en}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Unified Node Type Legend (Lesson / Practice / Boss) */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-2">
        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-black border inline-flex items-center gap-1.5"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          <BookOpen size={12} />
          <span>{isArabic ? 'درس أساسي' : 'Lesson'}</span>
        </span>
        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-black border inline-flex items-center gap-1.5"
          style={{
            backgroundColor: 'var(--fever-soft)',
            borderColor: 'var(--fever)',
            color: 'var(--fever)',
          }}
        >
          <Dumbbell size={12} />
          <span>{isArabic ? 'التدريب' : 'Practice'}</span>
        </span>
        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-black border inline-flex items-center gap-1.5"
          style={{
            backgroundColor: 'var(--gold-soft)',
            borderColor: 'var(--gold)',
            color: 'var(--gold)',
          }}
        >
          <Trophy size={12} />
          <span>{isArabic ? 'التحديات' : 'Boss Challenge'}</span>
        </span>
      </div>

      {/* Duolingo-Style Winding Vertical Timeline */}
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
            const patternOffset = S_CURVE_PATTERN[idx % S_CURVE_PATTERN.length];
            const shiftPct = patternOffset * metrics.offsetPct;
            const nextNode = timelineNodes[idx + 1];
            const nextPatternOffset =
              nextNode !== undefined ? S_CURVE_PATTERN[(idx + 1) % S_CURVE_PATTERN.length] : 0;
            const nextShiftPct = nextPatternOffset * metrics.offsetPct;

            const startX = 160 + (shiftPct / 100) * 320;
            const endX = 160 + (nextShiftPct / 100) * 320;
            const midY = metrics.connectorH / 2;
            const pathCompleted = node.completed;

            return (
              <React.Fragment key={node.id}>
                <div
                  className="w-full flex flex-col items-center"
                  style={{
                    transform: `translate3d(${shiftPct}%, 0, 0)`,
                  }}
                >
                  {node.kind === 'lesson' && (
                    <LessonTimelineNode
                      node={node}
                      metrics={metrics}
                      isArabic={isArabic}
                      onLaunch={handleLaunchLesson}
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
                      stroke={pathCompleted ? 'var(--accent)' : 'var(--border)'}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={pathCompleted ? undefined : '7 7'}
                    />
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
  onLaunch,
}: {
  node: Extract<TimelineNode, { kind: 'lesson' }>;
  metrics: PresetMetrics;
  isArabic: boolean;
  onLaunch: (lvl: CognitiveLevelDefinition, stage: CognitiveStageKey) => void;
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
          className="tb-beacon-float mb-2 px-3 py-1 rounded-full text-[11px] font-black border whitespace-nowrap shadow-sm"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
            borderColor: 'var(--accent-lip)',
          }}
        >
          📍 {isArabic ? 'أنت هنا الآن' : 'You are here'}
        </div>
      )}

      {completed && (
        <div
          className="flex items-center gap-0.5 mb-1 px-2 py-0.5 rounded-full border"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--gold)' }}
          aria-label={`${stars} stars`}
        >
          {[1, 2, 3].map((slot) => (
            <Star
              key={slot}
              size={12}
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
            className="tb-beacon-ring absolute -inset-2 rounded-full border-2 pointer-events-none"
            style={{ borderColor: 'var(--accent)' }}
          />
        )}

        <button
          type="button"
          data-testid={`road-level-card-${lvl.id}`}
          disabled={!canLaunch}
          onClick={() => canLaunch && onLaunch(lvl, nextStage)}
          aria-label={
            isArabic
              ? `المستوى ${lvl.levelNumber}: ${lvl.titleAr}`
              : `Level ${lvl.levelNumber}: ${lvl.titleEn}`
          }
          className={`relative rounded-full border-[3px] flex flex-col items-center justify-center font-black tb-node-press ${
            isCurrent
              ? 'tb-btn-3d cursor-pointer'
              : canLaunch
                ? 'cursor-pointer'
                : 'cursor-not-allowed opacity-70'
          }`}
          style={{
            width: `${metrics.nodePx}px`,
            height: `${metrics.nodePx}px`,
            minWidth: '48px',
            minHeight: '48px',
            backgroundColor: isCurrent
              ? 'var(--accent)'
              : completed
                ? 'var(--accent-soft)'
                : 'var(--surface-2)',
            borderColor: isCurrent
              ? 'var(--accent-lip)'
              : completed
                ? 'var(--accent)'
                : 'var(--border)',
            color: isCurrent
              ? 'var(--accent-ink)'
              : completed
                ? 'var(--accent)'
                : 'var(--ink-muted)',
          }}
        >
          {completed ? (
            <Check size={metrics.iconSize} strokeWidth={3} />
          ) : unlocked ? (
            <BookOpen size={metrics.iconSize} />
          ) : (
            <Lock size={Math.max(18, metrics.iconSize - 4)} />
          )}
          <span className="text-[10px] font-black leading-none mt-0.5 tabular-nums">
            {isArabic ? `مستوى ${lvl.levelNumber}` : `${lvl.cefr} · ${lvl.levelNumber}`}
          </span>
        </button>
      </div>

      {/* Stage progress dots */}
      <div className="flex items-center gap-1 mt-1.5" aria-hidden="true">
        {STAGE_ORDER.map((sKey) => {
          const stageDone = completedStages.includes(sKey);
          return (
            <span
              key={sKey}
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: stageDone ? 'var(--accent)' : 'var(--border)',
              }}
            />
          );
        })}
      </div>

      {/* Concise label pill */}
      <div
        className={`mt-1.5 px-3 py-1 rounded-2xl border font-black text-center max-w-[168px] leading-snug break-words ${metrics.labelClass}`}
        style={{
          backgroundColor: isCurrent ? 'var(--accent-soft)' : 'var(--bg)',
          borderColor: isCurrent ? 'var(--accent)' : 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        {isArabic ? lvl.titleAr : lvl.titleEn}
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
        className="mb-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap"
        style={{
          backgroundColor: 'var(--fever-soft)',
          borderColor: 'var(--fever)',
          color: 'var(--fever)',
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
        className={`relative rounded-2xl border-2 flex flex-col items-center justify-center font-black tb-node-press cursor-pointer ${
          node.unlocked ? 'tb-btn-3d' : 'opacity-70'
        }`}
        style={{
          width: `${metrics.nodePx}px`,
          height: `${metrics.nodePx}px`,
          minWidth: '48px',
          minHeight: '48px',
          backgroundColor: node.unlocked ? 'var(--fever-soft)' : 'var(--surface-2)',
          borderColor: node.unlocked ? 'var(--fever)' : 'var(--border)',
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
            className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full flex items-center justify-center border"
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
        className={`mt-1.5 px-3 py-1 rounded-2xl border font-bold text-center max-w-[168px] leading-snug break-words ${metrics.subLabelClass}`}
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: node.unlocked ? 'var(--fever)' : 'var(--border)',
          color: 'var(--ink)',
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
  const Icon = node.variant === 'final' ? Crown : Trophy;

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative flex flex-col items-center text-center"
    >
      <span
        className="mb-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap"
        style={{
          backgroundColor: 'var(--gold)',
          borderColor: 'var(--gold)',
          color: 'var(--gold-ink)',
        }}
      >
        ⚔️ {isArabic ? 'التحديات' : 'Boss Challenge'}
      </span>

      <button
        type="button"
        data-testid={`timeline-node-boss-${node.id}`}
        aria-disabled={!node.unlocked}
        onClick={() => onLaunch(node)}
        aria-label={isArabic ? node.titleAr : node.titleEn}
        className={`relative rounded-3xl border-[3px] flex flex-col items-center justify-center font-black tb-node-press cursor-pointer ${
          node.unlocked ? 'tb-btn-3d' : 'opacity-70'
        }`}
        style={{
          width: `${metrics.bossPx}px`,
          height: `${metrics.bossPx}px`,
          minWidth: '48px',
          minHeight: '48px',
          backgroundColor: node.unlocked ? 'var(--gold-soft)' : 'var(--surface-2)',
          borderColor: node.unlocked ? 'var(--gold)' : 'var(--border)',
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
            className="absolute -top-1.5 -end-1.5 w-6 h-6 rounded-full flex items-center justify-center border"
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
        className={`mt-1.5 px-3 py-1 rounded-2xl border font-black text-center max-w-[176px] leading-snug break-words ${metrics.subLabelClass}`}
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: node.unlocked ? 'var(--gold)' : 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        {isArabic ? node.titleAr : node.titleEn}
      </div>
    </div>
  );
}

// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Lock,
  Plus,
  Scale,
  Shield,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { NAHW_LEVELS, getNahwLevelById } from './data';
import {
  getLevelProgress,
  getMasteryStats,
  isLevelUnlocked,
  loadNahwState,
  markStageCompleted,
  recordBossResult,
  saveNahwState,
} from './nahwEngine';
import type { AnalyzedWord, NahwAcademyState, NahwStage, NahwTopTab } from './types';
import { IrabInspectorPopover } from './components/TapToInspectSentence';
import { StageConceptCards } from './components/StageConceptCards';
import { StageIrabPicker } from './components/StageIrabPicker';
import { StageBossChallenge } from './components/StageBossChallenge';
import { SarfCheatSheetSandbox } from './components/SarfCheatSheetSandbox';
import { RescueHelpButton } from '../../components/RescueSheetModal';

export interface NahwAcademyViewProps {
  onBack: () => void;
  onOpenModules?: () => void;
  onOpenRescue?: () => void;
  onXpEarned?: (xp: number) => void;
  onToast?: (ar: string, en: string) => void;
}

export function NahwAcademyView({ onBack, onOpenModules, onOpenRescue, onXpEarned, onToast }: NahwAcademyViewProps) {
  const [academyState, setAcademyState] = useState<NahwAcademyState>(() => loadNahwState());
  const [topTab, setTopTab] = useState<NahwTopTab>('road');
  const [activeLevelId, setActiveLevelId] = useState<number | null>(null);
  const [activeStage, setActiveStage] = useState<NahwStage>('concepts');
  const [inspectedWord, setInspectedWord] = useState<AnalyzedWord | null>(null);
  const [freeReviewMode, setFreeReviewMode] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem('tb.nahwFreeReview.v1') === 'true';
    } catch {
      return false;
    }
  });

  const toggleFreeReviewMode = () => {
    setFreeReviewMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('tb.nahwFreeReview.v1', next ? 'true' : 'false');
      } catch {}
      onToast?.(
        next ? '🔓 تم تفعيل وضع المراجعة الحرة — جميع المستويات مفتوحة الآن!' : '🔒 تم العودة للمسار المتدرّج.',
        next ? '🔓 Free Review Mode enabled — all levels unlocked!' : '🔒 Returned to guided progression.'
      );
      return next;
    });
  };

  useEffect(() => {
    saveNahwState(academyState);
  }, [academyState]);

  const mastery = useMemo(() => getMasteryStats(academyState), [academyState]);
  const activeLevel = useMemo(
    () => (activeLevelId ? getNahwLevelById(activeLevelId) : undefined),
    [activeLevelId]
  );

  const openLevel = (levelId: number) => {
    if (!freeReviewMode && !isLevelUnlocked(academyState, levelId)) {
      onToast?.('أكمل تحدي المستوى السابق أو فعّل «وضع المراجعة الحرة» بالأعلى لفتح أي مستوى مباشرة 🔒', 'Complete the previous challenge or enable Free Review Mode above to open any level');
      return;
    }
    const progress = getLevelProgress(academyState, levelId);
    setActiveLevelId(levelId);
    setActiveStage(
      !progress.conceptsDone ? 'concepts' : !progress.pickerDone ? 'picker' : 'boss'
    );
    setInspectedWord(null);
    try {
      window.scrollTo(0, 0);
    } catch {}
  };

  const handleCompleteConcepts = () => {
    if (!activeLevel) return;
    const { nextState, xpAwarded } = markStageCompleted(academyState, activeLevel.id, 'concepts');
    setAcademyState(nextState);
    if (xpAwarded > 0) {
      onXpEarned?.(xpAwarded);
      onToast?.(`✨ +${xpAwarded} نقطة لإتقان القواعد!`, `✨ +${xpAwarded} XP for mastering concepts!`);
    }
    setActiveStage('picker');
    try {
      window.scrollTo(0, 0);
    } catch {}
  };

  const handleCompletePicker = () => {
    if (!activeLevel) return;
    const { nextState, xpAwarded } = markStageCompleted(academyState, activeLevel.id, 'picker');
    setAcademyState(nextState);
    if (xpAwarded > 0) {
      onXpEarned?.(xpAwarded);
      onToast?.(`🎯 +${xpAwarded} نقطة للتدريب التفاعلي!`, `🎯 +${xpAwarded} XP for interactive I'rab!`);
    }
    setActiveStage('boss');
    try {
      window.scrollTo(0, 0);
    } catch {}
  };

  const handleFinishBoss = (correctCount: number, shieldsLeft: number) => {
    if (!activeLevel) {
      return { passed: false, xpAwarded: 0, unlockedNextLevel: false };
    }
    const result = recordBossResult(
      academyState,
      activeLevel.id,
      correctCount,
      shieldsLeft,
      activeLevel.xpReward
    );
    setAcademyState(result.nextState);
    if (result.xpAwarded > 0) {
      onXpEarned?.(result.xpAwarded);
      onToast?.(
        result.unlockedNextLevel
          ? `🏆 +${result.xpAwarded} نقطة · تم فتح المستوى ${activeLevel.id + 1}!`
          : `🏆 +${result.xpAwarded} نقطة لإتقان تحدي النحو!`,
        `🏆 +${result.xpAwarded} XP earned in Nahw Academy!`
      );
    }
    return {
      passed: result.passed,
      xpAwarded: result.xpAwarded,
      unlockedNextLevel: result.unlockedNextLevel,
    };
  };

  // Android hardware back unwinds word inspector -> active level before leaving Nahw Academy
  useEffect(() => {
    const onHardwareBack = (e: Event) => {
      if (inspectedWord) {
        e.preventDefault();
        setInspectedWord(null);
      } else if (activeLevelId !== null) {
        e.preventDefault();
        setActiveLevelId(null);
      }
    };
    window.addEventListener('tb:hardware-back', onHardwareBack);
    return () => window.removeEventListener('tb:hardware-back', onHardwareBack);
  }, [inspectedWord, activeLevelId]);

  return (
    <div
      data-testid="nahw-academy-view"
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip pb-[calc(4rem+env(safe-area-inset-bottom,0px))]"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
      dir="rtl"
      lang="ar"
    >
      {/* Sticky Top Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md pt-[env(safe-area-inset-top,0px)]"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className="mx-auto max-w-4xl px-3 sm:px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (activeLevelId !== null) {
                  setActiveLevelId(null);
                  setInspectedWord(null);
                } else {
                  onBack();
                }
              }}
              className="min-h-[48px] min-w-[48px] shrink-0 rounded-2xl border flex items-center justify-center cursor-pointer active:scale-[0.98] transition"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              aria-label={activeLevelId !== null ? 'العودة لخريطة المستويات' : 'العودة للتطبيق'}
            >
              <ArrowRight size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black truncate" style={{ color: 'var(--ink)' }}>
                {activeLevel ? `المستوى ${activeLevel.id}: ${activeLevel.title}` : 'تعلّم النحو والصرف'}
              </h1>
              <p className="text-[11px] sm:text-xs font-semibold truncate" style={{ color: 'var(--ink-muted)' }}>
                {activeLevel
                  ? activeLevel.subtitle
                  : 'فصحى مشكّلة + شرح مصري بسيط · يعمل ١٠٠٪ بدون إنترنت'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenModules && (
              <button
                type="button"
                data-testid="nahw-modules-btn"
                onClick={onOpenModules}
                aria-label="الأقسام"
                className="min-h-[48px] px-3 rounded-2xl border font-black text-xs inline-flex items-center gap-1 whitespace-nowrap cursor-pointer active:scale-95 transition shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <Plus size={15} style={{ color: 'var(--accent)' }} className="shrink-0" />
                <span>الأقسام</span>
              </button>
            )}
            <span
              className="hidden sm:inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-black"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--gold)' }}
            >
              <Zap size={14} />
              {academyState.totalNahwXp} نقطة
            </span>
            {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={true} />}
          </div>
        </div>

        {/* Top Mode Tabs (only when on hub view) */}
        {activeLevelId === null && (
          <div className="mx-auto max-w-4xl px-3 sm:px-5 pb-3">
            <div
              className="grid grid-cols-2 gap-2 rounded-2xl border p-1.5"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={() => setTopTab('road')}
                className="min-h-[48px] rounded-xl px-3 py-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition cursor-pointer"
                style={
                  topTab === 'road'
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                <Compass size={16} className="shrink-0" />
                خريطة إتقان النحو
              </button>
              <button
                type="button"
                onClick={() => setTopTab('sandbox')}
                className="min-h-[48px] rounded-xl px-3 py-2 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition cursor-pointer"
                style={
                  topTab === 'sandbox'
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                <Scale size={16} className="shrink-0" />
                الميزان الصرفي ومفاتيح الإعراب
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-4xl px-3 sm:px-5 pt-5 space-y-5">
        {/* =============================================================== */}
        {/* VIEW A: ACTIVE LEVEL 3-STAGE LOOP                               */}
        {/* =============================================================== */}
        {activeLevel ? (
          <div className="space-y-5">
            {/* 3-Stage Stepper Tabs */}
            <div
              className="grid grid-cols-3 gap-2 rounded-2xl border p-1.5"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              {(
                [
                  { id: 'concepts', label: '١. الفكرة ببساطة', icon: BookOpen },
                  { id: 'picker', label: '٢. أعربها بنفسك', icon: Sparkles },
                  { id: 'boss', label: '٣. تحدي المستوى', icon: Shield },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const progress = getLevelProgress(academyState, activeLevel.id);
                const done =
                  (tab.id === 'concepts' && progress.conceptsDone) ||
                  (tab.id === 'picker' && progress.pickerDone) ||
                  (tab.id === 'boss' && progress.bossCompleted);
                const isActive = activeStage === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveStage(tab.id)}
                    className="min-h-[48px] rounded-xl px-2 py-2 text-[11px] sm:text-xs font-black flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition cursor-pointer border"
                    style={
                      isActive
                        ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                        : done
                          ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }
                          : { backgroundColor: 'transparent', color: 'var(--ink-muted)', borderColor: 'transparent' }
                    }
                  >
                    <Icon size={15} className="shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeStage === 'concepts' && (
              <StageConceptCards
                key={`concepts-${activeLevel.id}`}
                concepts={activeLevel.concepts}
                alreadyDone={getLevelProgress(academyState, activeLevel.id).conceptsDone}
                selectedWord={inspectedWord}
                onSelectWord={setInspectedWord}
                onCompleteStage={handleCompleteConcepts}
              />
            )}

            {activeStage === 'picker' && (
              <StageIrabPicker
                key={`picker-${activeLevel.id}`}
                questions={activeLevel.pickerQuestions}
                onCompleteStage={handleCompletePicker}
              />
            )}

            {activeStage === 'boss' && (
              <StageBossChallenge
                key={`boss-${activeLevel.id}`}
                levelId={activeLevel.id}
                levelTitle={activeLevel.title}
                xpReward={activeLevel.xpReward}
                questions={activeLevel.bossQuestions}
                onFinishBoss={handleFinishBoss}
                onGoToNextLevel={
                  activeLevel.id < NAHW_LEVELS.length
                    ? () => openLevel(activeLevel.id + 1)
                    : undefined
                }
                onBackToRoad={() => setActiveLevelId(null)}
              />
            )}
          </div>
        ) : topTab === 'sandbox' ? (
          /* ============================================================= */
          /* VIEW B: QUICK REFERENCE SANDBOX                               */
          /* ============================================================= */
          <SarfCheatSheetSandbox />
        ) : (
          /* ============================================================= */
          /* VIEW C: 10-LEVEL HIERARCHICAL MASTERY ROAD                    */
          /* ============================================================= */
          <div className="space-y-5">
            {/* Hero Mastery Progress Banner */}
            <section
              className="rounded-3xl border p-4 sm:p-6 space-y-4 shadow-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                  >
                    <Sparkles size={13} />
                    النحو والصرف ببساطة — بدون تعقيد الكتب
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black pt-1" style={{ color: 'var(--ink)' }}>
                    خريطة إتقان النحو (١٠ مستويات)
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    افهم سرّ الإعراب بأمثلة فصحى مشكّلة وشرح مصري قريب من القلب، واضغط على أي كلمة تكشف لك سرّها فوراً!
                  </p>
                </div>

                <div
                  className="rounded-2xl border px-4 py-3 text-center shrink-0"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  <div className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>إنجازك</div>
                  <div className="text-2xl font-black" style={{ color: 'var(--accent)' }}>
                    {mastery.completedLevels}/{mastery.totalLevels}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                  <span>تقدّمك في الأكاديمية</span>
                  <span style={{ color: 'var(--gold)' }}>{mastery.percent}%</span>
                </div>
                <div
                  className="h-3 w-full rounded-full overflow-hidden border"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, mastery.percent)}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
              </div>

              {/* Free Review Mode Toggle for High-School / University Students */}
              <div
                className="flex items-center justify-between gap-3 pt-2 border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                    وضع المراجعة الحرة
                  </div>
                  <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                    لطلاب الثانوي والجامعة — افتح أي مستوى مباشرة بدون انتظار
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={freeReviewMode}
                  data-testid="nahw-free-review-toggle"
                  onClick={toggleFreeReviewMode}
                  className="min-h-[48px] px-4 rounded-2xl border text-xs font-black shrink-0 cursor-pointer transition active:scale-95"
                  style={
                    freeReviewMode
                      ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }
                  }
                >
                  {freeReviewMode ? 'مُفعّل ✓' : 'تفعيل'}
                </button>
              </div>
            </section>

            {/* 10-Level Vertical Path */}
            <ol className="space-y-3">
              {NAHW_LEVELS.map((level) => {
                const unlocked = freeReviewMode || isLevelUnlocked(academyState, level.id);
                const progress = getLevelProgress(academyState, level.id);
                const isCurrent = unlocked && !progress.bossCompleted && level.id === academyState.unlockedLevelId;

                return (
                  <li key={level.id}>
                    <button
                      type="button"
                      onClick={() => openLevel(level.id)}
                      className={`w-full min-h-[84px] rounded-3xl border p-4 text-right transition-all active:scale-[0.98] flex items-center gap-3.5 cursor-pointer ${
                        unlocked ? '' : 'opacity-65'
                      }`}
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: progress.bossCompleted
                          ? 'var(--accent)'
                          : isCurrent
                            ? 'var(--gold)'
                            : 'var(--border)',
                        boxShadow: isCurrent
                          ? '0 0 0 2px color-mix(in srgb, var(--gold) 28%, transparent)'
                          : undefined,
                      }}
                    >
                      {/* Level Badge */}
                      <div
                        className="h-14 w-14 rounded-2xl shrink-0 flex flex-col items-center justify-center border font-black"
                        style={
                          progress.bossCompleted
                            ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                            : isCurrent
                              ? { backgroundColor: 'var(--surface-2)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                              : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                        }
                      >
                        {unlocked ? (
                          <span className="text-2xl leading-none">{level.icon}</span>
                        ) : (
                          <Lock size={20} />
                        )}
                      </div>

                      {/* Title + Subtitle + Stage Pills */}
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-black" style={{ color: 'var(--gold)' }}>
                            المستوى {level.id}
                          </span>
                          {progress.bossCompleted && (
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                            >
                              <CheckCircle2 size={11} />
                              مُتقَن
                            </span>
                          )}
                          {isCurrent && (
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                              style={{ backgroundColor: 'var(--surface-2)', color: 'var(--gold)' }}
                            >
                              محطتك الحالية
                            </span>
                          )}
                        </div>

                        <div className="text-base sm:text-lg font-black break-words" style={{ color: 'var(--ink)' }}>
                          {level.title}
                        </div>
                        <p className="text-xs font-semibold break-words" style={{ color: 'var(--ink-muted)' }}>
                          {level.subtitle}
                        </p>

                        {/* 3-stage mini indicators */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span
                            className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                            style={
                              progress.conceptsDone
                                ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                                : { backgroundColor: 'var(--bg)', color: 'var(--ink-muted)' }
                            }
                          >
                            ١. الفكرة
                          </span>
                          <span
                            className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                            style={
                              progress.pickerDone
                                ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                                : { backgroundColor: 'var(--bg)', color: 'var(--ink-muted)' }
                            }
                          >
                            ٢. أعربها
                          </span>
                          <span
                            className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                            style={
                              progress.bossCompleted
                                ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                                : { backgroundColor: 'var(--bg)', color: 'var(--ink-muted)' }
                            }
                          >
                            ٣. التحدي 🛡️
                          </span>
                        </div>
                      </div>

                      {/* XP / Trophy pill */}
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <span
                          className="rounded-xl border px-2.5 py-1 text-xs font-black"
                          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--gold)' }}
                        >
                          +{level.xpReward} نقطة
                        </span>
                        {progress.bossCompleted && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                            <Trophy size={12} />
                            {progress.bestBossScore}/5
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </main>

      {/* Tap-to-Inspect Bottom Popover */}
      <IrabInspectorPopover word={inspectedWord} onClose={() => setInspectedWord(null)} />
    </div>
  );
}

// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Link2,
  Moon,
  PenTool,
  Plus,
  Settings,
  Signpost,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import { LITERACY_COACH_LINES, LITERACY_STAGES } from './data/literacyCurriculum';
import { speakCoach, stopLiteracyAudio } from './literacyAudio';
import {
  addUniqueProgressItem,
  loadLiteracyProgress,
  markStageDone,
  saveLiteracyProgress,
} from './literacyStorage';
import type { LiteracyProgressState, LiteracyStageId } from './types';
import { VoiceGuideBanner } from './components/VoiceGuideBanner';
import { Stage1Letters } from './components/Stage1Letters';
import { Stage2Tashkeel } from './components/Stage2Tashkeel';
import { Stage3Stitching } from './components/Stage3Stitching';
import { Stage4MaddSukoon } from './components/Stage4MaddSukoon';
import { Stage5DailyLife } from './components/Stage5DailyLife';
import { Stage6FirstReading } from './components/Stage6FirstReading';
import { KindergartenStudio } from './components/KindergartenStudio';
import { RescueHelpButton } from '../../components/RescueSheetModal';
import { isChildProfile } from '../../utils/ageProfile';
import { useThemeStore } from '../gamification/themeStore';

export interface LiteracyHubViewProps {
  onBack: () => void;
  onOpenModules?: () => void;
  onOpenRescue?: () => void;
  onOpenSettings?: () => void;
  onXpEarned?: (xp: number) => void;
  sharedXp?: number;
  onToast?: (ar: string, en: string) => void;
}

function readProgressionXp(): number | null {
  try {
    const raw = localStorage.getItem('tb.progressionState');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { xp?: unknown };
    return typeof parsed?.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : null;
  } catch {
    return null;
  }
}

function StageIcon({ id }: { id: LiteracyStageId }) {
  const props = { size: 26, strokeWidth: 2.2, className: 'shrink-0' };
  switch (id) {
    case 1:
      return <PenTool {...props} />;
    case 2:
      return <Sparkles {...props} />;
    case 3:
      return <Link2 {...props} />;
    case 4:
      return <Volume2 {...props} />;
    case 5:
      return <Signpost {...props} />;
    case 6:
      return <BookOpen {...props} />;
  }
}

export const LiteracyHubView: React.FC<LiteracyHubViewProps> = ({
  onBack,
  onOpenModules,
  onOpenRescue,
  onOpenSettings,
  onXpEarned,
  sharedXp,
  onToast,
}) => {
  const { isDark, toggleLightDark } = useThemeStore();
  const [progress, setProgress] = useState<LiteracyProgressState>(() => loadLiteracyProgress());
  const [activeStage, setActiveStage] = useState<LiteracyStageId | null>(null);
  const [literacyMode, setLiteracyMode] = useState<'adult' | 'kg'>(() =>
    isChildProfile() ? 'kg' : 'adult'
  );

  useEffect(() => {
    saveLiteracyProgress(progress);
  }, [progress]);

  useEffect(() => {
    return () => {
      stopLiteracyAudio();
    };
  }, []);

  const handleOpenStage = (stageId: LiteracyStageId) => {
    stopLiteracyAudio();
    setActiveStage(stageId);
    setProgress((prev) => ({ ...prev, lastStageId: stageId }));
    try {
      window.scrollTo(0, 0);
    } catch {
      // Ignore in jsdom
    }
  };

  const handleBackPress = () => {
    stopLiteracyAudio();
    if (activeStage !== null) {
      setActiveStage(null);
      try {
        window.scrollTo(0, 0);
      } catch {
        // Ignore in jsdom
      }
      return;
    }
    onBack();
  };

  const awardItemProgress = <
    K extends
    | 'practicedLetters'
    | 'masteredTashkeelIds'
    | 'stitchedWordIds'
    | 'masteredMaddIds'
    | 'practicedSignIds'
    | 'readSentenceIds',
  >(
    key: K,
    itemId: string,
    xp: number = 5
  ) => {
    setProgress((prev) => {
      const { nextState, awardedXp } = addUniqueProgressItem(prev, key, itemId, xp);
      if (awardedXp > 0) {
        onXpEarned?.(awardedXp);
      }
      return nextState;
    });
  };

  const handleStageComplete = (stageId: LiteracyStageId, nextStage?: LiteracyStageId) => {
    let gained = 0;
    setProgress((prev) => {
      const { nextState, awardedXp } = markStageDone(prev, stageId, 30);
      gained = awardedXp;
      return nextState;
    });
    if (gained > 0) {
      onXpEarned?.(gained);
      onToast?.(
        `✨ عاش يا بطل! +${gained} نقطة لإتمام المرحلة`,
        `✨ Great work! +${gained} XP for completing stage ${stageId}`
      );
    }
    if (nextStage) {
      setActiveStage(nextStage);
      try {
        window.scrollTo(0, 0);
      } catch {
        // Ignore
      }
    }
  };

  const activeStageMeta = activeStage
    ? LITERACY_STAGES.find((s) => s.id === activeStage)
    : undefined;

  // Stage 1: Zero-Scroll 100dvh Full-Screen Drawing Studio (Adult Literacy mode only)
  if (literacyMode === 'adult' && activeStage === 1) {
    return (
      <div data-testid="literacy-hub-view" className="h-[100dvh] w-full overflow-hidden">
        <Stage1Letters
          progress={progress}
          onBack={handleBackPress}
          onPracticeLetter={(id) => awardItemProgress('practicedLetters', id, 5)}
          onCompleteStage={() => handleStageComplete(1, 2)}
        />
      </div>
    );
  }

  return (
    <div
      data-testid="literacy-hub-view"
      dir="rtl"
      lang="ar"
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col pt-safe pb-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      {/* Top Bar */}
      <header
        className="sticky top-0 z-20 w-full backdrop-blur-md border-b px-3 sm:px-4 py-2.5"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          paddingTop: 'max(0.625rem, env(safe-area-inset-top, 0px))',
        }}
      >
        <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="literacy-back-btn"
            onClick={handleBackPress}
            aria-label={activeStage ? 'المراحل' : 'رجوع'}
            className="min-h-[48px] min-w-[48px] h-12 px-2.5 sm:px-3.5 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <ArrowRight size={18} className="shrink-0" />
            <span>{activeStage ? 'المراحل' : 'رجوع'}</span>
          </button>

          <div className="min-w-0 flex-1 text-center px-1">
            <h1 className="text-sm sm:text-lg font-black leading-tight truncate" style={{ color: 'var(--ink)' }}>
              {literacyMode === 'kg'
                ? 'ركن كي جي (٤–٦ سنوات)'
                : activeStageMeta
                  ? activeStageMeta.title
                  : 'محو الأمية للكبار'}
            </h1>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {onOpenModules && (
              <button
                type="button"
                data-testid="literacy-modules-btn"
                onClick={() => {
                  stopLiteracyAudio();
                  onOpenModules();
                }}
                aria-label="الأقسام"
                className="min-h-[48px] min-w-[48px] h-12 w-12 sm:w-auto sm:px-3 rounded-2xl border font-black text-xs inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer active:scale-95 transition shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <Plus size={17} style={{ color: 'var(--accent)' }} className="shrink-0" />
                <span className="hidden sm:inline">الأقسام</span>
              </button>
            )}
            <button
              type="button"
              data-testid="literacy-theme-toggle"
              onClick={toggleLightDark}
              aria-label={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border inline-flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--gold)' }}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {onOpenSettings && (
              <button
                type="button"
                data-testid="literacy-settings-btn"
                onClick={() => {
                  stopLiteracyAudio();
                  onOpenSettings();
                }}
                aria-label="الإعدادات"
                className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-2xl border inline-flex items-center justify-center cursor-pointer active:scale-95 transition shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <Settings size={18} />
              </button>
            )}
            <div
              className="hidden sm:flex min-h-[42px] px-2.5 rounded-2xl border font-black text-xs sm:text-sm items-center gap-1 shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
            >
              <Award size={15} className="shrink-0" />
              <span className="tabular-nums">{sharedXp ?? readProgressionXp() ?? progress.totalXp} نقطة</span>
            </div>
            {onOpenRescue && <RescueHelpButton onClick={onOpenRescue} isArabic={true} className="!h-12 !min-h-[48px] !w-12 !min-w-[48px] !px-0" />}
          </div>
        </div>
      </header>

      <main className="w-full max-w-2xl mx-auto flex-1 px-4 py-4 pb-10 flex flex-col gap-4">
        {/* Respectful Track Switcher: Adult Literacy vs Kindergarten (KG) */}
        {activeStage === null && (
          <div
            className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl border"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <button
              type="button"
              data-testid="literacy-mode-adult"
              onClick={() => {
                stopLiteracyAudio();
                setLiteracyMode('adult');
              }}
              className="min-h-[52px] px-3 rounded-xl text-xs sm:text-sm font-black cursor-pointer transition"
              style={
                literacyMode === 'adult'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              محو الأمية (كبار — خطوة بخطوة)
            </button>
            <button
              type="button"
              data-testid="literacy-mode-kg"
              onClick={() => {
                stopLiteracyAudio();
                setLiteracyMode('kg');
              }}
              className="min-h-[52px] px-3 rounded-xl text-xs sm:text-sm font-black cursor-pointer transition"
              style={
                literacyMode === 'kg'
                  ? { backgroundColor: 'var(--gold)', color: 'var(--gold-ink)' }
                  : { color: 'var(--ink-muted)' }
              }
            >
              🌟 ركن كي جي (٤–٦ سنوات)
            </button>
          </div>
        )}

        {literacyMode === 'kg' ? (
          <KindergartenStudio onXpEarned={onXpEarned} onToast={onToast} />
        ) : activeStage === null ? (
          <>
            {/* Hero Header */}
            <section
              className="tb-card-elevated w-full rounded-3xl p-5 flex flex-col gap-2 text-start"
              style={{ borderColor: 'var(--accent)' }}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--accent)' }}>
                <Sparkles size={14} />
                <span>تعليم هادئ بالصوت · خطوة بخطوة · بدون إنترنت</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                اتعلّم القراءة والكتابة
              </h2>
              <p className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                من أول حرف لحد ما تقرأ وتكتب لوحدك
              </p>

              <div className="pt-2 flex items-center justify-between text-xs sm:text-sm font-bold" style={{ color: 'var(--gold)' }}>
                <span>تقدّمك في الرحلة</span>
                <span>
                  <span dir="ltr" className="inline-block tabular-nums [unicode-bidi:isolate]">
                    {progress.completedStages.length} / 6
                  </span>{' '}
                  مراحل
                </span>
              </div>
              <div className="w-full h-3 rounded-full overflow-hidden border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ backgroundColor: 'var(--accent)', width: `${Math.round((progress.completedStages.length / 6) * 100)}%` }}
                />
              </div>
            </section>

            <VoiceGuideBanner text={LITERACY_COACH_LINES.hubWelcome} />

            {/* 6 Progressive Stage Cards */}
            <div className="flex flex-col gap-3.5">
              {LITERACY_STAGES.map((stage) => {
                const isDone = progress.completedStages.includes(stage.id);
                return (
                  <section
                    key={stage.id}
                    data-testid={`literacy-stage-card-${stage.id}`}
                    className="w-full rounded-3xl border p-4 flex flex-col gap-3.5"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: isDone ? 'var(--accent)' : 'var(--border)',
                      color: 'var(--ink)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0"
                          style={
                            isDone
                              ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                              : { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                          }
                        >
                          {isDone ? <CheckCircle2 size={28} /> : <StageIcon id={stage.id} />}
                        </div>
                        <div className="min-w-0 text-start">
                          <div className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                            المرحلة {stage.id}
                          </div>
                          <h3 className="text-lg sm:text-xl font-black leading-snug" style={{ color: 'var(--ink)' }}>
                            {stage.title}
                          </h3>
                          <p className="text-sm leading-relaxed mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                            {stage.subtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label={`اسمع وصف ${stage.title}`}
                        onClick={() =>
                          void speakCoach(`المرحلة ${stage.id}: ${stage.title}. ${stage.subtitle}`)
                        }
                        className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--accent)' }}
                      >
                        <Volume2 size={20} />
                      </button>
                    </div>

                    <button
                      type="button"
                      data-testid={`literacy-open-stage-${stage.id}`}
                      onClick={() => handleOpenStage(stage.id)}
                      className="w-full min-h-[56px] px-5 rounded-2xl border font-black text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
                      style={
                        isDone
                          ? { backgroundColor: 'var(--surface-2)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                          : { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      }
                    >
                      <span>{isDone ? 'راجع المرحلة تاني' : 'ابدأ المرحلة'}</span>
                    </button>
                  </section>
                );
              })}
            </div>
          </>
        ) : activeStage === 2 ? (
          <Stage2Tashkeel
            progress={progress}
            onMasterItem={(id) => awardItemProgress('masteredTashkeelIds', id, 5)}
            onCompleteStage={() => handleStageComplete(2, 3)}
          />
        ) : activeStage === 3 ? (
          <Stage3Stitching
            progress={progress}
            onStitchWord={(id) => awardItemProgress('stitchedWordIds', id, 6)}
            onCompleteStage={() => handleStageComplete(3, 4)}
          />
        ) : activeStage === 4 ? (
          <Stage4MaddSukoon
            progress={progress}
            onMasterWord={(id) => awardItemProgress('masteredMaddIds', id, 5)}
            onCompleteStage={() => handleStageComplete(4, 5)}
          />
        ) : activeStage === 5 ? (
          <Stage5DailyLife
            progress={progress}
            onSaveName={(name) => setProgress((prev) => ({ ...prev, savedName: name }))}
            onPracticeSign={(id) => awardItemProgress('practicedSignIds', id, 4)}
            onCompleteStage={() => handleStageComplete(5, 6)}
          />
        ) : (
          <Stage6FirstReading
            progress={progress}
            onReadSentence={(id) => awardItemProgress('readSentenceIds', id, 5)}
            onCompleteFatiha={() =>
              setProgress((prev) => ({ ...prev, fatihaCompleted: true }))
            }
            onCompleteStage={() => handleStageComplete(6)}
          />
        )}
      </main>
    </div>
  );
};

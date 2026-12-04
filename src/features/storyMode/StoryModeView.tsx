// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { speakText } from '../../utils/offlineTts';
import { soundFX } from '../../utils/soundFX';
import type {
  NpcMood,
  StoryChoiceBeat,
  StoryChoiceOption,
  StoryCulturalTrapBeat,
  StoryCulturalTrapOption,
  StoryEpisode,
  StoryForgeBeat,
  StoryJournalEntry,
  StoryLanguage,
  StoryProgressState,
  StoryPropBeat,
  StoryPropOption,
  StorySeason,
  WordGloss,
} from './types';
import {
  STORY_CITY_META,
  STORY_LANGUAGES,
  TIME_OF_DAY_META,
  adjustCastBond,
  getArticleBadgeStyle,
  getCastBond,
  getCompletedCountForLanguage,
  isEpisodeUnlocked,
  isWordInJournal,
  loadStoryJournal,
  loadStoryProgress,
  loadStorySeason,
  markEpisodeCompleted,
  recordCulturalTrapSave,
  recordStoryChoice,
  removeJournalEntry,
  resolveStoryLanguage,
  saveStoryProgress,
  toggleJournalWord,
  tokenizeDialogueLine,
  updateLastPlayedScene,
} from './storyEngine';
import { AtmosphericStageHeader } from './components/AtmosphericStageHeader';
import { CharacterMedallion } from './components/CharacterMedallion';
import {
  CulturalTrapCard,
  InteractivePropCard,
  SentenceForgeCard,
} from './components/InteractiveBeats';
import { PassportHubHeader } from './components/PassportHubHeader';
import { PassportStampFinale } from './components/PassportStampFinale';
import { PocketJournalDrawer } from './components/PocketJournalDrawer';
import { ShadowingControls } from './components/ShadowingControls';
import { isChildProfile } from '../../utils/ageProfile';

export interface StoryModeViewProps {
  targetLang: string;
  userCefrLevel?: string;
  isArabic?: boolean;
  onBack: () => void;
  onXpEarned?: (xp: number) => void;
  onToast?: (ar: string, en: string) => void;
  onOpenZombieStory?: () => void;
}

interface PopoverWordState {
  beatId: string;
  tokenIndex: number;
  gloss: WordGloss;
  quoteTarget: string;
  quoteAr?: string;
}

interface ChoiceFeedbackState {
  option: StoryChoiceOption;
  isRetry: boolean;
}

function triggerLightHaptic(): void {
  try {
    if (Capacitor.isNativePlatform()) {
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    }
  } catch {
    // Ignore haptic errors on unsupported devices
  }
}

export const StoryModeView: React.FC<StoryModeViewProps> = ({
  targetLang,
  userCefrLevel = 'A0',
  onBack,
  onXpEarned,
  onToast,
  onOpenZombieStory,
}) => {
  const initialLang = useMemo(() => resolveStoryLanguage(targetLang), [targetLang]);
  const [selectedLang, setSelectedLang] = useState<StoryLanguage>(initialLang);
  const [season, setSeason] = useState<StorySeason | null>(null);
  const [loadingSeason, setLoadingSeason] = useState<boolean>(true);
  const [progress, setProgress] = useState<StoryProgressState>(() => loadStoryProgress());
  const [journal, setJournal] = useState<StoryJournalEntry[]>(() => loadStoryJournal());
  const [journalOpen, setJournalOpen] = useState<boolean>(false);

  // Active Episode Player State
  const [activeEpisode, setActiveEpisode] = useState<StoryEpisode | null>(null);
  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [trustScore, setTrustScore] = useState<number>(60);
  const [liveMood, setLiveMood] = useState<NpcMood>('friendly');
  const [lastBondDelta, setLastBondDelta] = useState<number | null>(null);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(false); // Never auto-play on mount
  const [speechRate, setSpeechRate] = useState<0.8 | 1.0>(1.0);
  const [activeWord, setActiveWord] = useState<PopoverWordState | null>(null);

  // Per-beat interaction state
  const [resolvedChoices, setResolvedChoices] = useState<Record<string, ChoiceFeedbackState>>({});
  const [resolvedForges, setResolvedForges] = useState<Record<string, boolean>>({});
  const [resolvedProps, setResolvedProps] = useState<Record<string, StoryPropOption>>({});
  const [resolvedTraps, setResolvedTraps] = useState<Record<string, StoryCulturalTrapOption>>({});
  const [episodeBonusPoints, setEpisodeBonusPoints] = useState<number>(0);

  const [episodeCompletedSummary, setEpisodeCompletedSummary] = useState<{
    awardedXp: number;
    trustScore: number;
    isFirstCompletion: boolean;
  } | null>(null);

  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const lastAutoSpokenBeatRef = useRef<string | null>(null);
  const pendingResumeRef = useRef<{ episodeId: string; beatCount: number } | null>(null);

  // Sync initial language if targetLang changes externally before opening an episode
  useEffect(() => {
    if (!activeEpisode) {
      setSelectedLang(resolveStoryLanguage(targetLang));
    }
  }, [targetLang, activeEpisode]);

  // Lazy-load only the active language's story dataset
  useEffect(() => {
    let cancelled = false;
    setLoadingSeason(true);
    void loadStorySeason(selectedLang)
      .then((loaded) => {
        if (!cancelled) {
          setSeason(loaded);
          setLoadingSeason(false);

          const pending = pendingResumeRef.current;
          if (pending) {
            const found = loaded.episodes.find((ep) => ep.id === pending.episodeId);
            pendingResumeRef.current = null;
            if (found) {
              startEpisode(found, pending.beatCount);
            }
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadingSeason(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLang]);

  const currentBeat = activeEpisode ? activeEpisode.beats[revealedCount - 1] ?? null : null;
  const isAtEndOfBeats = Boolean(activeEpisode && revealedCount >= activeEpisode.beats.length);

  const isCurrentBeatPending = useMemo(() => {
    if (!currentBeat) return false;
    switch (currentBeat.kind) {
      case 'choice':
        return !resolvedChoices[currentBeat.id]?.option.isCorrect;
      case 'forge':
        return !resolvedForges[currentBeat.id];
      case 'prop':
        return !resolvedProps[currentBeat.id]?.isCorrect;
      case 'cultural_trap':
        return !resolvedTraps[currentBeat.id]?.isNatural;
      default:
        return false;
    }
  }, [currentBeat, resolvedChoices, resolvedForges, resolvedProps, resolvedTraps]);

  const pendingActionPrompt = useMemo(() => {
    if (!currentBeat) return '';
    switch (currentBeat.kind) {
      case 'choice':
        return 'اختار الرد الصح عشان تكمل المشهد 👆';
      case 'forge':
        return 'ركّب جملتك صح عشان تكمل المشهد 🧩';
      case 'prop':
        return 'افحص البطاقة واختار الإجابة الصح 🔍';
      case 'cultural_trap':
        return 'اكشف الفخ واختار التعبير الطبيعي 🧠';
      default:
        return '';
    }
  }, [currentBeat]);

  // Scroll smoothly when new beats appear
  useEffect(() => {
    if (activeEpisode && streamEndRef.current) {
      try {
        streamEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      } catch {
        // Ignore in jsdom
      }
    }
  }, [
    activeEpisode,
    revealedCount,
    resolvedChoices,
    resolvedForges,
    resolvedProps,
    resolvedTraps,
    episodeCompletedSummary,
  ]);

  // Optional auto-speak ONLY when user explicitly turned on `تشغيل تلقائي`
  useEffect(() => {
    if (!autoSpeak || !season || !currentBeat) return;
    if (lastAutoSpokenBeatRef.current === currentBeat.id) return;
    lastAutoSpokenBeatRef.current = currentBeat.id;

    if (currentBeat.kind === 'dialogue' && currentBeat.side !== 'narrator') {
      void speakText(currentBeat.text, season.ttsLang, speechRate);
    } else if (currentBeat.kind === 'choice') {
      void speakText(currentBeat.contextText, season.ttsLang, speechRate);
    }
  }, [autoSpeak, currentBeat, season, speechRate]);

  const handleToggleFreeBrowse = () => {
    setProgress((prev) => {
      const next: StoryProgressState = {
        ...prev,
        freeBrowseUnlocked: !prev.freeBrowseUnlocked,
      };
      saveStoryProgress(next);
      return next;
    });
  };

  const startEpisode = (ep: StoryEpisode, resumeBeatsCount: number = 1) => {
    lastAutoSpokenBeatRef.current = null;
    const clampedReveal = Math.min(ep.beats.length, Math.max(1, resumeBeatsCount));
    const leadMember = season?.cast.find((c) => c.id === ep.leadCastId);

    setActiveEpisode(ep);
    setRevealedCount(clampedReveal);
    setTrustScore(60);
    setLiveMood(leadMember?.initialMood ?? 'friendly');
    setLastBondDelta(null);
    setActiveWord(null);
    setResolvedChoices({});
    setResolvedForges({});
    setResolvedProps({});
    setResolvedTraps({});
    setEpisodeBonusPoints(0);
    setEpisodeCompletedSummary(null);
    setProgress((prev) => updateLastPlayedScene(prev, ep.lang, ep.id, clampedReveal));
  };

  const handleResumeLastScene = (
    lang: StoryLanguage,
    episodeId: string,
    beatIndex: number
  ) => {
    const resumeCount = Math.max(1, beatIndex);
    if (lang === selectedLang && season) {
      const ep = season.episodes.find((e) => e.id === episodeId) ?? season.episodes[0];
      if (ep) startEpisode(ep, resumeCount);
      return;
    }
    pendingResumeRef.current = { episodeId, beatCount: resumeCount };
    setSelectedLang(lang);
  };

  const handleSpeakLine = (text: string) => {
    if (!season) return;
    void speakText(text, season.ttsLang, speechRate);
  };

  const applyCastBondDelta = (castId: string | undefined, delta: number) => {
    const targetCastId = castId || activeEpisode?.leadCastId;
    if (!targetCastId || delta === 0) return;
    setLastBondDelta(delta);
    setProgress((prev) => adjustCastBond(prev, targetCastId, delta).state);
  };

  const handleSelectChoice = (beat: StoryChoiceBeat, option: StoryChoiceOption) => {
    setActiveWord(null);
    if (option.isCorrect) {
      soundFX.playCorrect();
      triggerLightHaptic();
      const nextTrust = Math.min(100, Math.max(20, trustScore + option.trustDelta));
      setTrustScore(nextTrust);
      setLiveMood(option.reactionMood ?? 'happy');
      applyCastBondDelta(beat.castId, Math.max(4, Math.round(option.trustDelta / 2)));
      setResolvedChoices((prev) => ({
        ...prev,
        [beat.id]: { option, isRetry: false },
      }));
      if (option.memoryTag) {
        setProgress((prev) => recordStoryChoice(prev, beat.choiceKey, option.memoryTag!));
      }
      if (autoSpeak && season) {
        void speakText(option.reactionTarget, season.ttsLang, speechRate);
      }
    } else {
      soundFX.playChipSelect();
      const nextTrust = Math.max(20, trustScore + option.trustDelta);
      setTrustScore(nextTrust);
      setLiveMood(option.reactionMood ?? 'laughing');
      setResolvedChoices((prev) => ({
        ...prev,
        [beat.id]: { option, isRetry: true },
      }));
      if (autoSpeak && season) {
        void speakText(option.reactionTarget, season.ttsLang, speechRate);
      }
    }
  };

  const handleForgeSolved = (beat: StoryForgeBeat) => {
    soundFX.playCorrect();
    triggerLightHaptic();
    setResolvedForges((prev) => ({ ...prev, [beat.id]: true }));
    setTrustScore((t) => Math.min(100, t + 8));
    setLiveMood('happy');
    setEpisodeBonusPoints((pts) => pts + beat.xpBonus);
    applyCastBondDelta(beat.castId, beat.bondDelta);
    onXpEarned?.(beat.xpBonus);
    if (autoSpeak && season) {
      void speakText(beat.successReactionTarget, season.ttsLang, speechRate);
    }
  };

  const handlePropOption = (beat: StoryPropBeat, option: StoryPropOption) => {
    if (option.isCorrect) {
      soundFX.playCorrect();
      triggerLightHaptic();
      setResolvedProps((prev) => ({ ...prev, [beat.id]: option }));
      setTrustScore((t) => Math.min(100, t + 6));
      setLiveMood('surprised');
      setEpisodeBonusPoints((pts) => pts + beat.xpBonus);
      applyCastBondDelta(beat.castId, beat.bondDelta);
      onXpEarned?.(beat.xpBonus);
    } else {
      soundFX.playChipSelect();
      setLiveMood('serious');
      setResolvedProps((prev) => ({ ...prev, [beat.id]: option }));
    }
  };

  const handleCulturalTrapOption = (
    beat: StoryCulturalTrapBeat,
    option: StoryCulturalTrapOption
  ) => {
    if (option.isNatural) {
      soundFX.playCorrect();
      triggerLightHaptic();
      setResolvedTraps((prev) => ({ ...prev, [beat.id]: option }));
      setTrustScore((t) => Math.min(100, t + 8));
      setLiveMood('happy');
      applyCastBondDelta(beat.castId, beat.bondDelta);

      const res = recordCulturalTrapSave(progress, beat.id, beat.xpReward);
      setProgress(res.state);
      if (res.awardedXp > 0) {
        setEpisodeBonusPoints((pts) => pts + res.awardedXp);
        onXpEarned?.(res.awardedXp);
        onToast?.(
          `🧠 إنقاذ ثقافي! +${res.awardedXp} نقطة`,
          `🧠 Cultural Save! +${res.awardedXp} points`
        );
      }
    } else {
      soundFX.playChipSelect();
      setLiveMood('laughing');
      setResolvedTraps((prev) => ({ ...prev, [beat.id]: option }));
    }
  };

  const handleToggleSaveWord = (popover: PopoverWordState) => {
    if (!activeEpisode || !season) return;
    const result = toggleJournalWord(journal, {
      lang: season.lang,
      cityAr: season.cityAr,
      episodeId: activeEpisode.id,
      episodeTitleAr: activeEpisode.titleAr,
      band: activeEpisode.band,
      word: popover.gloss.word,
      meaningAr: popover.gloss.meaningAr,
      grammarBadge: popover.gloss.grammarBadge,
      articleGender: popover.gloss.articleGender,
      quoteTarget: popover.quoteTarget,
      quoteAr: popover.quoteAr,
    });
    setJournal(result.entries);
    triggerLightHaptic();
    if (result.saved) {
      onToast?.(
        `📌 اتّحفظت "${popover.gloss.word}" في مذكرتك`,
        `📌 Saved "${popover.gloss.word}" to your journal`
      );
    }
  };

  const handleRemoveJournalEntry = (entryId: string) => {
    setJournal((prev) => removeJournalEntry(prev, entryId));
  };

  const handleAdvanceBeat = () => {
    if (!activeEpisode) return;
    setActiveWord(null);
    if (revealedCount < activeEpisode.beats.length) {
      const nextReveal = revealedCount + 1;
      setRevealedCount(nextReveal);
      setProgress((prev) =>
        updateLastPlayedScene(prev, activeEpisode.lang, activeEpisode.id, nextReveal)
      );
      return;
    }

    // Complete Episode
    if (!episodeCompletedSummary) {
      soundFX.playFanfare();
      triggerLightHaptic();
      const result = markEpisodeCompleted(
        progress,
        activeEpisode.id,
        activeEpisode.xpReward,
        trustScore
      );
      setProgress(result.state);
      const totalShowPoints = result.awardedXp + episodeBonusPoints;
      setEpisodeCompletedSummary({
        awardedXp: totalShowPoints,
        trustScore,
        isFirstCompletion: result.isFirstCompletion,
      });
      if (result.awardedXp > 0) {
        onXpEarned?.(result.awardedXp);
        onToast?.(
          `🎬 أنهيت حلقة "${activeEpisode.titleAr}"! +${totalShowPoints} نقطة`,
          `🎬 Completed "${activeEpisode.titleTarget}"! +${totalShowPoints} points`
        );
      }
    }
  };

  const cityMeta = STORY_CITY_META[selectedLang];
  const completedCount = getCompletedCountForLanguage(selectedLang, progress);

  const renderClickableTokens = (
    beatId: string,
    text: string,
    quoteAr?: string,
    lineGlossary?: Record<string, Omit<WordGloss, 'word'>>
  ) => {
    if (!activeEpisode) return <span>{text}</span>;
    const tokens = tokenizeDialogueLine(text, activeEpisode.glossary, lineGlossary, selectedLang);
    return (
      <span dir="ltr" className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-1 text-left leading-relaxed">
        {tokens.map((tok, idx) => {
          if (!tok.isWord || !tok.gloss) {
            return (
              <span key={`${beatId}-t-${idx}`} className="text-slate-200 select-none">
                {tok.raw}
              </span>
            );
          }
          const isSelected = activeWord?.beatId === beatId && activeWord?.tokenIndex === idx;
          return (
            <button
              key={`${beatId}-t-${idx}`}
              type="button"
              onClick={() => {
                if (isSelected) {
                  setActiveWord(null);
                } else {
                  setActiveWord({
                    beatId,
                    tokenIndex: idx,
                    gloss: tok.gloss!,
                    quoteTarget: text,
                    quoteAr,
                  });
                }
              }}
              className={`px-1 py-0.5 rounded-lg text-[15px] sm:text-base font-bold transition cursor-pointer border-b-2 border-dotted ${
                isSelected
                  ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400'
                  : 'border-slate-500/50 text-[#F8FAFC] hover:bg-slate-700/60 hover:border-emerald-400/70'
              }`}
            >
              {tok.raw}
            </button>
          );
        })}
      </span>
    );
  };

  const renderWordPopover = (beatId: string) => {
    if (activeWord?.beatId !== beatId) return null;
    const isSaved = isWordInJournal(journal, selectedLang, activeWord.gloss.word);
    return (
      <div
        data-testid="story-word-popover"
        className="rounded-2xl bg-[#1B2742] border border-emerald-400/45 p-3.5 space-y-2.5 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span dir="ltr" className="text-base font-black text-emerald-300">
              {activeWord.gloss.word}
            </span>
            {activeWord.gloss.grammarBadge && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${getArticleBadgeStyle(
                  activeWord.gloss.articleGender
                )}`}
              >
                {activeWord.gloss.grammarBadge}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSpeakLine(activeWord.gloss.word)}
              aria-label="نطق الكلمة"
              className="min-h-[48px] min-w-[48px] rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center cursor-pointer"
            >
              <Volume2 size={18} />
            </button>
            <button
              type="button"
              onClick={() => setActiveWord(null)}
              aria-label="إغلاق"
              className="min-h-[48px] min-w-[48px] rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>
        <p className="text-sm font-bold text-[#F8FAFC]">{activeWord.gloss.meaningAr}</p>
        {activeWord.gloss.noteAr && (
          <p className="text-xs text-amber-200">{activeWord.gloss.noteAr}</p>
        )}
        <button
          type="button"
          data-testid="story-save-word-btn"
          onClick={() => handleToggleSaveWord(activeWord)}
          className={`w-full min-h-[48px] px-3.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
            isSaved
              ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
              : 'bg-[#0B1120]/80 hover:bg-[#131C31] border-amber-400/40 text-amber-300'
          }`}
        >
          <Bookmark size={15} className={isSaved ? 'fill-amber-300' : ''} />
          <span>{isSaved ? 'محفوظة في مذكرتي ✓ (اضغط للإزالة)' : 'احفظ في مذكرتي 📌'}</span>
        </button>
      </div>
    );
  };

  // =========================================================================
  // VIEW B: CINEMATIC INTERACTIVE EPISODE PLAYER
  // =========================================================================
  if (activeEpisode && season) {
    const visibleBeats = activeEpisode.beats.slice(0, revealedCount);
    const nextEpisode = season.episodes.find(
      (ep) => ep.episodeNumber === activeEpisode.episodeNumber + 1
    );
    const leadCast = season.cast.find((c) => c.id === activeEpisode.leadCastId);
    const leadBond = getCastBond(progress, activeEpisode.leadCastId);

    return (
      <div
        data-testid="story-episode-player"
        dir="rtl"
        className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#0B1120] text-[#F8FAFC] flex flex-col"
      >
        <AtmosphericStageHeader
          season={season}
          episode={activeEpisode}
          leadCast={leadCast}
          liveMood={liveMood}
          castBond={leadBond}
          lastBondDelta={lastBondDelta}
          revealedCount={revealedCount}
          totalBeats={activeEpisode.beats.length}
          autoSpeak={autoSpeak}
          showSubtitles={showSubtitles}
          speechRate={speechRate}
          journalCount={journal.length}
          onExit={() => {
            setActiveEpisode(null);
            setActiveWord(null);
          }}
          onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
          onToggleSubtitles={() => setShowSubtitles((v) => !v)}
          onToggleSpeed={() => setSpeechRate((r) => (r === 1.0 ? 0.8 : 1.0))}
          onOpenJournal={() => setJournalOpen(true)}
        />

        {/* Scene Dialogue & 4 Varied Interactive Game Mechanics Stream */}
        <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-5 py-4 space-y-4 pb-32">
          <div className="rounded-2xl bg-[#131C31]/70 border border-slate-500/20 px-3.5 py-2.5 text-xs text-slate-300 flex items-center gap-2">
            <BookOpen size={15} className="text-emerald-400 shrink-0" />
            <span>
              اضغط على أي كلمة في الحوار لمعرفة معناها وحفظها في مذكرتك، أو اضغط على 🔊 / 🎙️ للتدريب على النطق.
            </span>
          </div>

          {visibleBeats.map((beat) => {
            if (beat.kind === 'dialogue') {
              const isNarrator = beat.side === 'narrator';
              const castMember = beat.castId
                ? season.cast.find((c) => c.id === beat.castId)
                : undefined;

              const memoryHit = Boolean(
                beat.memoryCallback &&
                  progress.rememberedChoices[beat.memoryCallback.choiceKey] &&
                  (!beat.memoryCallback.expectedTag ||
                    progress.rememberedChoices[beat.memoryCallback.choiceKey] ===
                      beat.memoryCallback.expectedTag)
              );

              const lineText =
                memoryHit && beat.memoryCallback ? beat.memoryCallback.callbackText : beat.text;
              const lineTranslation =
                memoryHit && beat.memoryCallback
                  ? beat.memoryCallback.callbackTranslationAr
                  : beat.translationAr;

              return (
                <article
                  key={beat.id}
                  data-testid={`story-beat-${beat.id}`}
                  className={`rounded-3xl border p-4 space-y-3 ${
                    isNarrator
                      ? 'bg-[#131C31]/80 border-amber-400/25'
                      : 'bg-[#131C31] border-slate-400/20 shadow-lg'
                  }`}
                >
                  {memoryHit && beat.memoryCallback && (
                    <div
                      data-testid="story-memory-callback-pill"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-[11px] font-black text-amber-200"
                    >
                      <span>{beat.memoryCallback.badgeAr ?? '✨ الشخصية افتكرت اختيارك السابق!'}</span>
                    </div>
                  )}

                  {castMember ? (
                    <CharacterMedallion
                      name={beat.speakerName}
                      roleAr={beat.speakerRoleAr}
                      emoji={beat.speakerEmoji}
                      mood={beat.mood ?? liveMood}
                      castMember={castMember}
                      compact
                    />
                  ) : (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-10 h-10 rounded-2xl bg-[#1B2742] border border-slate-400/25 flex items-center justify-center text-xl shrink-0">
                        {beat.speakerEmoji}
                      </span>
                      <div className="min-w-0">
                        <div className="font-black text-sm text-[#F8FAFC] truncate">
                          {beat.speakerName}
                        </div>
                        <div className="text-[11px] font-bold text-slate-400 truncate">
                          {beat.speakerRoleAr}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tap-Any-Word Interactive Line */}
                  <div className="rounded-2xl bg-[#0B1120]/70 border border-slate-500/20 p-3">
                    {renderClickableTokens(beat.id, lineText, lineTranslation, beat.glossary)}
                  </div>

                  {renderWordPopover(beat.id)}

                  {showSubtitles && (
                    <p className="text-sm font-bold text-slate-200 leading-relaxed">
                      {lineTranslation}
                    </p>
                  )}

                  {!isNarrator && (
                    <ShadowingControls
                      text={lineText}
                      ttsLang={season.ttsLang}
                      speechRate={speechRate}
                    />
                  )}

                  {beat.culturalTipAr && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 px-3 py-2 text-xs font-bold text-amber-200">
                      💡 {beat.culturalTipAr}
                    </div>
                  )}
                </article>
              );
            }

            if (beat.kind === 'forge') {
              return (
                <SentenceForgeCard
                  key={beat.id}
                  beat={beat}
                  ttsLang={season.ttsLang}
                  speechRate={speechRate}
                  showSubtitles={showSubtitles}
                  isSolved={Boolean(resolvedForges[beat.id])}
                  onSolved={handleForgeSolved}
                />
              );
            }

            if (beat.kind === 'prop') {
              return (
                <InteractivePropCard
                  key={beat.id}
                  beat={beat}
                  ttsLang={season.ttsLang}
                  speechRate={speechRate}
                  showSubtitles={showSubtitles}
                  resolvedOption={resolvedProps[beat.id] ?? null}
                  onSelectOption={handlePropOption}
                />
              );
            }

            if (beat.kind === 'cultural_trap') {
              return (
                <CulturalTrapCard
                  key={beat.id}
                  beat={beat}
                  ttsLang={season.ttsLang}
                  speechRate={speechRate}
                  resolvedOption={resolvedTraps[beat.id] ?? null}
                  alreadyAwarded={(progress.culturalSaves || []).includes(beat.id)}
                  onSelectOption={handleCulturalTrapOption}
                />
              );
            }

            // Choice Beat
            const choiceState = resolvedChoices[beat.id];
            const isSolved = Boolean(choiceState?.option.isCorrect);

            return (
              <section
                key={beat.id}
                data-testid={`story-choice-${beat.id}`}
                className="rounded-3xl bg-[#131C31] border-2 border-emerald-400/35 p-4 space-y-3.5 shadow-xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-lg shrink-0">
                      {beat.speakerEmoji}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs font-black text-emerald-300 block">
                        دورك تتكلم مع {beat.speakerName}
                      </span>
                      <span className="text-sm font-black text-[#F8FAFC]">{beat.promptAr}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSpeakLine(beat.contextText)}
                    aria-label="استمع لسؤال الشخصية"
                    className="min-h-[48px] min-w-[48px] rounded-2xl bg-[#1B2742] border border-slate-500/30 text-sky-300 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Volume2 size={18} />
                  </button>
                </div>

                {/* Context Prompt Bubble */}
                <div className="rounded-2xl bg-[#0B1120]/75 border border-slate-500/25 p-3 space-y-1">
                  {renderClickableTokens(beat.id, beat.contextText, beat.contextTranslationAr)}
                  {showSubtitles && (
                    <p className="text-xs font-bold text-slate-300 pt-1">
                      {beat.contextTranslationAr}
                    </p>
                  )}
                </div>

                {renderWordPopover(beat.id)}

                {/* Branching Option Cards */}
                <div className="space-y-2.5">
                  {beat.options.map((opt) => {
                    const isPicked = choiceState?.option.id === opt.id;
                    return (
                      <div key={opt.id} className="flex items-stretch gap-2">
                        <button
                          type="button"
                          data-testid={`story-option-${opt.id}`}
                          disabled={isSolved}
                          onClick={() => handleSelectChoice(beat, opt)}
                          className={`flex-1 min-h-[54px] rounded-2xl px-4 py-3 text-start border transition cursor-pointer disabled:cursor-default ${
                            isPicked && opt.isCorrect
                              ? 'bg-emerald-500/20 border-emerald-400 text-[#F8FAFC]'
                              : isPicked && !opt.isCorrect
                                ? 'bg-amber-500/15 border-amber-400/60 text-amber-100'
                                : 'bg-[#1B2742] hover:bg-[#233254] border-slate-500/30 text-[#F8FAFC]'
                          }`}
                        >
                          <div dir="ltr" className="text-left text-sm sm:text-base font-black leading-snug">
                            {opt.text}
                          </div>
                          {showSubtitles && (
                            <div className="text-xs font-bold text-slate-300 mt-1">
                              {opt.translationAr}
                            </div>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSpeakLine(opt.text)}
                          aria-label="استمع للخيار"
                          className="min-h-[54px] min-w-[48px] rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-slate-500/30 text-emerald-300 flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Volume2 size={18} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Reaction + Warm Coach Hint (NO harsh red error boxes!) */}
                {choiceState && (
                  <div
                    data-testid={choiceState.option.isCorrect ? 'story-choice-success' : 'story-choice-hint'}
                    className={`rounded-2xl p-3.5 border space-y-2 ${
                      choiceState.option.isCorrect
                        ? 'bg-emerald-500/15 border-emerald-400/45'
                        : 'bg-amber-500/12 border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-black text-amber-300">
                          {beat.speakerEmoji} رد {beat.speakerName}:
                        </div>
                        <p dir="ltr" className="text-left text-sm font-black text-[#F8FAFC]">
                          {choiceState.option.reactionTarget}
                        </p>
                        {showSubtitles && (
                          <p className="text-xs font-bold text-slate-200">
                            {choiceState.option.reactionAr}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSpeakLine(choiceState.option.reactionTarget)}
                        aria-label="استمع لرد الشخصية"
                        className="min-h-[48px] min-w-[48px] rounded-xl bg-[#0B1120]/60 text-emerald-300 flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Volume2 size={18} />
                      </button>
                    </div>

                    {!choiceState.option.isCorrect && choiceState.option.coachHintAr && (
                      <div className="rounded-xl bg-[#0B1120]/70 border border-amber-400/30 px-3 py-2 text-xs font-bold text-amber-200 leading-relaxed">
                        💬 {choiceState.option.coachHintAr}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

          {/* Netflix-style Passport Stamp Finale */}
          {episodeCompletedSummary && (
            <PassportStampFinale
              season={season}
              episode={activeEpisode}
              nextEpisode={nextEpisode}
              awardedXp={episodeCompletedSummary.awardedXp}
              trustScore={episodeCompletedSummary.trustScore}
              isFirstCompletion={episodeCompletedSummary.isFirstCompletion}
              progress={progress}
              speechRate={speechRate}
              onNextEpisode={(next) => startEpisode(next)}
              onBackToCity={() => setActiveEpisode(null)}
            />
          )}

          <div ref={streamEndRef} />
        </main>

        {/* Bottom Sticky Advance Action */}
        {!episodeCompletedSummary && (
          <div className="fixed bottom-0 inset-x-0 z-30 bg-[#0B1120]/95 backdrop-blur-md border-t border-slate-500/20 px-4 py-3 pb-safe">
            <div className="max-w-2xl mx-auto">
              <button
                type="button"
                data-testid="story-advance-btn"
                disabled={isCurrentBeatPending}
                onClick={handleAdvanceBeat}
                className="w-full min-h-[54px] px-5 rounded-2xl bg-[#10B981] hover:bg-[#0ea572] disabled:bg-[#1B2742] disabled:text-slate-400 text-[#071318] font-black text-base flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed active:scale-[0.98] transition shadow-lg shadow-emerald-500/20"
              >
                {isCurrentBeatPending ? (
                  <span>{pendingActionPrompt}</span>
                ) : isAtEndOfBeats ? (
                  <>
                    <CheckCircle2 size={20} />
                    <span>اختم الحلقة واجمع الختم والنقاط ✨</span>
                  </>
                ) : (
                  <>
                    <span>كمّل المشهد</span>
                    <ChevronLeft size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <PocketJournalDrawer
          open={journalOpen}
          entries={journal}
          speechRate={speechRate}
          onClose={() => setJournalOpen(false)}
          onRemoveEntry={handleRemoveJournalEntry}
        />
      </div>
    );
  }

  // =========================================================================
  // VIEW A: 5-CITY PASSPORT HUB & EPISODE SELECTOR
  // =========================================================================
  return (
    <div
      data-testid="story-mode-hub"
      dir="rtl"
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#0B1120] text-[#F8FAFC] px-3 sm:px-5 pt-safe pb-12"
    >
      <div className="max-w-2xl mx-auto space-y-5 pt-3">
        {/* Top Navigation Header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="story-hub-back-btn"
            onClick={onBack}
            className="min-h-[48px] px-4 rounded-2xl bg-[#131C31] hover:bg-[#1B2742] border border-slate-400/25 text-sm font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
          >
            <ArrowRight size={18} />
            <span>العودة</span>
          </button>

          <div className="text-center min-w-0">
            <span className="text-xs font-black text-emerald-300 block">
              على طريقة Nicos Weg التفاعلية
            </span>
            <h1 className="text-base sm:text-lg font-black text-[#F8FAFC] truncate">
              🎬 وضع القصة التفاعلي · رحلة المسافر
            </h1>
          </div>

          <div className="min-h-[48px] px-3 rounded-2xl bg-[#131C31] border border-emerald-400/30 flex items-center gap-1.5 shrink-0">
            <Sparkles size={16} className="text-amber-300" />
            <span className="text-xs font-black text-emerald-300 tabular-nums">
              {progress.totalXp} نقطة
            </span>
          </div>
        </div>

        {onOpenZombieStory && !isChildProfile() && (
          <button
            type="button"
            data-testid="story-open-zombie-btn"
            onClick={onOpenZombieStory}
            className="w-full min-h-[60px] p-4 rounded-3xl border border-amber-400/50 bg-gradient-to-l from-[#241414] via-[#171822] to-[#111924] text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition shadow-lg"
          >
            <div className="min-w-0 space-y-0.5">
              <span className="inline-block px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black">
                ☣️ إصدار خاص · ٥ لغات
              </span>
              <span className="block text-sm sm:text-base font-black text-amber-200">
                العبور الأخير — نسخة الزومبي التفاعلية
              </span>
              <span className="block text-xs font-bold text-slate-300">
                مؤقت حقيقي · تفتيش أوراق نقطة ٠٤ · ٤ نهايات مختلفة
              </span>
            </div>
            <ChevronLeft size={20} className="text-amber-300 shrink-0" />
          </button>
        )}

        {/* 5-City Language Switcher */}
        <div
          role="tablist"
          aria-label="اختر المدينة واللغة"
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {STORY_LANGUAGES.map((langCode) => {
            const meta = STORY_CITY_META[langCode];
            const active = selectedLang === langCode;
            const doneCount = getCompletedCountForLanguage(langCode, progress);
            return (
              <button
                key={langCode}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`story-city-tab-${langCode}`}
                onClick={() => setSelectedLang(langCode)}
                className={`min-h-[48px] px-3.5 py-2 rounded-2xl border font-black text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer transition ${
                  active
                    ? 'bg-[#10B981] text-[#071318] border-[#10B981] shadow-lg shadow-emerald-500/20'
                    : 'bg-[#131C31] text-[#E2E8F0] border-slate-500/30 hover:bg-[#1B2742]'
                }`}
              >
                <span className="text-lg leading-none">{meta.flag}</span>
                <span>{meta.cityAr}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    active ? 'bg-[#071318]/15 text-[#071318]' : 'bg-[#0B1120] text-emerald-300'
                  }`}
                >
                  {doneCount}/6
                </span>
              </button>
            );
          })}
        </div>

        {/* 5-City Passport Hub, 1-Tap Resume Banner & 3-Character Cast Strip */}
        <PassportHubHeader
          selectedLang={selectedLang}
          progress={progress}
          cast={season?.cast ?? []}
          journalCount={journal.length}
          onSelectCity={setSelectedLang}
          onResumeLastScene={handleResumeLastScene}
          onOpenJournal={() => setJournalOpen(true)}
        />

        {/* City Premise Hero Banner */}
        <section
          className={`rounded-3xl border border-emerald-400/30 bg-gradient-to-br ${cityMeta.accentGradient} p-5 space-y-3.5 shadow-xl`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black border bg-[#0B1120]/60 border-emerald-400/30 text-emerald-300">
                <span>{cityMeta.flag}</span>
                <span>
                  {cityMeta.cityAr} · {cityMeta.langNameAr}
                </span>
              </div>
              <h2 className="text-xl font-black text-[#F8FAFC]">
                من الشنطة الضايعة لحد الطلاقة (A0 ➔ C1)
              </h2>
            </div>

            <div className="px-3 py-1.5 rounded-2xl bg-[#0B1120]/70 border border-slate-400/25 text-center shrink-0">
              <div className="text-[11px] text-slate-300 font-bold">التقدم</div>
              <div className="text-sm font-black text-emerald-300 tabular-nums">
                {completedCount} / 6 حلقات
              </div>
            </div>
          </div>

          <p className="text-sm font-bold text-[#E2E8F0] leading-relaxed">{cityMeta.hookAr}</p>

          {/* Free-Browse Unlock All Toggle */}
          <button
            type="button"
            data-testid="story-free-browse-toggle"
            onClick={handleToggleFreeBrowse}
            className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-black flex items-center justify-between gap-2 cursor-pointer transition ${
              progress.freeBrowseUnlocked
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-[#0B1120]/70 border-slate-500/35 text-slate-200 hover:bg-[#131C31]'
            }`}
          >
            <span className="flex items-center gap-2">
              {progress.freeBrowseUnlocked ? <Unlock size={16} /> : <Lock size={16} />}
              <span>فتح كل الحلقات للمراجعة</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#131C31] border border-slate-500/30">
              {progress.freeBrowseUnlocked ? 'مفتوحة الآن ✓' : 'تلقائي حسب مستواك'}
            </span>
          </button>
        </section>

        {/* Episodes List */}
        {loadingSeason || !season ? (
          <div className="space-y-3" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-32 rounded-3xl bg-[#131C31] border border-slate-500/20 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {season.episodes.map((ep) => {
              const unlocked = isEpisodeUnlocked(
                ep.lang,
                ep.band,
                progress,
                userCefrLevel,
                progress.freeBrowseUnlocked
              );
              const doneRecord = progress.completedEpisodes[ep.id];
              const timeMeta = TIME_OF_DAY_META[ep.timeOfDay];

              return (
                <article
                  key={ep.id}
                  data-testid={`story-episode-card-${ep.id}`}
                  className={`rounded-3xl border p-4 space-y-3 transition ${
                    unlocked
                      ? 'bg-[#131C31] border-slate-400/25 shadow-lg'
                      : 'bg-[#131C31]/55 border-slate-600/25 opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-[#1B2742] border border-slate-400/25 flex flex-col items-center justify-center shrink-0">
                        <span className="text-lg leading-none">{ep.leadNpcEmoji}</span>
                        <span className="text-[10px] font-black text-emerald-300 mt-0.5">
                          {ep.band}
                        </span>
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-black">
                          <span className="text-amber-300">الحلقة {ep.episodeNumber}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-sky-300">{ep.locationAr}</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#0B1120] border border-slate-600/40 text-amber-200">
                            {timeMeta.emoji} {timeMeta.labelAr}
                          </span>
                          {doneRecord && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                              مختومة ✓ ({doneRecord.bestTrust}٪)
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-black text-[#F8FAFC] leading-snug">
                          {ep.titleAr}
                        </h3>
                        <div dir="ltr" className="text-left text-xs font-bold text-slate-400">
                          {ep.titleTarget}
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-[#0B1120] border border-slate-500/30 text-[11px] font-black text-amber-300 shrink-0">
                      +{ep.xpReward} نقطة
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {ep.synopsisAr}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    <div className="text-[11px] font-bold text-slate-400 flex items-center gap-2">
                      <span>{ep.timeOfDayAr}</span>
                      <span>·</span>
                      <span>🔋 {ep.batteryPct}٪</span>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        data-testid={`story-start-btn-${ep.id}`}
                        onClick={() => startEpisode(ep)}
                        className="min-h-[48px] px-5 rounded-2xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-sm flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
                      >
                        {doneRecord ? <RotateCcw size={16} /> : <Play size={16} className="fill-current" />}
                        <span>{doneRecord ? 'إعادة اللعب' : 'ابدأ الحلقة'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleToggleFreeBrowse}
                        className="min-h-[48px] px-4 rounded-2xl bg-[#1B2742] border border-slate-500/35 text-slate-300 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Lock size={14} />
                        <span>أكمل {season.episodes[ep.episodeNumber - 2]?.band} أو افتح الكل</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <PocketJournalDrawer
        open={journalOpen}
        entries={journal}
        speechRate={speechRate}
        onClose={() => setJournalOpen(false)}
        onRemoveEntry={handleRemoveJournalEntry}
      />
    </div>
  );
};

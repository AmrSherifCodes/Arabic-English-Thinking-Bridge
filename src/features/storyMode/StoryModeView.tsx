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

export interface StoryModeViewProps {
  targetLang: string;
  userCefrLevel?: string;
  isArabic?: boolean;
  onBack: () => void;
  onXpEarned?: (xp: number) => void;
  onToast?: (ar: string, en: string) => void;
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
}) => {
  const initialLang = useMemo(() => resolveStoryLanguage(targetLang), [targetLang]);
  const [selectedLang, setSelectedLang] = useState<StoryLanguage>(initialLang);
  const [season, setSeason] = useState<StorySeason | null>(null);
  const [loadingSeason, setLoadingSeason] = useState<boolean>(true);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);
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
  const [autoSpeak, setAutoSpeak] = useState<boolean>(false);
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

  // Hardware back & Escape support: Journal -> Episode -> Road
  useEffect(() => {
    const handleBack = (e: Event) => {
      if (journalOpen) {
        e.preventDefault();
        setJournalOpen(false);
        return;
      }
      if (activeEpisode) {
        e.preventDefault();
        setActiveEpisode(null);
        setActiveWord(null);
        return;
      }
      e.preventDefault();
      onBack();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (journalOpen) setJournalOpen(false);
        else if (activeEpisode) {
          setActiveEpisode(null);
          setActiveWord(null);
        }
      }
    };
    window.addEventListener('tb:hardware-back', handleBack);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('tb:hardware-back', handleBack);
      window.removeEventListener('keydown', handleKey);
    };
  }, [journalOpen, activeEpisode, onBack]);

  useEffect(() => {
    if (!activeEpisode) {
      setSelectedLang(resolveStoryLanguage(targetLang));
    }
  }, [targetLang, activeEpisode]);

  useEffect(() => {
    let cancelled = false;
    setLoadingSeason(true);
    setLoadFailed(false);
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
      .catch(async () => {
        try {
          const fallbackSeason = await loadStorySeason('en');
          if (!cancelled) {
            setSeason(fallbackSeason);
            setLoadingSeason(false);
          }
        } catch {
          if (!cancelled) {
            setLoadFailed(true);
            setLoadingSeason(false);
          }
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
      <span dir="ltr" className="inline-flex flex-wrap items-center gap-x-1 gap-y-1 text-left leading-relaxed">
        {tokens.map((tok, idx) => {
          if (!tok.isWord || !tok.gloss) {
            return (
              <span key={`${beatId}-t-${idx}`} className="select-none" style={{ color: 'var(--ink-muted)' }}>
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
              className="min-h-[48px] px-1.5 rounded-lg text-[15px] sm:text-base font-bold transition cursor-pointer border-b-2 border-dotted"
              style={
                isSelected
                  ? { backgroundColor: 'var(--fever-soft)', color: 'var(--fever)', borderColor: 'var(--fever)' }
                  : { color: 'var(--ink)', borderColor: 'var(--border)' }
              }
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
        className="rounded-2xl border-2 p-3.5 space-y-2.5 shadow-md"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--ink)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span dir="ltr" className="text-base font-black" style={{ color: 'var(--fever)' }}>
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
              className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
            >
              <Volume2 size={18} />
            </button>
            <button
              type="button"
              onClick={() => setActiveWord(null)}
              aria-label="إغلاق"
              className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>
        <p className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{activeWord.gloss.meaningAr}</p>
        {activeWord.gloss.noteAr && (
          <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>{activeWord.gloss.noteAr}</p>
        )}
        <button
          type="button"
          data-testid="story-save-word-btn"
          onClick={() => handleToggleSaveWord(activeWord)}
          className="w-full min-h-[48px] px-3.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition"
          style={
            isSaved
              ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
              : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
          }
        >
          <Bookmark size={15} />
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
        className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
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

        {/* Scene Dialogue & Interactive Game Mechanics Stream */}
        <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-5 py-4 space-y-4 pb-32">
          <div
            className="rounded-2xl border px-3.5 py-2.5 text-xs font-bold flex items-center gap-2"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
          >
            <BookOpen size={15} style={{ color: 'var(--fever)' }} className="shrink-0" />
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
                  className="rounded-3xl border p-4 space-y-3 shadow-sm"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: isNarrator ? 'var(--gold)' : 'var(--border)',
                  }}
                >
                  {memoryHit && beat.memoryCallback && (
                    <div
                      data-testid="story-memory-callback-pill"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-black"
                      style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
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
                      <span
                        className="w-10 h-10 rounded-2xl border flex items-center justify-center text-xl shrink-0"
                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                      >
                        {beat.speakerEmoji}
                      </span>
                      <div className="min-w-0">
                        <div className="font-black text-sm truncate" style={{ color: 'var(--ink)' }}>
                          {beat.speakerName}
                        </div>
                        <div className="text-[11px] font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
                          {beat.speakerRoleAr}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tap-Any-Word Interactive Line */}
                  <div
                    className="rounded-2xl border p-3"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                  >
                    {renderClickableTokens(beat.id, lineText, lineTranslation, beat.glossary)}
                  </div>

                  {renderWordPopover(beat.id)}

                  {showSubtitles && (
                    <p className="text-sm font-bold leading-relaxed" style={{ color: 'var(--ink)' }}>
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
                    <div
                      className="rounded-xl border px-3 py-2 text-xs font-bold"
                      style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
                    >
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
                className="rounded-3xl border-2 p-4 space-y-3.5 shadow-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--ink)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl border flex items-center justify-center text-lg shrink-0"
                      style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)' }}
                    >
                      {beat.speakerEmoji}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs font-black block" style={{ color: 'var(--fever)' }}>
                        دورك تتكلم مع {beat.speakerName}
                      </span>
                      <span className="text-sm font-black" style={{ color: 'var(--ink)' }}>{beat.promptAr}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSpeakLine(beat.contextText)}
                    aria-label="استمع لسؤال الشخصية"
                    className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                  >
                    <Volume2 size={18} />
                  </button>
                </div>

                {/* Context Prompt Bubble */}
                <div
                  className="rounded-2xl border p-3 space-y-1"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  {renderClickableTokens(beat.id, beat.contextText, beat.contextTranslationAr)}
                  {showSubtitles && (
                    <p className="text-xs font-bold pt-1" style={{ color: 'var(--ink-muted)' }}>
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
                          className="flex-1 min-h-[54px] rounded-2xl px-4 py-3 text-start border transition cursor-pointer disabled:cursor-default"
                          style={
                            isPicked && opt.isCorrect
                              ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--ink)' }
                              : isPicked && !opt.isCorrect
                                ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }
                                : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
                          }
                        >
                          <div dir="ltr" className="text-left text-sm sm:text-base font-black leading-snug">
                            {opt.text}
                          </div>
                          {showSubtitles && (
                            <div className="text-xs font-bold mt-1" style={{ color: 'var(--ink-muted)' }}>
                              {opt.translationAr}
                            </div>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSpeakLine(opt.text)}
                          aria-label="استمع للخيار"
                          className="min-h-[54px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer shrink-0"
                          style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
                        >
                          <Volume2 size={18} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Reaction + Warm Coach Hint */}
                {choiceState && (
                  <div
                    data-testid={choiceState.option.isCorrect ? 'story-choice-success' : 'story-choice-hint'}
                    className="rounded-2xl p-3.5 border space-y-2"
                    style={
                      choiceState.option.isCorrect
                        ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)' }
                        : { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)' }
                    }
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-black" style={{ color: 'var(--gold)' }}>
                          {beat.speakerEmoji} رد {beat.speakerName}:
                        </div>
                        <p dir="ltr" className="text-left text-sm font-black" style={{ color: 'var(--ink)' }}>
                          {choiceState.option.reactionTarget}
                        </p>
                        {showSubtitles && (
                          <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                            {choiceState.option.reactionAr}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSpeakLine(choiceState.option.reactionTarget)}
                        aria-label="استمع لرد الشخصية"
                        className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer shrink-0"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
                      >
                        <Volume2 size={18} />
                      </button>
                    </div>

                    {!choiceState.option.isCorrect && choiceState.option.coachHintAr && (
                      <div
                        className="rounded-xl border px-3 py-2 text-xs font-bold leading-relaxed"
                        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
                      >
                        💬 {choiceState.option.coachHintAr}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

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
          <div
            className="fixed bottom-0 inset-x-0 z-30 border-t px-4 py-3 pb-safe"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="max-w-2xl mx-auto">
              <button
                type="button"
                data-testid="story-advance-btn"
                disabled={isCurrentBeatPending}
                onClick={handleAdvanceBeat}
                className="w-full min-h-[54px] px-5 rounded-2xl font-black text-base flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform"
                style={
                  isCurrentBeatPending
                    ? { backgroundColor: 'var(--surface-2)', borderBottomColor: 'var(--border)', color: 'var(--ink-muted)' }
                    : { backgroundColor: 'var(--accent)', borderBottomColor: 'var(--accent-lip)', color: 'var(--accent-ink)' }
                }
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
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip px-3 sm:px-5 pt-safe pb-12"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div className="max-w-2xl mx-auto space-y-5 pt-3">
        {/* Top Navigation Header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="story-hub-back-btn"
            onClick={onBack}
            className="min-h-[48px] px-4 rounded-2xl border text-sm font-black flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <ArrowRight size={18} />
            <span>العودة</span>
          </button>

          <div className="text-center min-w-0">
            <span className="text-xs font-black block" style={{ color: 'var(--fever)' }}>
              رحلات تفاعلية بالصوت والترجمة
            </span>
            <h1 className="text-base sm:text-lg font-black truncate" style={{ color: 'var(--ink)' }}>
              🎬 القصة التفاعلية · رحلة المسافر
            </h1>
          </div>

          <div
            className="min-h-[48px] px-3 rounded-2xl border flex items-center gap-1.5 shrink-0"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)' }}
          >
            <Sparkles size={16} style={{ color: 'var(--gold)' }} />
            <span className="text-xs font-black tabular-nums" style={{ color: 'var(--ink)' }}>
              {progress.totalXp} نقطة
            </span>
          </div>
        </div>

        {/* 5-City Language Switcher */}
        <div
          role="tablist"
          aria-label="اختر المدينة واللغة"
          className="flex flex-wrap items-center gap-2"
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
                className="min-h-[48px] px-3.5 py-2 rounded-2xl border font-black text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer tb-pressable"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                }
              >
                <span className="text-lg leading-none">{meta.flag}</span>
                <span>{meta.cityAr}</span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums"
                  style={
                    active
                      ? { backgroundColor: 'var(--surface)', color: 'var(--accent)' }
                      : { backgroundColor: 'var(--surface-2)', color: 'var(--fever)' }
                  }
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
          className="rounded-3xl border-2 p-5 space-y-3.5 shadow-sm"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black border"
                style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
              >
                <span>{cityMeta.flag}</span>
                <span>
                  {cityMeta.cityAr} · {cityMeta.langNameAr}
                </span>
              </div>
              <h2 className="text-xl font-black" style={{ color: 'var(--ink)' }}>
                من الشنطة الضايعة لحد الطلاقة (A0 ➔ C1)
              </h2>
            </div>

            <div
              className="px-3 py-1.5 rounded-2xl border text-center shrink-0"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>التقدم</div>
              <div className="text-sm font-black tabular-nums" style={{ color: 'var(--fever)' }}>
                {completedCount} / 6 حلقات
              </div>
            </div>
          </div>

          <p className="text-sm font-bold leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {cityMeta.hookAr}
          </p>

          {/* Free-Browse Unlock All Toggle */}
          <button
            type="button"
            data-testid="story-free-browse-toggle"
            onClick={handleToggleFreeBrowse}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-black flex items-center justify-between gap-2 cursor-pointer tb-pressable"
            style={
              progress.freeBrowseUnlocked
                ? { backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }
                : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }
            }
          >
            <span className="flex items-center gap-2">
              {progress.freeBrowseUnlocked ? <Unlock size={16} /> : <Lock size={16} />}
              <span>فتح كل الحلقات للمراجعة</span>
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] border"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              {progress.freeBrowseUnlocked ? 'مفتوحة الآن ✓' : 'تلقائي حسب مستواك'}
            </span>
          </button>
        </section>

        {/* Episodes List */}
        {loadFailed ? (
          <div
            className="rounded-3xl border p-6 text-center space-y-3"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <p className="text-sm font-black" style={{ color: 'var(--ink)' }}>
              تعذر تحميل حلقات القصة الآن
            </p>
            <button
              type="button"
              onClick={() => setSelectedLang((prev) => (prev === 'en' ? 'de' : 'en'))}
              className="min-h-[48px] px-5 rounded-2xl font-black text-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : loadingSeason || !season ? (
          <div className="space-y-3" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-32 rounded-3xl border animate-pulse"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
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
                  className="rounded-3xl border p-4 space-y-3 shadow-sm"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: unlocked ? 'var(--border)' : 'var(--border)',
                    opacity: unlocked ? 1 : 0.85,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className="w-12 h-12 rounded-2xl border flex flex-col items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                      >
                        <span className="text-lg leading-none">{ep.leadNpcEmoji}</span>
                        <span className="text-[10px] font-black mt-0.5" style={{ color: 'var(--fever)' }}>
                          {ep.band}
                        </span>
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-black">
                          <span style={{ color: 'var(--gold)' }}>الحلقة {ep.episodeNumber}</span>
                          <span style={{ color: 'var(--ink-muted)' }}>·</span>
                          <span style={{ color: 'var(--accent)' }}>{ep.locationAr}</span>
                          <span
                            className="px-2 py-0.5 rounded-full border"
                            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                          >
                            {timeMeta.emoji} {timeMeta.labelAr}
                          </span>
                          {doneRecord && (
                            <span
                              className="px-2 py-0.5 rounded-full border"
                              style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
                            >
                              مختومة ✓ ({doneRecord.bestTrust}٪)
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-black leading-snug" style={{ color: 'var(--ink)' }}>
                          {ep.titleAr}
                        </h3>
                        <div dir="ltr" className="text-left text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                          {ep.titleTarget}
                        </div>
                      </div>
                    </div>

                    <span
                      className="px-2.5 py-1 rounded-full border text-[11px] font-black shrink-0"
                      style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
                    >
                      +{ep.xpReward} نقطة
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    {ep.synopsisAr}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    <div className="text-[11px] font-bold flex items-center gap-2" style={{ color: 'var(--ink-muted)' }}>
                      <span>{ep.timeOfDayAr}</span>
                      <span>·</span>
                      <span>🔋 {ep.batteryPct}٪</span>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        data-testid={`story-start-btn-${ep.id}`}
                        onClick={() => startEpisode(ep)}
                        className="min-h-[48px] px-5 rounded-2xl font-black text-sm flex items-center gap-1.5 cursor-pointer border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform shrink-0"
                        style={{
                          backgroundColor: 'var(--accent)',
                          borderBottomColor: 'var(--accent-lip)',
                          color: 'var(--accent-ink)',
                        }}
                      >
                        {doneRecord ? <RotateCcw size={16} /> : <Play size={16} className="fill-current" />}
                        <span>{doneRecord ? 'إعادة اللعب' : 'ابدأ الحلقة'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleToggleFreeBrowse}
                        className="min-h-[48px] px-4 rounded-2xl border font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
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

// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Heart,
  Pill,
  Play,
  RotateCcw,
  Shield,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { speakText, stopUnifiedTts } from '../../utils/offlineTts';
import {
  playMemoryChime,
  playSirenCue,
  playTimeoutHeartbeat,
} from './audioCues';
import {
  ZOMBIE_CEFR_LEVELS,
  ZOMBIE_STORY_LANGUAGES,
  applyOutcome,
  clearZombieStoryState,
  createInitialStoryState,
  getTimerSecondsForLevel,
  getTtsRateForLevel,
  loadZombieStoryPack,
  loadZombieStoryState,
  resolveInitialCefr,
  resolveInitialLanguage,
  saveZombieStoryState,
} from './engine';
import type {
  CefrLevel,
  CheckpointOutcome,
  DialogueChoice,
  ScavengeOption,
  StateDelta,
  StoryLanguage,
  StoryNode,
  StoryState,
  StoryToastItem,
  TimedOutcome,
  ZombieStoryPack,
} from './types';
import { AtmosphericToasts } from './components/AtmosphericToasts';
import { CheckpointInspectScene } from './components/CheckpointInspectScene';
import { DialogueTimedScene } from './components/DialogueTimedScene';
import { EndingDebriefView } from './components/EndingDebriefView';
import { ScavengeTranslateScene } from './components/ScavengeTranslateScene';

export interface ZombieStoryViewProps {
  targetLang?: string;
  userCefrLevel?: string;
  isArabic?: boolean;
  onBack: () => void;
  onXpEarned?: (xp: number) => void;
}

const LANG_META: Record<
  StoryLanguage,
  { flag: string; labelAr: string; labelEn: string }
> = {
  en: { flag: '🇬🇧', labelAr: 'الإنجليزية', labelEn: 'English' },
  de: { flag: '🇩🇪', labelAr: 'الألمانية', labelEn: 'German' },
  fr: { flag: '🇫🇷', labelAr: 'الفرنسية', labelEn: 'French' },
  es: { flag: '🇪🇸', labelAr: 'الإسبانية', labelEn: 'Spanish' },
  it: { flag: '🇮🇹', labelAr: 'الإيطالية', labelEn: 'Italian' },
};

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type CommittedViewOutcome =
  | {
      nodeId: string;
      kind: 'dialogue_timed';
      outcomeTarget: string;
      outcomeAr: string;
      timedOut: boolean;
      choiceId: string;
      nextNodeId: string;
    }
  | {
      nodeId: string;
      kind: 'checkpoint_inspect';
      outcomeTarget: string;
      outcomeAr: string;
      timedOut: boolean;
      stampType: 'approve' | 'deny' | 'forge' | 'timeout';
      nextNodeId: string;
    }
  | {
      nodeId: string;
      kind: 'scavenge_translate';
      outcomeTarget: string;
      outcomeAr: string;
      timedOut: boolean;
      isCorrect: boolean;
      nextNodeId: string;
    };

export const ZombieStoryView: React.FC<ZombieStoryViewProps> = ({
  targetLang,
  userCefrLevel,
  isArabic: initialArabic = true,
  onBack,
  onXpEarned,
}) => {
  const savedOnBoot = useMemo(() => loadZombieStoryState(), []);

  const [uiArabic, setUiArabic] = useState<boolean>(initialArabic);
  const [selectedLang, setSelectedLang] = useState<StoryLanguage>(() =>
    savedOnBoot ? savedOnBoot.language : resolveInitialLanguage(targetLang)
  );
  const [selectedCefr, setSelectedCefr] = useState<CefrLevel>(() =>
    savedOnBoot ? savedOnBoot.cefrLevel : resolveInitialCefr(userCefrLevel)
  );

  const [inBriefing, setInBriefing] = useState<boolean>(true);
  const [storyState, setStoryState] = useState<StoryState>(() =>
    savedOnBoot ?? createInitialStoryState(selectedLang, selectedCefr)
  );
  const [renderedNodeId, setRenderedNodeId] = useState<string>(() =>
    savedOnBoot ? savedOnBoot.currentNodeId : 'act1_dusk_notebook'
  );
  const [committedOutcome, setCommittedOutcome] =
    useState<CommittedViewOutcome | null>(null);

  const [pack, setPack] = useState<ZombieStoryPack | null>(null);
  const [loadingPack, setLoadingPack] = useState<boolean>(true);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(true);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [toasts, setToasts] = useState<StoryToastItem[]>([]);

  const toastTimeoutsRef = useRef<number[]>([]);
  const endingXpAwardedRef = useRef<boolean>(false);

  // Stop any active TTS or pending timers on unmount
  useEffect(() => {
    return () => {
      void stopUnifiedTts();
      for (const t of toastTimeoutsRef.current) {
        window.clearTimeout(t);
      }
      toastTimeoutsRef.current = [];
    };
  }, []);

  // Lazy-load only the active language story pack
  useEffect(() => {
    let cancelled = false;
    setLoadingPack(true);
    void loadZombieStoryPack(selectedLang)
      .then((loaded) => {
        if (!cancelled) {
          setPack(loaded);
          setLoadingPack(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadingPack(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLang]);

  const pushToasts = useCallback(
    (items: StoryToastItem[]) => {
      if (items.length === 0) return;
      if (items.some((t) => t.variant === 'memory')) {
        playMemoryChime(sfxEnabled);
      }
      setToasts((prev) => [...items, ...prev].slice(0, 2));
      const timerId = window.setTimeout(() => {
        const ids = new Set(items.map((i) => i.id));
        setToasts((prev) => prev.filter((t) => !ids.has(t.id)));
      }, 2400);
      toastTimeoutsRef.current.push(timerId);
    },
    [sfxEnabled]
  );

  const handleSpeak = useCallback(
    (text: string) => {
      if (!pack || !text.trim()) return;
      const rate = getTtsRateForLevel(storyState.cefrLevel);
      void speakText(text, pack.ttsLang, rate, { isArabic: uiArabic });
    },
    [pack, storyState.cefrLevel, uiArabic]
  );

  const startNewRun = useCallback(
    (lang: StoryLanguage, cefr: CefrLevel) => {
      void stopUnifiedTts();
      const preservedEndings = storyState.completedEndings;
      const fresh = createInitialStoryState(lang, cefr, preservedEndings);
      saveZombieStoryState(fresh);
      setStoryState(fresh);
      setRenderedNodeId(fresh.currentNodeId);
      setCommittedOutcome(null);
      endingXpAwardedRef.current = false;
      setInBriefing(false);
      playSirenCue(sfxEnabled);
    },
    [sfxEnabled, storyState.completedEndings]
  );

  const resumeSavedRun = useCallback(() => {
    const saved = loadZombieStoryState();
    if (!saved) {
      startNewRun(selectedLang, selectedCefr);
      return;
    }
    setSelectedLang(saved.language);
    setSelectedCefr(saved.cefrLevel);
    setStoryState(saved);
    setRenderedNodeId(saved.currentNodeId);
    setCommittedOutcome(null);
    endingXpAwardedRef.current = saved.currentNodeId === 'act5_ending_debrief';
    setInBriefing(false);
  }, [selectedLang, selectedCefr, startNewRun]);

  const commitTransition = useCallback(
    (
      nodeId: string,
      choiceId: string,
      timedOut: boolean,
      delta: StateDelta,
      defaultNextNodeId: string,
      conditionalNext: DialogueChoice['conditionalNext'],
      viewOutcome: DistributiveOmit<CommittedViewOutcome, 'nextNodeId'>
    ) => {
      if (!pack) return;
      if (committedOutcome && committedOutcome.nodeId === nodeId) return;

      void stopUnifiedTts();
      if (timedOut) {
        playTimeoutHeartbeat(sfxEnabled);
      }

      const { nextState, toasts: newToasts } = applyOutcome(storyState, pack, {
        nodeId,
        choiceId,
        timedOut,
        delta,
        defaultNextNodeId,
        conditionalNext,
      });

      saveZombieStoryState(nextState);
      setStoryState(nextState);
      setCommittedOutcome({
        ...viewOutcome,
        nextNodeId: nextState.currentNodeId,
      } as CommittedViewOutcome);
      pushToasts(newToasts);

      if (nextState.currentNodeId === 'act5_ending_debrief') {
        setToasts([]);
        if (!endingXpAwardedRef.current) {
          endingXpAwardedRef.current = true;
          onXpEarned?.(120);
        }
      }
    },
    [pack, committedOutcome, sfxEnabled, storyState, pushToasts, onXpEarned]
  );

  const handleContinueToNextNode = useCallback(() => {
    if (!committedOutcome) return;
    const nextId = committedOutcome.nextNodeId;
    setCommittedOutcome(null);
    setToasts([]);
    setRenderedNodeId(nextId);
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Ignore in non-DOM tests
    }

    if (ttsEnabled && pack) {
      const nextNode = pack.nodes[nextId];
      if (nextNode?.kind === 'dialogue_timed') {
        void speakText(
          nextNode.speakerLineTarget,
          pack.ttsLang,
          getTtsRateForLevel(storyState.cefrLevel),
          { isArabic: uiArabic }
        );
      }
    }
  }, [committedOutcome, ttsEnabled, pack, storyState.cefrLevel, uiArabic]);

  const currentNode: StoryNode | null = useMemo(() => {
    if (!pack) return null;
    return pack.nodes[renderedNodeId] ?? pack.nodes[pack.startNodeId] ?? null;
  }, [pack, renderedNodeId]);

  const hasSavedProgress = Boolean(
    savedOnBoot &&
      (savedOnBoot.history.length > 0 ||
        savedOnBoot.currentNodeId !== 'act1_dusk_notebook')
  );

  // =========================================================================
  // LAUNCH BRIEFING & CEFR / LANGUAGE SETUP
  // =========================================================================
  if (inBriefing) {
    const timerSec = getTimerSecondsForLevel(selectedCefr);
    return (
      <div
        data-testid="zombie-story-briefing"
        dir={uiArabic ? 'rtl' : 'ltr'}
        className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#090D14] text-[#F8FAFC] px-3.5 sm:px-5 pt-safe pb-12"
      >
        <div className="max-w-xl mx-auto space-y-4 pt-3">
          {/* Top Navigation */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="zombie-back-btn"
              onClick={onBack}
              className="min-h-[48px] px-4 rounded-2xl bg-[#141B26] hover:bg-[#1C2636] border border-slate-700/60 text-sm font-black flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowRight size={17} />
              <span>{uiArabic ? 'العودة' : 'Back'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUiArabic((a) => !a)}
                className="min-h-[48px] px-3.5 rounded-2xl bg-[#141B26] border border-slate-700/60 text-xs font-black text-amber-300 cursor-pointer"
              >
                {uiArabic ? 'UI: عربي' : 'UI: EN'}
              </button>
              <button
                type="button"
                onClick={() => setSfxEnabled((s) => !s)}
                aria-label={uiArabic ? 'المؤثرات الصوتية' : 'Sound Effects'}
                className="min-h-[48px] min-w-[48px] rounded-2xl bg-[#141B26] border border-slate-700/60 flex items-center justify-center text-slate-200 cursor-pointer"
              >
                {sfxEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </div>
          </div>

          {/* Atmospheric Title Dossier */}
          <section className="rounded-3xl border border-amber-500/40 bg-gradient-to-br from-[#1B1410] via-[#111722] to-[#090D14] p-5 space-y-3 shadow-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-rose-500/20 border border-rose-500/45 text-rose-200">
              <span>☣️</span>
              <span>
                {uiArabic
                  ? 'إصدار خاص · ١٠٠٪ بدون إنترنت'
                  : 'SPECIAL ZOMBIE EDITION · 100% OFFLINE'}
              </span>
            </div>

            <h1 className="text-2xl font-black text-[#F8FAFC] leading-tight">
              {uiArabic
                ? 'العبور الأخير — نقطة تفتيش الميناء'
                : 'The Last Crossing — Zombie Checkpoint'}
            </h1>

            <p className="text-xs sm:text-sm font-bold text-slate-300 leading-relaxed">
              {uiArabic
                ? 'كريم (مهندس موانئ) وبنته لينا (١١ سنة) بيحاولوا يوصلوا لعبارة الفجر الأخيرة. القرارات ليها مؤقت حقيقي، الصمت له ثمن، وتفتيش الأوراق باللغة الهدف هيحدد مين هيعيش.'
                : 'Kareem and his 11-year-old daughter Lina race for the last dawn ferry. Live depleting timers, real silence consequences, and Papers-Please document inspections in your target language.'}
            </p>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px] font-black">
              <div className="rounded-xl bg-[#0B1018] border border-slate-700/60 p-2 text-amber-300">
                ⏱️ {uiArabic ? 'صمت = قرار' : 'Real Silence'}
              </div>
              <div className="rounded-xl bg-[#0B1018] border border-slate-700/60 p-2 text-emerald-300">
                🪪 {uiArabic ? 'تفتيش أوراق' : 'Doc Inspection'}
              </div>
              <div className="rounded-xl bg-[#0B1018] border border-slate-700/60 p-2 text-rose-300">
                🧭 {uiArabic ? '٤ نهايات' : '4 Endings'}
              </div>
            </div>
          </section>

          {/* 5 Target Language Picker */}
          <section className="rounded-3xl bg-[#111824] border border-slate-700/60 p-4 space-y-2.5">
            <div className="text-xs font-black text-amber-300">
              {uiArabic ? 'اختر لغة المهمة (٥ لغات)' : 'Target Language (5 Packs)'}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {ZOMBIE_STORY_LANGUAGES.map((code) => {
                const meta = LANG_META[code];
                const active = selectedLang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    data-testid={`zombie-lang-${code}`}
                    onClick={() => setSelectedLang(code)}
                    className={`min-h-[56px] px-1 py-2 rounded-2xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
                      active
                        ? 'bg-amber-500 text-[#0B1120] border-amber-400 font-black shadow-lg'
                        : 'bg-[#0B1120] text-slate-200 border-slate-700/60 font-bold hover:border-amber-400/50'
                    }`}
                  >
                    <span className="text-lg leading-none">{meta.flag}</span>
                    <span className="text-[11px] uppercase">{code}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* CEFR Adaptive Difficulty Picker */}
          <section className="rounded-3xl bg-[#111824] border border-slate-700/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-300">
                {uiArabic
                  ? 'مستوى الصعوبة (CEFR A0 ➔ C1)'
                  : 'CEFR Difficulty (A0 → C1)'}
              </span>
              <span className="text-xs font-black text-emerald-300 tabular-nums">
                ⏱️ {timerSec}s
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {ZOMBIE_CEFR_LEVELS.map((lvl) => {
                const active = selectedCefr === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    data-testid={`zombie-cefr-${lvl}`}
                    onClick={() => setSelectedCefr(lvl)}
                    className={`min-h-[48px] rounded-xl border text-xs font-black cursor-pointer transition ${
                      active
                        ? 'bg-emerald-500 text-[#071318] border-emerald-400'
                        : 'bg-[#0B1120] text-slate-200 border-slate-700/60'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#0B1120] border border-slate-700/60 px-3 py-2 text-xs font-bold text-slate-300">
              {selectedCefr === 'A0' || selectedCefr === 'A1'
                ? uiArabic
                  ? '٢٠ ثانية · نطق أبطأ · تلميحات عربية كاملة للكلمات'
                  : '20s timer · Slower TTS · Tap-to-reveal Arabic word hints'
                : selectedCefr === 'A2' || selectedCefr === 'B1'
                  ? uiArabic
                    ? '١٤ ثانية · سرعة متوسطة · تلميحات الكلمات المفتاحية فقط'
                    : '14s timer · Natural pace · Key-word hints only'
                  : uiArabic
                    ? '٩ ثوانٍ · انغماس كامل بدون تلميح عربي أثناء التوقيت · مصطلحات رسمية خادعة'
                    : '9s timer · Full immersion (zero Arabic hints during timer) · Deceptive formal wording'}
            </div>
          </section>

          {/* Launch Actions */}
          <div className="space-y-2.5 pt-1">
            {hasSavedProgress && savedOnBoot && (
              <button
                type="button"
                data-testid="zombie-resume-btn"
                onClick={resumeSavedRun}
                className="w-full min-h-[54px] px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#071318] font-black text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <Play size={18} className="fill-current" />
                <span>
                  {uiArabic
                    ? `استكمل رحلتك (الفصل ${savedOnBoot.currentAct} · ${LANG_META[savedOnBoot.language].flag})`
                    : `Resume Crossing (Act ${savedOnBoot.currentAct} · ${savedOnBoot.language.toUpperCase()})`}
                </span>
              </button>
            )}

            <button
              type="button"
              data-testid="zombie-start-btn"
              disabled={loadingPack}
              onClick={() => startNewRun(selectedLang, selectedCefr)}
              className="w-full min-h-[54px] px-5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-[#0B1120] font-black text-base flex items-center justify-center gap-2 cursor-pointer shadow-xl"
            >
              {hasSavedProgress ? <RotateCcw size={18} /> : <Play size={18} className="fill-current" />}
              <span>
                {loadingPack
                  ? uiArabic
                    ? 'جاري تجهيز ملف المهمة...'
                    : 'Loading Dossier...'
                  : hasSavedProgress
                    ? uiArabic
                      ? 'ابدأ محاولة جديدة من الفصل ١'
                      : 'Start Fresh Crossing (Act 1)'
                    : uiArabic
                      ? 'ابدأ العبور الأخير الآن'
                      : 'Begin The Last Crossing'}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ACTIVE SURVIVAL PLAYER
  // =========================================================================
  return (
    <div
      data-testid="zombie-story-player"
      dir={uiArabic ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#090D14] text-[#F8FAFC] pb-10"
    >
      <AtmosphericToasts toasts={toasts} isArabic={uiArabic} />

      {/* Sticky Survival HUD */}
      <header className="sticky top-0 z-30 bg-[#0A0E15]/95 backdrop-blur-md border-b border-slate-800 px-3 py-2.5 pt-safe">
        <div className="max-w-2xl mx-auto space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                void stopUnifiedTts();
                setInBriefing(true);
              }}
              className="min-h-[44px] px-3 rounded-xl bg-[#141B26] border border-slate-700/60 text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowRight size={15} />
              <span>{uiArabic ? 'القائمة' : 'Menu'}</span>
            </button>

            <div className="text-center min-w-0">
              <div className="text-[11px] font-black text-amber-300 truncate">
                {LANG_META[storyState.language].flag}{' '}
                {uiArabic
                  ? `الفصل ${storyState.currentAct} / ٥`
                  : `ACT ${storyState.currentAct} / 5`}{' '}
                · {storyState.cefrLevel}
              </div>
              <div className="text-xs font-black text-white truncate">
                {pack ? (uiArabic ? pack.titleAr : pack.titleTarget) : ''}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setTtsEnabled((t) => !t)}
                aria-label={uiArabic ? 'تبديل النطق' : 'Toggle TTS'}
                className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer ${
                  ttsEnabled
                    ? 'bg-amber-500/20 border-amber-400/45 text-amber-300'
                    : 'bg-[#141B26] border-slate-700/60 text-slate-400'
                }`}
              >
                {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>
          </div>

          {/* Compact Survival Metrics Strip */}
          <div className="grid grid-cols-5 gap-1.5 text-[11px] font-black text-center">
            <div className="rounded-xl bg-[#121824] border border-slate-700/50 py-1 px-1 flex items-center justify-center gap-1 text-emerald-300">
              <Heart size={12} />
              <span className="tabular-nums">{storyState.trust}%</span>
            </div>
            <div
              className={`rounded-xl bg-[#121824] border py-1 px-1 flex items-center justify-center gap-1 ${
                storyState.alertLevel >= 70
                  ? 'border-rose-500/60 text-rose-300 animate-pulse'
                  : 'border-slate-700/50 text-amber-300'
              }`}
            >
              <AlertTriangle size={12} />
              <span className="tabular-nums">{storyState.alertLevel}%</span>
            </div>
            <div className="rounded-xl bg-[#121824] border border-slate-700/50 py-1 px-1 flex items-center justify-center gap-1 text-sky-300">
              <Pill size={12} />
              <span className="tabular-nums">{storyState.supplies.meds}</span>
            </div>
            <div className="rounded-xl bg-[#121824] border border-slate-700/50 py-1 px-1 flex items-center justify-center gap-1 text-orange-300">
              <Utensils size={12} />
              <span className="tabular-nums">{storyState.supplies.food}</span>
            </div>
            <div className="rounded-xl bg-[#121824] border border-slate-700/50 py-1 px-1 flex items-center justify-center gap-1 text-yellow-300">
              <BatteryCharging size={12} />
              <span className="tabular-nums">{storyState.supplies.battery}</span>
            </div>
          </div>

          {/* Companion Status Pills */}
          <div className="flex items-center justify-center gap-2 text-[10px] font-black flex-wrap">
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Shield size={11} />
            </span>
            {(
              [
                { id: 'lina', ar: 'لينا', en: 'Lina' },
                { id: 'nadia', ar: 'د. نادية', en: 'Nadia' },
                { id: 'sami', ar: 'سامي', en: 'Sami' },
              ] as const
            ).map((comp) => {
              const st = storyState.companions[comp.id] || 'alive';
              const cls =
                st === 'alive'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                  : st === 'injured'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/40 line-through';
              return (
                <span key={comp.id} className={`px-2 py-0.5 rounded-full border ${cls}`}>
                  {uiArabic ? comp.ar : comp.en}
                </span>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Scene Stage */}
      <main className="max-w-2xl mx-auto px-3.5 sm:px-5 pt-4">
        {loadingPack || !pack || !currentNode ? (
          <div className="h-56 rounded-3xl bg-[#111824] border border-slate-700/50 animate-pulse" />
        ) : currentNode.kind === 'dialogue_timed' ? (
          <DialogueTimedScene
            key={currentNode.id}
            node={currentNode}
            cefrLevel={storyState.cefrLevel}
            ttsLang={pack.ttsLang}
            ttsEnabled={ttsEnabled}
            sfxEnabled={sfxEnabled}
            isArabic={uiArabic}
            memoryFlags={storyState.memoryFlags}
            committedOutcome={
              committedOutcome &&
              committedOutcome.nodeId === currentNode.id &&
              committedOutcome.kind === 'dialogue_timed'
                ? committedOutcome
                : null
            }
            onSpeak={handleSpeak}
            onSelectChoice={(choice: DialogueChoice) =>
              commitTransition(
                currentNode.id,
                choice.id,
                false,
                choice.delta,
                choice.nextNodeId,
                choice.conditionalNext,
                {
                  nodeId: currentNode.id,
                  kind: 'dialogue_timed',
                  outcomeTarget: choice.outcomeTarget,
                  outcomeAr: choice.outcomeAr,
                  timedOut: false,
                  choiceId: choice.id,
                }
              )
            }
            onTimeout={(timeoutOutcome: TimedOutcome) =>
              commitTransition(
                currentNode.id,
                timeoutOutcome.id,
                true,
                timeoutOutcome.delta,
                timeoutOutcome.nextNodeId,
                timeoutOutcome.conditionalNext,
                {
                  nodeId: currentNode.id,
                  kind: 'dialogue_timed',
                  outcomeTarget: timeoutOutcome.outcomeTarget,
                  outcomeAr: timeoutOutcome.outcomeAr,
                  timedOut: true,
                  choiceId: timeoutOutcome.id,
                }
              )
            }
            onContinue={handleContinueToNextNode}
          />
        ) : currentNode.kind === 'checkpoint_inspect' ? (
          <CheckpointInspectScene
            key={currentNode.id}
            node={currentNode}
            cefrLevel={storyState.cefrLevel}
            sfxEnabled={sfxEnabled}
            isArabic={uiArabic}
            committedOutcome={
              committedOutcome &&
              committedOutcome.nodeId === currentNode.id &&
              committedOutcome.kind === 'checkpoint_inspect'
                ? committedOutcome
                : null
            }
            onSpeak={handleSpeak}
            onStampAction={(
              stampType: 'approve' | 'deny' | 'forge',
              outcome: CheckpointOutcome
            ) =>
              commitTransition(
                currentNode.id,
                outcome.id,
                false,
                outcome.delta,
                outcome.nextNodeId,
                outcome.conditionalNext,
                {
                  nodeId: currentNode.id,
                  kind: 'checkpoint_inspect',
                  outcomeTarget: outcome.outcomeTarget,
                  outcomeAr: outcome.outcomeAr,
                  timedOut: false,
                  stampType,
                }
              )
            }
            onTimeout={(timeoutOutcome: CheckpointOutcome) =>
              commitTransition(
                currentNode.id,
                timeoutOutcome.id,
                true,
                timeoutOutcome.delta,
                timeoutOutcome.nextNodeId,
                timeoutOutcome.conditionalNext,
                {
                  nodeId: currentNode.id,
                  kind: 'checkpoint_inspect',
                  outcomeTarget: timeoutOutcome.outcomeTarget,
                  outcomeAr: timeoutOutcome.outcomeAr,
                  timedOut: true,
                  stampType: 'timeout',
                }
              )
            }
            onContinue={handleContinueToNextNode}
          />
        ) : currentNode.kind === 'scavenge_translate' ? (
          <ScavengeTranslateScene
            key={currentNode.id}
            node={currentNode}
            cefrLevel={storyState.cefrLevel}
            sfxEnabled={sfxEnabled}
            isArabic={uiArabic}
            committedOutcome={
              committedOutcome &&
              committedOutcome.nodeId === currentNode.id &&
              committedOutcome.kind === 'scavenge_translate'
                ? committedOutcome
                : null
            }
            onSpeak={handleSpeak}
            onSelectOption={(opt: ScavengeOption) =>
              commitTransition(
                currentNode.id,
                opt.id,
                false,
                opt.delta,
                opt.nextNodeId,
                opt.conditionalNext,
                {
                  nodeId: currentNode.id,
                  kind: 'scavenge_translate',
                  outcomeTarget: opt.outcomeTarget,
                  outcomeAr: opt.outcomeAr,
                  timedOut: false,
                  isCorrect: opt.isCorrect,
                }
              )
            }
            onTimeout={(timeoutOutcome: TimedOutcome) =>
              commitTransition(
                currentNode.id,
                timeoutOutcome.id,
                true,
                timeoutOutcome.delta,
                timeoutOutcome.nextNodeId,
                timeoutOutcome.conditionalNext,
                {
                  nodeId: currentNode.id,
                  kind: 'scavenge_translate',
                  outcomeTarget: timeoutOutcome.outcomeTarget,
                  outcomeAr: timeoutOutcome.outcomeAr,
                  timedOut: true,
                  isCorrect: false,
                }
              )
            }
            onContinue={handleContinueToNextNode}
          />
        ) : (
          <EndingDebriefView
            node={currentNode}
            pack={pack}
            state={storyState}
            isArabic={uiArabic}
            onSpeak={handleSpeak}
            onReplay={() => startNewRun(storyState.language, storyState.cefrLevel)}
            onChangeSetup={() => {
              clearZombieStoryState();
              setInBriefing(true);
            }}
            onBack={() => {
              void stopUnifiedTts();
              onBack();
            }}
          />
        )}
      </main>
    </div>
  );
};

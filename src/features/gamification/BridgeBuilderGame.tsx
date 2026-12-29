// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Lightbulb, RotateCcw, Share2, Sparkles, Trophy, Volume2 } from 'lucide-react';
import type { ProgressionState } from '../../progression/types';
import { getUnifiedXpStats } from '../../progression/xpSelector';
import { haptics } from '../../utils/haptics';
import { speakUnified, TTS_RATE_NORMAL } from '../../utils/offlineTts';
import { shareAchievementCard } from '../../utils/shareAchievementCard';

interface BridgePuzzle {
  id: string;
  arabicThought: string;
  englishGloss: string;
  targetPlanks: string[];
  decoyPlanks: string[];
  trapHintAr: string;
  trapHintEn: string;
  tagAr: string;
  tagEn: string;
}

const BRIDGE_PUZZLES: readonly BridgePuzzle[] = [
  {
    id: 'copula-ready',
    arabicThought: 'أنا جاهز دلوقتي',
    englishGloss: 'I am ready now',
    targetPlanks: ['I', 'am', 'ready', 'now'],
    decoyPlanks: ['is', 'are'],
    trapHintAr: 'في الإنجليزي لازم نضيف الرابط «am» بعد «I» قبل الصفة — ماينفعش «I ready».',
    trapHintEn: 'English needs the link word "am" after "I" before an adjective.',
    tagAr: 'الرابط الخفي \u2066(am / is / are)\u2069',
    tagEn: 'Hidden Link (am / is / are)',
  },
  {
    id: 'adj-before-noun',
    arabicThought: 'عندي عربية حمراء',
    englishGloss: 'I have a red car',
    targetPlanks: ['I', 'have', 'a', 'red', 'car'],
    decoyPlanks: ['car red'],
    trapHintAr: 'في الإنجليزي الصفة بتيجي قبل الاسم: «red car» مش «car red».',
    trapHintEn: 'In English, the describing word comes before the noun: "red car".',
    tagAr: 'الصفة قبل الاسم',
    tagEn: 'Adjective Before Noun',
  },
  {
    id: 'age-be',
    arabicThought: 'عندي عشرين سنة',
    englishGloss: 'I am twenty years old',
    targetPlanks: ['I', 'am', 'twenty', 'years', 'old'],
    decoyPlanks: ['have'],
    trapHintAr: 'لما نتكلم عن العمر بالإنجليزي بنقول «I am ... years old» مش «I have».',
    trapHintEn: 'For age in English, use "I am ... years old", not "I have".',
    tagAr: 'التعبير عن العمر',
    tagEn: 'Talking About Age',
  },
  {
    id: 'article-job',
    arabicThought: 'هو دكتور شاطر',
    englishGloss: 'He is a good doctor',
    targetPlanks: ['He', 'is', 'a', 'good', 'doctor'],
    decoyPlanks: ['am'],
    trapHintAr: 'قبل المهنة المفردة بنحتاج «a» والصفة «good» تسبق «doctor».',
    trapHintEn: 'Use "a" before a singular job, with "good" right before "doctor".',
    tagAr: 'أداة المفرد والمهنة',
    tagEn: 'Singular Article & Job',
  },
  {
    id: 'want-to',
    arabicThought: 'عايز أروح البيت',
    englishGloss: 'I want to go home',
    targetPlanks: ['I', 'want', 'to', 'go', 'home'],
    decoyPlanks: ['for', 'at'],
    trapHintAr: 'بين الفعلين «want» و«go» بنربط بكلمة «to» — وكلمة «home» بتيجي مباشرة بدون حرف جر.',
    trapHintEn: 'Connect "want" and "go" with "to", and say "go home" directly.',
    tagAr: 'الربط بين فعلين (want to)',
    tagEn: 'Linking Two Verbs (want to)',
  },
  {
    id: 'preposition-day',
    arabicThought: 'هنتقابل يوم الإثنين',
    englishGloss: 'We meet on Monday',
    targetPlanks: ['We', 'meet', 'on', 'Monday'],
    decoyPlanks: ['in', 'at'],
    trapHintAr: 'أيام الأسبوع في الإنجليزي دايماً بتاخد «on» (on Monday) مش «in».',
    trapHintEn: 'Days of the week always use "on" ("on Monday"), not "in".',
    tagAr: 'حرف الجر مع الأيام',
    tagEn: 'Days Use "on"',
  },
  {
    id: 'third-person-doesnt',
    arabicThought: 'هي مش بتشرب قهوة',
    englishGloss: "She doesn't drink coffee",
    targetPlanks: ['She', "doesn't", 'drink', 'coffee'],
    decoyPlanks: ["don't", 'drinks'],
    trapHintAr: 'مع «She / He» بنستخدم «doesn’t» والفعل بعدها يرجع أصله «drink» بدون s.',
    trapHintEn: 'With "She", use "doesn\'t" followed by the base verb "drink".',
    tagAr: 'النفي مع المفرد',
    tagEn: 'Singular Negative',
  },
];

interface PlankToken {
  uid: string;
  text: string;
  isDecoy: boolean;
}

function deterministicShuffle(puzzle: BridgePuzzle, seed: number): PlankToken[] {
  const items: PlankToken[] = [
    ...puzzle.targetPlanks.map((text, idx) => ({ uid: `${puzzle.id}-t-${idx}`, text, isDecoy: false })),
    ...puzzle.decoyPlanks.map((text, idx) => ({ uid: `${puzzle.id}-d-${idx}`, text, isDecoy: true })),
  ];
  for (let i = items.length - 1; i > 0; i--) {
    const j = (seed * 31 + i * 17 + items[i].text.length * 7) % (i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

interface BridgeBuilderGameProps {
  progression: ProgressionState;
  isArabic: boolean;
  onBack: () => void;
  onXpEarned: (xp: number) => void;
  onToast?: (ar: string, en: string) => void;
}

const MAX_LANTERN = 100;

export const BridgeBuilderGame: React.FC<BridgeBuilderGameProps> = ({
  progression,
  isArabic,
  onBack,
  onXpEarned,
  onToast,
}) => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [placed, setPlaced] = useState<PlankToken[]>([]);
  const [lantern, setLantern] = useState(MAX_LANTERN);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [coachHint, setCoachHint] = useState<string | null>(null);
  const [roundCleared, setRoundCleared] = useState(false);
  const [finished, setFinished] = useState(false);

  const puzzle = BRIDGE_PUZZLES[roundIndex];
  const stats = useMemo(() => getUnifiedXpStats(progression), [progression]);

  const pool = useMemo(() => {
    const all = deterministicShuffle(puzzle, roundIndex + 3);
    const placedIds = new Set(placed.map((p) => p.uid));
    return all.filter((p) => !placedIds.has(p.uid));
  }, [puzzle, roundIndex, placed]);

  // Gentle lantern countdown while actively solving a bridge
  useEffect(() => {
    if (finished || roundCleared) return;
    const timer = window.setInterval(() => {
      setLantern((prev) => Math.max(12, prev - 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, [finished, roundCleared]);

  const handlePlankTap = (token: PlankToken) => {
    if (roundCleared || finished) return;
    const expectedWord = puzzle.targetPlanks[placed.length];

    if (token.isDecoy || token.text !== expectedWord) {
      haptics.warning();
      setCombo(0);
      setLantern((prev) => Math.max(12, prev - 10));
      setCoachHint(isArabic ? puzzle.trapHintAr : puzzle.trapHintEn);
      return;
    }

    haptics.tap();
    setCoachHint(null);
    const nextPlaced = [...placed, token];
    setPlaced(nextPlaced);

    if (nextPlaced.length === puzzle.targetPlanks.length) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((prev) => Math.max(prev, nextCombo));
      const bonus = nextCombo >= 3 ? 10 : nextCombo >= 2 ? 5 : 0;
      const earned = 15 + bonus;
      setSessionXp((prev) => prev + earned);
      onXpEarned(earned);
      setRoundCleared(true);
      setLantern((prev) => Math.min(MAX_LANTERN, prev + 22));

      if (nextCombo >= 2) {
        haptics.combo(nextCombo);
      } else {
        haptics.success();
      }
      void speakUnified({
        text: puzzle.englishGloss,
        lang: 'en-US',
        rate: TTS_RATE_NORMAL,
        isArabic,
      });
    }
  };

  const handleNextRound = () => {
    haptics.tap();
    if (roundIndex + 1 >= BRIDGE_PUZZLES.length) {
      haptics.celebrate();
      setFinished(true);
      return;
    }
    setRoundIndex((prev) => prev + 1);
    setPlaced([]);
    setCoachHint(null);
    setRoundCleared(false);
  };

  const handleRestart = () => {
    haptics.tap();
    setRoundIndex(0);
    setPlaced([]);
    setLantern(MAX_LANTERN);
    setCombo(0);
    setBestCombo(0);
    setSessionXp(0);
    setCoachHint(null);
    setRoundCleared(false);
    setFinished(false);
  };

  const handleShareVictory = async () => {
    const outcome = await shareAchievementCard({
      kind: 'bridge-builder',
      titleAr: 'بطل جسر الجملة',
      titleEn: 'Bridge Builder Champion',
      headline: isArabic ? `+${sessionXp} XP · سلسلة ×${Math.max(1, bestCombo)}` : `+${sessionXp} XP · ×${Math.max(1, bestCombo)} Combo`,
      subtitle: isArabic
        ? `عبرت ${BRIDGE_PUZZLES.length} جسور إنجليزي بدون ترجمة حرفية`
        : `Crossed ${BRIDGE_PUZZLES.length} Arabic-to-English sentence bridges`,
      badgeText: isArabic ? `المستوى ${stats.levelNumber} · ${stats.rankTitleAr}` : `Level ${stats.levelNumber} · ${stats.rankTitleEn}`,
      isArabic,
    });
    if (outcome === 'downloaded') {
      onToast?.('🖼️ تم حفظ بطاقة جسر الجملة كصورة!', '🖼️ Saved Bridge Builder card as PNG!');
    }
  };

  const bridgeProgress = puzzle.targetPlanks.length > 0 ? placed.length / puzzle.targetPlanks.length : 0;
  const travelerX = 56 + bridgeProgress * 288;
  const lanternOpacity = 0.25 + (lantern / MAX_LANTERN) * 0.75;

  return (
    <div
      data-testid="bridge-builder-view"
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip px-4 pt-safe pb-safe flex flex-col"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Top Bar */}
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between gap-3 py-3">
        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onBack();
          }}
          aria-label={isArabic ? 'العودة إلى التدريب' : 'Back to Practice'}
          className="min-h-[48px] px-4 py-2 rounded-2xl border text-sm font-black cursor-pointer active:scale-95 transition"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        >
          {isArabic ? '→ رجوع' : '← Back'}
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-base sm:text-lg font-black m-0 truncate" style={{ color: 'var(--ink)' }}>
            🌉 {isArabic ? 'جسر الجملة' : 'Bridge Builder'}
          </h1>
          <p className="text-[11px] font-bold m-0" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? `جسر ${roundIndex + 1} من ${BRIDGE_PUZZLES.length} · +${sessionXp} XP`
              : `Bridge ${roundIndex + 1} of ${BRIDGE_PUZZLES.length} · +${sessionXp} XP`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {combo >= 2 && (
            <span
              data-testid="bridge-combo-badge"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-400 border border-amber-400/40"
            >
              <Flame size={13} />
              <span>×{combo}</span>
            </span>
          )}
          <span
            className="px-2.5 py-1 rounded-full text-xs font-black border"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--accent)' }}
          >
            {isArabic ? `مستوى ${stats.levelNumber}` : `Lv ${stats.levelNumber}`}
          </span>
        </div>
      </header>

      {finished ? (
        <main className="w-full max-w-xl mx-auto flex-1 flex flex-col items-center justify-center py-8">
          <div
            data-testid="bridge-victory-card"
            className="w-full rounded-3xl p-6 border text-center space-y-4 shadow-xl"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
              <Trophy size={32} />
            </div>
            <h2 className="text-2xl font-black m-0" style={{ color: 'var(--ink)' }}>
              {isArabic ? 'عاش! عبرت كل الجسور 🎉' : 'You Crossed Every Bridge! 🎉'}
            </h2>
            <p className="text-sm m-0" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? `جمعت +${sessionXp} XP بأعلى سلسلة ×${Math.max(1, bestCombo)} — عقلك بدأ يبني الجملة الإنجليزي مباشرة.`
                : `Earned +${sessionXp} XP with a ×${Math.max(1, bestCombo)} best combo — your English sentence instinct is clicking.`}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => void handleShareVictory()}
                className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl border font-black text-sm inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
              >
                <Share2 size={16} />
                <span>{isArabic ? 'مشاركة بطاقة الإنجاز' : 'Share Card'}</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl font-black text-sm inline-flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <RotateCcw size={16} />
                <span>{isArabic ? 'العب تاني' : 'Play Again'}</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main className="w-full max-w-4xl mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start py-2 pb-10">
          {/* Left / Top Pane: Pure-SVG 60fps River & Bridge Stage */}
          <section
            aria-label={isArabic ? 'مشهد الجسر والنهر' : 'River bridge scene'}
            className="lg:col-span-7 rounded-3xl border overflow-hidden shadow-lg"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            {/* Lantern bar */}
            <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-3">
              <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                {isArabic ? puzzle.tagAr : puzzle.tagEn}
              </span>
              <div className="flex items-center gap-2 min-w-[110px]">
                <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
                  🏮 {lantern}%
                </span>
                <div className="w-20 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-2)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${lantern}%`,
                      backgroundColor: lantern > 40 ? '#F59E0B' : '#EF4444',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Pure SVG 60fps River & Bridge */}
            <div className="px-3 pb-2">
              <svg
                viewBox="0 0 400 180"
                className="w-full h-auto rounded-2xl block"
                role="img"
                aria-label={
                  isArabic
                    ? `تقدم بناء الجسر: ${placed.length} من ${puzzle.targetPlanks.length} ألواح`
                    : `Bridge progress: ${placed.length} of ${puzzle.targetPlanks.length} planks`
                }
              >
                <defs>
                  <linearGradient id="tbSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0F172A" />
                    <stop offset="100%" stopColor="#1E3A5F" />
                  </linearGradient>
                  <linearGradient id="tbRiver" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0E7490" />
                    <stop offset="50%" stopColor="#0284C7" />
                    <stop offset="100%" stopColor="#0E7490" />
                  </linearGradient>
                  <radialGradient id="tbLanternGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FDE68A" stopOpacity={lanternOpacity} />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Night Sky & Lantern Aura */}
                <rect width="400" height="180" fill="url(#tbSky)" />
                <circle cx="340" cy="40" r="54" fill="url(#tbLanternGlow)" />
                <circle cx="340" cy="40" r="10" fill="#FDE68A" opacity={lanternOpacity} />
                <circle cx="88" cy="30" r="2" fill="#E2E8F0" opacity="0.7" />
                <circle cx="152" cy="22" r="1.5" fill="#E2E8F0" opacity="0.6" />
                <circle cx="240" cy="36" r="2" fill="#E2E8F0" opacity="0.7" />

                {/* River */}
                <rect x="0" y="128" width="400" height="52" fill="url(#tbRiver)" />
                <path d="M 10 146 Q 45 140 80 146 T 150 146 T 220 146 T 290 146 T 380 146" fill="none" stroke="#7DD3FC" strokeWidth="2" opacity="0.45" />
                <path d="M 30 162 Q 65 156 100 162 T 180 162 T 260 162 T 350 162" fill="none" stroke="#BAE6FD" strokeWidth="1.5" opacity="0.35" />

                {/* Left & Right Banks */}
                <path d="M 0 112 L 62 112 L 74 134 L 0 134 Z" fill="#334155" />
                <path d="M 338 112 L 400 112 L 400 134 L 326 134 Z" fill="#15803D" />

                {/* Bridge Rope Guide */}
                <line x1="62" y1="112" x2="338" y2="112" stroke="#94A3B8" strokeDasharray="5 5" strokeWidth="2" opacity="0.5" />

                {/* Dynamic Wooden Bridge Planks */}
                {puzzle.targetPlanks.map((word, idx) => {
                  const total = puzzle.targetPlanks.length;
                  const gap = 270 / total;
                  const x = 66 + idx * gap;
                  const w = gap - 6;
                  const isBuilt = idx < placed.length;
                  return (
                    <g key={idx}>
                      <rect
                        x={x}
                        y={isBuilt ? 106 : 114}
                        width={w}
                        height={14}
                        rx={4}
                        fill={isBuilt ? '#D97706' : '#1E293B'}
                        stroke={isBuilt ? '#FDE68A' : '#475569'}
                        strokeWidth="1.5"
                        style={{ transition: 'all 220ms ease-out' }}
                      />
                      {isBuilt && (
                        <text
                          x={x + w / 2}
                          y={98}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="700"
                          fill="#FEF3C7"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {word}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Traveler Marker */}
                <g style={{ transform: `translateX(${travelerX - 56}px)`, transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
                  <circle cx="56" cy="96" r="9" fill="#10B981" stroke="#ECFDF5" strokeWidth="2" />
                  <circle cx="56" cy="83" r="5" fill="#FDE68A" />
                </g>
              </svg>
            </div>

            {/* Arabic Thought Prompt */}
            <div className="p-4 pt-2 space-y-2 text-center">
              <span className="text-xs font-bold block" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? 'الفكرة بالعربي — ابنِ جسرها بالإنجليزي:' : 'Arabic thought — build its English bridge:'}
              </span>
              <div
                data-testid="bridge-arabic-prompt"
                className="text-2xl sm:text-3xl font-black leading-snug"
                style={{ color: 'var(--ink)' }}
              >
                «{puzzle.arabicThought}»
              </div>
            </div>
          </section>

          {/* Right / Bottom Pane: Planks & Coach Feedback */}
          <section className="lg:col-span-5 space-y-4">
            {/* Assembled Bridge Slots */}
            <div
              className="rounded-3xl p-4 border space-y-2.5"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black" style={{ color: 'var(--ink-muted)' }}>
                  {isArabic ? 'الجملة التي تبنيها' : 'Your Bridge Sentence'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    haptics.tap();
                    void speakUnified({ text: puzzle.englishGloss, lang: 'en-US', rate: TTS_RATE_NORMAL, isArabic });
                  }}
                  aria-label={isArabic ? 'استمع للجملة الإنجليزية' : 'Listen to English sentence'}
                  className="min-h-[48px] min-w-[48px] px-3 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
                >
                  <Volume2 size={15} />
                  <span>{isArabic ? 'اسمع' : 'Hear'}</span>
                </button>
              </div>

              <div
                dir="ltr"
                className="min-h-[60px] p-3 rounded-2xl border flex flex-wrap items-center gap-2"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                {placed.length === 0 ? (
                  <span className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? 'اضغط على الألواح بالترتيب الصحيح...' : 'Tap the planks in the right order...'}
                  </span>
                ) : (
                  placed.map((token) => (
                    <span
                      key={token.uid}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-base shadow-sm"
                    >
                      {token.text}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Coach Hint on Interference Trap */}
            {coachHint && (
              <div
                role="alert"
                data-testid="bridge-coach-hint"
                className="rounded-2xl p-3.5 border border-amber-500/40 bg-amber-500/10 flex items-start gap-2.5 text-start"
              >
                <Lightbulb size={18} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-bold leading-relaxed m-0" style={{ color: 'var(--ink)' }}>
                  {coachHint}
                </p>
              </div>
            )}

            {/* Floating Plank Pool OR Round Cleared CTA */}
            {roundCleared ? (
              <div
                data-testid="bridge-round-cleared"
                className="rounded-3xl p-5 border border-emerald-500/40 bg-emerald-500/15 space-y-3 text-center"
              >
                <div className="inline-flex items-center gap-1.5 text-emerald-400 font-black text-sm">
                  <Sparkles size={16} />
                  <span>{isArabic ? 'ممتاز! الجسر اكتمل' : 'Bridge Complete!'}</span>
                </div>
                <p dir="ltr" className="text-xl font-black m-0" style={{ color: 'var(--ink)' }}>
                  {puzzle.englishGloss}
                </p>
                <button
                  type="button"
                  data-testid="bridge-next-btn"
                  onClick={handleNextRound}
                  className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg cursor-pointer active:scale-95 transition"
                >
                  {roundIndex + 1 >= BRIDGE_PUZZLES.length
                    ? isArabic
                      ? 'عرض النتيجة النهائية 🏆'
                      : 'View Final Score 🏆'
                    : isArabic
                      ? 'الجسر التالي ←'
                      : 'Next Bridge →'}
                </button>
              </div>
            ) : (
              <div
                dir="ltr"
                className="flex flex-wrap gap-2.5 justify-center p-4 rounded-3xl border"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                {pool.map((token) => (
                  <button
                    key={token.uid}
                    type="button"
                    data-testid={`bridge-plank-${token.text}`}
                    onClick={() => handlePlankTap(token)}
                    aria-label={
                      isArabic ? `لوح الكلمة ${token.text}` : `Bridge plank ${token.text}`
                    }
                    className="min-h-[48px] min-w-[64px] px-4 py-2.5 rounded-2xl border font-black text-base shadow-sm cursor-pointer active:scale-95 transition hover:border-amber-400"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      borderColor: 'var(--border)',
                      color: 'var(--ink)',
                    }}
                  >
                    {token.text}
                  </button>
                ))}
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
};

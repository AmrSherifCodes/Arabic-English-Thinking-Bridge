import { useState, useEffect } from 'react';
import { fireSafeConfetti as confetti } from '../utils/devicePerf';
import { Volume2, Flame, Award } from 'lucide-react';
import { soundFX } from '../utils/soundFX';
import { speakWithRate } from '../utils/audio';
import type { FlashcardItemData } from './uiConstants';
import { fisherYatesShuffle } from '../utils/shuffle';

interface BubbleArcadeGameProps {
  cards: FlashcardItemData[];
  onFinish: () => void;
  onGradeCard: (grade: 0 | 1 | 2 | 3) => void;
  preferredVoice?: string;
  isArabic?: boolean;
}

export function BubbleArcadeGame({
  cards,
  onFinish,
  onGradeCard,
  preferredVoice,
  isArabic = true,
}: BubbleArcadeGameProps) {
  const [index, setIndex] = useState(0);
  const [streak, setStreak] = useState(1);
  const [score, setScore] = useState(0);
  const [bubbles, setBubbles] = useState<string[]>([]);
  const [poppedIndex, setPoppedIndex] = useState<number | null>(null);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);

  const current = cards[index];

  useEffect(() => {
    if (!current) return;
    setPoppedIndex(null);
    setWrongIndex(null);

    const otherCards = cards.filter((_, i) => i !== index);
    const shuffledOthers = fisherYatesShuffle(otherCards);
    const distractors = shuffledOthers.slice(0, 2).map((c) => c.en);

    while (distractors.length < 2) {
      distractors.push(distractors.length === 0 ? 'Good morning' : 'Thank you');
    }

    const options = fisherYatesShuffle([current.en, ...distractors]);
    setBubbles(options);
  }, [index, current, cards, preferredVoice]);

  if (!current) {
    return (
      <div
        className="p-8 text-center space-y-4 rounded-3xl border-2"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--ink)' }}
      >
        <div className="text-5xl">🏆</div>
        <h3 className="text-2xl font-black" style={{ color: 'var(--fever)' }}>
          {isArabic ? 'بطل خارق! فجّرت كل الفقاعات!' : 'Awesome! All Bubbles Popped!'}
        </h3>
        <p className="text-sm font-bold" style={{ color: 'var(--ink-muted)' }}>
          {isArabic ? `المجموع: +${score} XP · سلسلة الانتصارات 🔥 ${streak}` : `Score: +${score} XP`}
        </p>
        <button
          type="button"
          onClick={onFinish}
          className="min-h-[52px] py-3 px-8 rounded-2xl font-black text-base cursor-pointer border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform"
          style={{
            backgroundColor: 'var(--accent)',
            borderBottomColor: 'var(--accent-lip)',
            color: 'var(--accent-ink)',
          }}
        >
          {isArabic ? 'العودة للمسار' : 'Back to Road'}
        </button>
      </div>
    );
  }

  const handleBubbleClick = (option: string, bubbleIdx: number) => {
    if (option === current.en) {
      setPoppedIndex(bubbleIdx);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 20 * Math.min(nextStreak, 5));

      soundFX.playComboChord(nextStreak);
      if (nextStreak % 5 === 0) {
        soundFX.playFanfare();
      }

      void confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });

      onGradeCard(3);

      setTimeout(() => {
        if (index + 1 < cards.length) {
          setIndex((i) => i + 1);
        } else {
          onFinish();
        }
      }, 550);
    } else {
      setWrongIndex(bubbleIdx);
      soundFX.playError();
      setTimeout(() => setWrongIndex(null), 600);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 text-center select-none" dir={isArabic ? 'rtl' : 'ltr'}>
      {/* Top HUD: Streak & Score */}
      <div
        className="flex items-center justify-between p-3.5 rounded-2xl border"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-1.5 font-black text-sm" style={{ color: 'var(--gold)' }}>
          <Flame className="h-5 w-5" />
          <span>{isArabic ? `سلسلة: ${streak}x` : `Streak: ${streak}x`}</span>
        </div>
        <div className="text-xs font-bold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
          {isArabic ? `بطاقة ${index + 1} من ${cards.length}` : `Card ${index + 1} of ${cards.length}`}
        </div>
        <div className="flex items-center gap-1 font-black text-sm tabular-nums" style={{ color: 'var(--fever)' }}>
          <Award className="h-4 w-4" />
          <span>+{score} XP</span>
        </div>
      </div>

      {/* Target Word Card */}
      <div
        className="relative overflow-hidden rounded-3xl border-2 p-6 sm:p-8 shadow-sm"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--accent)',
          color: 'var(--ink)',
        }}
      >
        <span className="text-5xl sm:text-6xl my-2 block" aria-hidden="true">
          🎯
        </span>
        <h2 className="text-2xl sm:text-3xl font-black mb-2" style={{ color: 'var(--ink)' }}>
          {current.ar}
        </h2>

        <button
          type="button"
          onClick={() => speakWithRate(current.en, 1.0, preferredVoice)}
          className="inline-flex items-center gap-2 mt-2 min-h-[48px] px-5 py-2 rounded-full border font-black text-xs cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--fever-soft)',
            borderColor: 'var(--fever)',
            color: 'var(--fever)',
          }}
        >
          <Volume2 size={16} />
          <span>{isArabic ? 'اسمع النطق تاني' : 'Hear again'}</span>
        </button>
      </div>

      {/* 3 Bubbles */}
      <div className="space-y-3 pt-1">
        <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
          {isArabic ? 'فرقع الفقاعة اللي فيها الكلمة الصح! 🫧' : 'Pop the right bubble! 🫧'}
        </p>

        <div className="grid grid-cols-1 gap-3">
          {bubbles.map((opt, bIdx) => {
            const isPopped = poppedIndex === bIdx;
            const isWrong = wrongIndex === bIdx;

            return (
              <button
                key={bIdx}
                type="button"
                onClick={() => handleBubbleClick(opt, bIdx)}
                className={`w-full min-h-[56px] py-3.5 px-6 rounded-2xl border-2 font-black text-lg sm:text-xl transition-all duration-200 cursor-pointer active:scale-95 flex items-center justify-center gap-3 ${
                  isWrong ? 'animate-shake' : ''
                }`}
                style={
                  isPopped
                    ? { backgroundColor: 'var(--fever)', borderColor: 'var(--fever-lip)', color: 'var(--accent-ink)' }
                    : isWrong
                      ? { backgroundColor: 'var(--danger)', borderColor: 'var(--danger)', color: '#FFFFFF' }
                      : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }
                }
              >
                <span aria-hidden="true">🫧</span>
                <span dir="ltr">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

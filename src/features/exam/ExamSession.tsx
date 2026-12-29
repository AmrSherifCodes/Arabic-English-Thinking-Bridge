/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 */

import React, { useState } from 'react';
import { TargetLang } from './types';
import { useExamSession } from './hooks/useExamSession';
import { MetroProgress } from './components/MetroProgress';
import { TeaCups } from './components/TeaCups';
import { QuestionCard } from './components/QuestionCard';
import { Confetti } from './components/Confetti';
import { ExamResultScreen } from './ExamResultScreen';

interface ExamSessionProps {
  targetLang: TargetLang;
  isPlacementMode: boolean;
  supporterMode: boolean;
  onExit: () => void;
}

export const ExamSession: React.FC<ExamSessionProps> = ({
  targetLang,
  isPlacementMode,
  supporterMode,
  onExit,
}) => {
  const {
    state,
    currentQuestion,
    answerQuestion,
    skipQuestion,
    restartSession,
    result,
  } = useExamSession(targetLang, isPlacementMode, supporterMode);

  const [triggerConfetti, setTriggerConfetti] = useState(false);
  const [showLevelUpToast, setShowLevelUpToast] = useState(false);

  const handleAnswer = (selectedOptionIndex: number) => {
    if (!currentQuestion) return;

    const isCorrect = selectedOptionIndex === currentQuestion.correctIndex;
    if (isCorrect && supporterMode) {
      setTriggerConfetti(true);
    }

    // Check if level increases on this answer
    if (isCorrect && state.consecutiveCorrect >= 1) {
      setShowLevelUpToast(true);
      setTimeout(() => setShowLevelUpToast(false), 2500);
    }

    answerQuestion(selectedOptionIndex);
  };

  if (state.isFinished && result) {
    return (
      <ExamResultScreen
        result={result}
        supporterMode={supporterMode}
        onRetry={restartSession}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-4 p-4 font-arabic" style={{ color: 'var(--ink)' }}>
      {/* Confetti Animation */}
      <Confetti
        trigger={triggerConfetti}
        onComplete={() => setTriggerConfetti(false)}
      />

      {/* Top Header Bar (Exit, Streak, Tea Cups) */}
      <div className="w-full flex items-center justify-between text-xs font-bold px-1">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[48px] px-4 py-2 rounded-full border font-bold cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          ✕ إنهاء
        </button>

        <div className="flex items-center gap-2.5">
          <span
            className="flex items-center gap-1 px-3 py-1.5 rounded-full border font-black"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            سلسلة: {state.currentStreak} 🔥
          </span>
          <TeaCups teaCups={state.teaCups} supporterMode={supporterMode} />
        </div>
      </div>

      {/* Metro Line Progress */}
      <MetroProgress
        answeredCount={state.answered.length}
        supporterMode={supporterMode}
      />

      {/* Level Up Toast Notification */}
      {showLevelUpToast && (
        <div
          className="relative overflow-hidden font-bold px-6 py-3 rounded-2xl shadow-lg animate-bounce flex items-center gap-2"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <span className="text-xl">📈</span>
          <span>طلعت مستوى! كمل</span>
        </div>
      )}

      {/* Question Card */}
      {currentQuestion ? (
        <QuestionCard
          question={currentQuestion}
          onAnswer={handleAnswer}
          onSkip={skipQuestion}
          supporterMode={supporterMode}
        />
      ) : (
        <div className="p-8 text-center font-arabic" style={{ color: 'var(--ink-muted)' }}>
          جاري تجهيز الأسئلة...
        </div>
      )}
    </div>
  );
};

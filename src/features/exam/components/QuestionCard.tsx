/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Volume2, Forward } from 'lucide-react';
import { ExamQuestion } from '../types';
import { useSpeech } from '../hooks/useSpeech';
import { ExplanationPanel } from './ExplanationPanel';
import { fisherYatesShuffle } from '../../../utils/shuffle';

interface QuestionCardProps {
  question: ExamQuestion;
  onAnswer: (selectedOptionIndex: number) => void;
  onSkip: () => void;
  supporterMode?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  onAnswer,
  onSkip,
  supporterMode = false,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const { speak, isPlaying, isSupported } = useSpeech();

  const shuffledOptions = useMemo(
    () =>
      fisherYatesShuffle(
        question.options.map((text, originalIndex) => ({ text, originalIndex }))
      ),
    [question.id, question.options]
  );

  useEffect(() => {
    setSelectedIndex(null);
    setShowExplanation(false);
    setHasSubmitted(false);
  }, [question.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < shuffledOptions.length) {
          setSelectedIndex(idx);
        }
      } else if (e.key === 'Enter' && selectedIndex !== null && !hasSubmitted) {
        setHasSubmitted(true);
        onAnswer(shuffledOptions[selectedIndex].originalIndex);
      } else if (e.key === ' ' && question.audioText) {
        e.preventDefault();
        speak(question.audioText, question.lang);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [question, shuffledOptions, selectedIndex, hasSubmitted, onAnswer, speak]);

  const handleSelectOption = (index: number) => {
    if (hasSubmitted) return;
    setSelectedIndex(index);
  };

  const handleConfirm = () => {
    if (selectedIndex === null || hasSubmitted) return;
    setHasSubmitted(true);
    onAnswer(shuffledOptions[selectedIndex].originalIndex);
  };

  return (
    <div
      className="w-full max-w-xl border rounded-3xl p-5 sm:p-6 shadow-md font-arabic flex flex-col gap-5 text-right transition-all"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: supporterMode ? 'var(--gold)' : 'var(--border)',
        color: 'var(--ink)',
      }}
      data-supporter={supporterMode ? 'true' : undefined}
    >
      {/* Skill & CEFR Badge */}
      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
        <button
          type="button"
          onClick={onSkip}
          aria-label="عدّي · Skip Question"
          className="min-h-[48px] flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-full border transition-colors cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          <Forward className="w-4 h-4" />
          <span>عدّي · Skip</span>
        </button>

        <div className="flex items-center gap-2">
          <span
            className="text-xs px-3 py-1 rounded-full font-mono font-black border"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            {question.cefr}
          </span>
          <span
            className="text-xs px-3 py-1 rounded-full font-black border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            {question.skill === 'grammar' && 'قواعد · Grammar'}
            {question.skill === 'vocabulary' && 'مفردات · Vocab'}
            {question.skill === 'reading' && 'قراءة · Reading'}
            {question.skill === 'listening' && 'استماع · Listening'}
          </span>
        </div>
      </div>

      {/* Egyptian Prompt */}
      <h3 className="text-lg font-black leading-snug" style={{ color: 'var(--ink)' }}>
        {question.promptArz}
      </h3>

      {/* Listening Audio Button */}
      {question.skill === 'listening' && question.audioText && (
        <div
          className="my-1 flex flex-col items-center gap-2 p-4 rounded-2xl border"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            onClick={() => speak(question.audioText!, question.lang)}
            aria-label="شغّل الصوت · Play Audio"
            className={`min-h-[50px] flex items-center gap-2 px-6 py-3 rounded-full font-black text-base transition-all shadow-sm cursor-pointer tb-pressable ${
              isPlaying ? 'animate-pulse' : ''
            }`}
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            <Volume2 className="w-5 h-5" />
            <span>{isPlaying ? 'جاري التشغيل... · Playing' : 'شغّل الصوت 🔊 · Play Audio'}</span>
          </button>
          {!isSupported && (
            <span className="text-xs font-arabic" style={{ color: 'var(--ink-muted)' }}>
              الصوت مش متاح على الجهاز — بس السؤال شغال
            </span>
          )}
        </div>
      )}

      {/* Stem / Sentence */}
      <div
        className="p-5 rounded-2xl border text-left font-sans dir-ltr text-xl font-bold leading-relaxed tracking-wide"
        style={{
          backgroundColor: 'var(--surface-2)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
        }}
        dir="ltr"
      >
        {question.stem}
      </div>

      {/* Options List (Enlarged Touch Targets: Min 56px Height) */}
      <div className="flex flex-col gap-3 my-1">
        {shuffledOptions.map(({ text: option, originalIndex }, index) => {
          const isSelected = selectedIndex === index;
          const isCorrect = question.correctIndex === originalIndex;

          let optionStyle: React.CSSProperties = {
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          };

          if (hasSubmitted) {
            if (isCorrect) {
              optionStyle = {
                backgroundColor: 'rgba(16, 185, 129, 0.16)',
                borderColor: '#10B981',
                color: 'var(--ink)',
              };
            } else if (isSelected) {
              optionStyle = {
                backgroundColor: 'rgba(239, 68, 68, 0.14)',
                borderColor: '#EF4444',
                color: 'var(--ink)',
              };
            } else {
              optionStyle = {
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border)',
                color: 'var(--ink-muted)',
                opacity: 0.55,
              };
            }
          } else if (isSelected) {
            optionStyle = {
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              color: 'var(--ink)',
            };
          }

          return (
            <button
              key={index}
              type="button"
              onClick={() => handleSelectOption(index)}
              disabled={hasSubmitted}
              aria-label={`Option ${index + 1}: ${option}`}
              className="w-full min-h-[56px] p-4 rounded-2xl border-2 text-left font-sans text-lg transition-all flex items-center justify-between dir-ltr cursor-pointer"
              style={optionStyle}
              dir="ltr"
            >
              <span className="flex items-center gap-3.5">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-mono font-black border shrink-0"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--accent)',
                  }}
                >
                  {index + 1}
                </span>
                <span className="font-semibold">{option}</span>
              </span>
              {hasSubmitted && isCorrect && <span className="text-emerald-600 text-xl font-bold">✓</span>}
              {hasSubmitted && isSelected && !isCorrect && (
                <span className="text-rose-600 text-xl font-bold">✗</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Confirm Action Button */}
      {!hasSubmitted ? (
        <button
          type="button"
          onClick={handleConfirm}
          disabled={selectedIndex === null}
          aria-label="أكّد الإجابة · Confirm Answer"
          className={`w-full min-h-[60px] py-4 rounded-2xl font-black text-lg transition-all shadow-sm flex items-center justify-center gap-2 ${
            selectedIndex !== null ? 'cursor-pointer tb-pressable' : 'cursor-not-allowed opacity-60'
          }`}
          style={
            selectedIndex !== null
              ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
              : { backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)', border: '1px solid var(--border)' }
          }
        >
          <span>أكّد الإجابة</span>
          <span className="text-xs font-sans opacity-85 font-bold">· Confirm</span>
        </button>
      ) : (
        <ExplanationPanel
          explanationArz={question.explanationArz}
          tags={question.tags}
          isOpen={showExplanation}
          onToggle={() => setShowExplanation((prev) => !prev)}
        />
      )}
    </div>
  );
};

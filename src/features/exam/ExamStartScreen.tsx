/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 */

import React, { useState, useEffect } from 'react';
import { TargetLang, STORAGE_KEYS } from './types';
import { englishQuestions } from './data/englishQuestions';
import { germanQuestions } from './data/germanQuestions';
import { hebrewQuestions } from './data/hebrewQuestions';
import { pickDailyQuestion } from './engine/gamification';
import { Sparkles, Calendar, Heart, ArrowLeft } from 'lucide-react';
import { ParentGateLink } from '../../components/ParentGateLink';

interface ExamStartScreenProps {
  onStartSession: (lang: TargetLang, isPlacement: boolean) => void;
  supporterMode: boolean;
  onToggleSupporterMode: (val: boolean) => void;
  onBack?: () => void;
}

export const ExamStartScreen: React.FC<ExamStartScreenProps> = ({
  onStartSession,
  supporterMode,
  onToggleSupporterMode,
  onBack,
}) => {
  const [selectedLang, setSelectedLang] = useState<TargetLang>('en');
  const [isPlacement, setIsPlacement] = useState<boolean>(true);
  const [hasCompletedDaily, setHasCompletedDaily] = useState<boolean>(false);

  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const doneDate = localStorage.getItem(STORAGE_KEYS.DAILY_DONE);
      if (doneDate === today) {
        setHasCompletedDaily(true);
      }
    } catch {
      setHasCompletedDaily(false);
    }
  }, []);

  const currentPool =
    selectedLang === 'de'
      ? germanQuestions
      : selectedLang === 'he'
      ? hebrewQuestions
      : englishQuestions;

  const dailyQuestion = pickDailyQuestion(currentPool, selectedLang);

  return (
    <div
      dir="rtl"
      className="w-full max-w-xl mx-auto flex flex-col items-center gap-5 p-4 font-arabic text-right"
      style={{ color: 'var(--ink)' }}
    >
      {/* Header Title & Subtitle */}
      <div className="w-full text-center flex flex-col items-center gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة للمسار · Back to path"
            className="self-start min-h-[48px] text-xs font-bold px-4 py-2 rounded-full border mb-1 flex items-center gap-2 cursor-pointer tb-pressable"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>العودة للمسار · Back to path</span>
          </button>
        )}
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-black"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>تحديد المستوى · CEFR Placement</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black" style={{ color: 'var(--ink)' }}>
          جاهز نعرف مستواك الحقيقي؟
        </h1>
        <p className="text-sm max-w-md leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          ٢٠ سؤال تكيّفي بدون إنترنت — نتيجة دقيقة لمستواك من A1 إلى C1.
        </p>
      </div>

      {/* Step 1: Language Selector */}
      <div
        className="w-full border rounded-3xl p-5 shadow-sm flex flex-col gap-3"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <label className="text-sm font-black flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
          <span>١. اختار اللغة</span>
          <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>· Choose Target Language</span>
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              { id: 'en' as const, code: 'EN', label: 'الإنجليزية', aria: 'English Language' },
              { id: 'de' as const, code: 'DE', label: 'الألمانية', aria: 'Deutsch Language' },
              { id: 'he' as const, code: 'HE', label: 'العبرية', aria: 'Hebrew Language' },
            ] as const
          ).map((item) => {
            const active = selectedLang === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedLang(item.id)}
                aria-label={item.aria}
                className="min-h-[60px] py-3 px-2 rounded-2xl border font-bold text-base transition-all flex flex-col items-center justify-center cursor-pointer tb-pressable"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }
                    : {
                        backgroundColor: 'var(--surface-2)',
                        borderColor: 'var(--border)',
                        color: 'var(--ink)',
                      }
                }
              >
                <span className="font-sans font-black">{item.code}</span>
                <span className="text-[11px] font-bold opacity-90">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Mode Selector */}
      <div
        className="w-full border rounded-3xl p-5 shadow-sm flex flex-col gap-3"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <label className="text-sm font-black flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
          <span>٢. اختار نوع الاختبار</span>
          <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>· Select Session Type</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setIsPlacement(true)}
            aria-label="اعرف مستواي · CEFR Placement Exam"
            className="min-h-[72px] p-4 rounded-2xl border text-right transition-all flex flex-col justify-center gap-1 cursor-pointer tb-pressable"
            style={
              isPlacement
                ? {
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--ink)',
                  }
                : {
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }
            }
          >
            <span className="text-sm font-black" style={{ color: isPlacement ? 'var(--accent)' : 'var(--ink)' }}>
              اعرف مستواي · CEFR Test
            </span>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              امتحان تكيّفي لتقدير المستوى
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsPlacement(false)}
            aria-label="أتمرن بس · Practice Mode"
            className="min-h-[72px] p-4 rounded-2xl border text-right transition-all flex flex-col justify-center gap-1 cursor-pointer tb-pressable"
            style={
              !isPlacement
                ? {
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--ink)',
                  }
                : {
                    backgroundColor: 'var(--surface-2)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }
            }
          >
            <span className="text-sm font-black" style={{ color: !isPlacement ? 'var(--accent)' : 'var(--ink)' }}>
              أتمرن بس · Practice
            </span>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              تمارين بدون تقييم مستوى
            </span>
          </button>
        </div>
      </div>

      {/* Daily Challenge Card (only if not completed today) */}
      {!hasCompletedDaily && dailyQuestion && (
        <div
          className="w-full border rounded-3xl p-4 shadow-sm flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex flex-col text-right min-w-0 flex-1">
            <span className="text-xs font-black flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              <Calendar className="w-3.5 h-3.5 shrink-0" /> سؤال اليوم (+15 XP)
            </span>
            <span className="text-xs font-medium mt-1 leading-snug" style={{ color: 'var(--ink)' }}>
              {dailyQuestion.promptArz}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onStartSession(selectedLang, false)}
            aria-label="حِل سؤال النهاردة · Solve Daily Question"
            className="min-h-[48px] py-2 px-4 rounded-2xl text-xs font-black transition-all cursor-pointer shrink-0 tb-pressable"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            حِل سؤال اليوم
          </button>
        </div>
      )}

      {/* Step 3: Main Start CTA Button */}
      <button
        type="button"
        onClick={() => onStartSession(selectedLang, isPlacement)}
        aria-label="ابدأ الاختبار · Start Assessment"
        className="w-full min-h-[60px] py-3.5 px-6 rounded-2xl font-black text-lg transition-all shadow-md active:scale-[0.99] flex flex-col items-center justify-center cursor-pointer tb-pressable"
        style={{
          backgroundColor: 'var(--accent)',
          color: 'var(--accent-ink)',
        }}
      >
        <span>ابدأ الاختبار</span>
        <span className="text-xs font-sans font-bold opacity-90">Start Assessment Now</span>
      </button>

      {/* Supporter Mode Toggle */}
      <div
        className="flex items-center justify-between w-full px-4 py-3 rounded-2xl border gap-3"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex flex-col text-right">
          <span className="text-xs font-black flex items-center gap-1" style={{ color: 'var(--ink)' }}>
            <Heart className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Supporter Mode — شكل مذهّب للنتيجة
          </span>
          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            (مجاني بالكامل — لو بتحب القناة فعّله من هنا)
          </span>
        </div>
        <input
          type="checkbox"
          aria-label="Supporter Mode Toggle"
          checked={supporterMode}
          onChange={(e) => onToggleSupporterMode(e.target.checked)}
          className="w-6 h-6 cursor-pointer rounded shrink-0"
          style={{ accentColor: 'var(--accent)' }}
        />
      </div>

      {/* Attribution & Open Source Footer */}
      <div
        className="text-center text-xs mt-1 border-t pt-4 w-full flex flex-col items-center gap-1"
        style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
      >
        <p>بدون حساب، بدون تتبع — بياناتك على جهازك فقط.</p>
        <ParentGateLink
          href="https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge"
          isArabic={true}
          className="hover:underline font-bold"
          style={{ color: 'var(--accent)' }}
        >
          الكود مفتوح المصدر · Open Source Repository ↗
        </ParentGateLink>
        <p className="mt-1 font-sans text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria.
        </p>
      </div>
    </div>
  );
};

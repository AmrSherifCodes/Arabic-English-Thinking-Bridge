/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 */

import React from 'react';
import { ExamSessionResult } from './types';
import { CAN_DO } from './data/cefrCanDo';
import { BADGES } from './data/badges';
import { ShareCard } from './components/ShareCard';
import { RotateCcw, AlertCircle, Award } from 'lucide-react';
import { ParentGateLink } from '../../components/ParentGateLink';

interface ExamResultScreenProps {
  result: ExamSessionResult;
  supporterMode?: boolean;
  onRetry: () => void;
  onExit: () => void;
}

export const ExamResultScreen: React.FC<ExamResultScreenProps> = ({
  result,
  supporterMode = false,
  onRetry,
  onExit,
}) => {
  const canDoText = CAN_DO[result.estimatedCefr] || '';
  const unlockedBadgesList = BADGES.filter((b) =>
    result.unlockedBadges.includes(b.id)
  );

  const issueTitle = encodeURIComponent(`Exam correction: ${result.lang}`);
  const issueBody = encodeURIComponent(
    `Language: ${result.lang}\nEstimated CEFR: ${result.estimatedCefr}\nDate: ${result.date}\n\nWhat's wrong:`
  );
  const githubIssueUrl = `https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge/issues/new?title=${issueTitle}&body=${issueBody}`;

  return (
    <div
      dir="rtl"
      className="w-full max-w-xl mx-auto flex flex-col items-center gap-6 p-4 font-arabic text-right"
      style={{ color: 'var(--ink)' }}
      data-supporter={supporterMode ? 'true' : undefined}
    >
      {/* Header Result Card */}
      <div
        className="w-full border rounded-3xl p-6 text-center shadow-md flex flex-col items-center gap-3"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: supporterMode ? 'var(--gold)' : 'var(--border)',
        }}
      >
        <span
          className="text-xs px-3 py-1 rounded-full font-black border"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          نتيجة الاختبار التكيّفي · CEFR Result
        </span>

        <h2 className="text-lg font-bold" style={{ color: 'var(--ink-muted)' }}>
          مستواك التقريبي · Estimated Level:
        </h2>
        <div className="text-6xl font-black font-mono tracking-wider my-1" style={{ color: 'var(--accent)' }}>
          {result.estimatedCefr}
        </div>

        {/* Can-Do Description */}
        <p
          className="text-sm p-4 rounded-2xl border max-w-md leading-relaxed"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          {canDoText}
        </p>

        {/* Session Stats */}
        <div className="grid grid-cols-3 gap-2 w-full mt-2 pt-3 border-t text-xs" style={{ borderColor: 'var(--border)' }}>
          <div className="flex flex-col items-center">
            <span style={{ color: 'var(--ink-muted)' }}>الدقة · Accuracy</span>
            <span className="font-black font-mono text-base" style={{ color: 'var(--accent)' }}>
              {result.scorePercentage}%
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span style={{ color: 'var(--ink-muted)' }}>السلسلة · Streak</span>
            <span className="font-black font-mono text-base" style={{ color: 'var(--accent)' }}>
              {result.bestStreak} 🔥
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span style={{ color: 'var(--ink-muted)' }}>النقاط · XP</span>
            <span className="font-black font-mono text-base" style={{ color: 'var(--accent)' }}>
              +{result.xpEarned} XP
            </span>
          </div>
        </div>
      </div>

      {/* Unlocked Badges */}
      {unlockedBadgesList.length > 0 && (
        <div
          className="w-full border rounded-3xl p-5 shadow-sm"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <h3 className="text-sm font-black mb-3 flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
            <Award className="w-4 h-4" style={{ color: 'var(--accent)' }} /> الأوسمة المفتوحة · Unlocked Badges ({unlockedBadgesList.length})
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {unlockedBadgesList.map((badge) => (
              <div
                key={badge.id}
                className="p-3 rounded-2xl border flex items-center gap-3"
                style={{
                  backgroundColor: supporterMode ? 'var(--gold-soft)' : 'var(--surface-2)',
                  borderColor: supporterMode ? 'var(--gold)' : 'var(--border)',
                  color: 'var(--ink)',
                }}
                data-supporter={supporterMode ? 'true' : undefined}
              >
                <span className="text-2xl">{badge.emoji}</span>
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold">{badge.nameAr}</span>
                  <span className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>{badge.descAr}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share Card Generator */}
      <ShareCard result={result} supporterMode={supporterMode} />

      {/* Supporter Mode Footer Note */}
      <div className="text-center text-xs" style={{ color: 'var(--ink-muted)' }}>
        {supporterMode ? (
          <p className="font-bold" style={{ color: 'var(--accent)' }}>
            شكرًا لدعمك 💚 — الكارت مذهّب بدون أي بيانات شخصية
          </p>
        ) : (
          <p>عايز الكارت ده يبقى مذهّب؟ فعّل Supporter Mode من شاشة البداية 💚</p>
        )}
      </div>

      {/* Action Buttons (Retry / Exit) */}
      <div className="flex gap-3 w-full">
        <button
          type="button"
          onClick={onRetry}
          aria-label="جرّب تاني · Try Again"
          className="flex-1 min-h-[56px] py-3.5 px-4 rounded-2xl font-black text-base transition-all flex items-center justify-center gap-2 cursor-pointer tb-pressable shadow-sm"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <RotateCcw className="w-5 h-5" />
          <span>جرّب تاني · Try Again</span>
        </button>

        <button
          type="button"
          onClick={onExit}
          aria-label="العودة للمسار · Back to Path"
          className="flex-1 min-h-[56px] py-3.5 px-4 rounded-2xl border font-bold text-base transition-all cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          <span>العودة للمسار · Back</span>
        </button>
      </div>

      {/* GitHub Issue Correction Link */}
      <ParentGateLink
        href={githubIssueUrl}
        isArabic={true}
        className="text-xs flex items-center gap-1.5 underline mt-1"
        style={{ color: 'var(--ink-muted)' }}
      >
        <AlertCircle className="w-3.5 h-3.5" />
        <span>لقيت غلطة في سؤال؟ قول لنا هنا · Report Question Issue</span>
      </ParentGateLink>

      {/* Attribution */}
      <div className="text-center text-xs mt-1 font-sans" style={{ color: 'var(--ink-muted)' }}>
        Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria.
      </div>
    </div>
  );
};

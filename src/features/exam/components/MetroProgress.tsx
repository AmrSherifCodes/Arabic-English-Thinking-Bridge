/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 */

import React from 'react';

export const STATIONS = [
  { nameAr: 'الرمل', questions: 4 },
  { nameAr: 'سيدي جابر', questions: 4 },
  { nameAr: 'العطارين', questions: 4 },
  { nameAr: 'محطة مصر', questions: 4 },
  { nameAr: 'المنصورة', questions: 4 },
] as const;

interface MetroProgressProps {
  answeredCount: number; // 0 to 20
  supporterMode?: boolean;
}

export const MetroProgress: React.FC<MetroProgressProps> = ({
  answeredCount,
  supporterMode = false,
}) => {
  const totalQuestions = 20;
  const currentStationIndex = Math.min(
    Math.floor(answeredCount / 4),
    STATIONS.length - 1
  );
  const isFinished = answeredCount >= totalQuestions;

  return (
    <div
      className="w-full rounded-2xl p-3 border shadow-sm font-arabic"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      {/* Metro Line Header */}
      <div className="flex items-center justify-between text-xs mb-2 px-1">
        <span className="font-black" style={{ color: 'var(--accent)' }}>خط مترو الإسكندرية 🚉</span>
        <span className="font-mono font-bold" style={{ color: 'var(--ink-muted)' }}>
          {answeredCount} / {totalQuestions}
        </span>
      </div>

      {/* Metro Station Nodes Bar */}
      <div className="relative flex items-center justify-between px-2 my-2">
        {/* Track Line */}
        <div
          className="absolute top-1/2 left-4 right-4 h-1.5 -translate-y-1/2 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--surface-2)' }}
        >
          <div
            className="h-full transition-all duration-500 rounded-full"
            style={{
              width: `${Math.min((answeredCount / totalQuestions) * 100, 100)}%`,
              backgroundColor: supporterMode ? 'var(--gold)' : 'var(--accent)',
            }}
            data-supporter={supporterMode ? 'true' : undefined}
          />
        </div>

        {/* 5 Alexandrian Stations */}
        {STATIONS.map((station, idx) => {
          const stationTarget = (idx + 1) * 4;
          const isPassed = answeredCount >= stationTarget;
          const isCurrent = currentStationIndex === idx && !isFinished;

          return (
            <div
              key={station.nameAr}
              className="relative z-10 flex flex-col items-center group cursor-default"
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300 font-bold text-[10px] border ${
                  isCurrent ? 'animate-pulse' : ''
                }`}
                style={
                  isPassed
                    ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : isCurrent
                    ? { backgroundColor: 'var(--gold)', borderColor: 'var(--gold)', color: 'var(--gold-ink)' }
                    : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                }
              >
                {isPassed ? '✓' : idx + 1}
              </div>
              <span
                className="text-[10px] mt-1 font-arabic font-bold transition-colors"
                style={{ color: isCurrent || isPassed ? 'var(--accent)' : 'var(--ink-muted)' }}
              >
                {station.nameAr}
              </span>
            </div>
          );
        })}

        {/* Destination Node: القاهرة (Cairo Arrival) */}
        <div className="relative z-10 flex flex-col items-center">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-500 border font-bold text-xs ${
              isFinished ? 'animate-bounce' : ''
            }`}
            style={
              isFinished
                ? { backgroundColor: 'var(--gold)', borderColor: 'var(--gold)', color: 'var(--gold-ink)' }
                : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
            }
          >
            {isFinished ? '🏆' : '📍'}
          </div>
          <span
            className="text-xs mt-1 font-arabic font-bold transition-colors"
            style={{ color: isFinished ? 'var(--accent)' : 'var(--ink-muted)' }}
          >
            {isFinished ? 'وصلت القاهرة 🚉' : 'القاهرة'}
          </span>
        </div>
      </div>
    </div>
  );
};

// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Bug, Crown, Medal, Sparkles } from 'lucide-react';

export interface HonoraryDebuggerEntry {
  rank: number;
  nameAr: string;
  nameEn: string;
  badgeAr: string;
  badgeEn: string;
  contributionAr: string;
  contributionEn: string;
  medalEmoji: string;
}

/**
 * Community Bug Hunters Hall of Fame — honoring every learner who catches
 * real bugs and helps make Thinking Bridge better for everyone.
 */
export const HONORARY_DEBUGGERS: readonly HonoraryDebuggerEntry[] = [
  {
    rank: 1,
    nameAr: 'مصطفى محمد',
    nameEn: 'Mostafa Mohamed',
    badgeAr: 'المركز الأول · بطل التجربة',
    badgeEn: '1st Place · Pioneer Debugger',
    contributionAr: 'ملاحظات واكتشافات مبكرة ساهمت في تحسين استقرار وتجربة التطبيق للجميع.',
    contributionEn: 'Early testing and high-signal bug reports that elevated app quality for everyone.',
    medalEmoji: '🥇',
  },
  {
    rank: 2,
    nameAr: 'يوسف أشرف',
    nameEn: 'Yusuf Ashraf',
    badgeAr: 'المركز الثاني · صائد بوابة الزعيم',
    badgeEn: '2nd Place · Boss Gate Hunter',
    contributionAr: 'اكتشف تكرار تمارين وجمل «بوابة الزعيم» بين مراحل A1.1 وA1.2 وA1.3 — وتم إصلاحها بالكامل!',
    contributionEn: 'Caught duplicate Boss Gate sentences across A1.1, A1.2, and A1.3 — now 100% unique per phase!',
    medalEmoji: '🥈',
  },
] as const;

export interface HonoraryDebuggersBoardProps {
  isArabic?: boolean;
  compact?: boolean;
}

export const HonoraryDebuggersBoard: React.FC<HonoraryDebuggersBoardProps> = ({
  isArabic = true,
  compact = false,
}) => {
  return (
    <section
      data-testid="honorary-debuggers-board"
      dir={isArabic ? 'rtl' : 'ltr'}
      aria-label={isArabic ? 'لوحة شرف مكتشفي الأخطاء' : 'Honorary Debuggers Scoreboard'}
      className={`${
        compact ? 'p-3.5 rounded-2xl' : 'p-4 sm:p-5 rounded-3xl'
      } border border-amber-400/35 bg-gradient-to-br from-[#131C31] via-[#111B2E] to-[#0D1628] shadow-xl space-y-3 text-start`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
            <Bug size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-black text-[#FEF3C7] flex items-center gap-1.5">
              <span>{isArabic ? 'لوحة شرف مكتشفي الأخطاء' : 'Honorary Debuggers Board'}</span>
              <Sparkles size={14} className="text-amber-300 shrink-0" />
            </h3>
            <p className="text-[11px] font-semibold text-slate-300/85 leading-snug">
              {isArabic
                ? 'شكر وتقدير لأبطال المجتمع اللي ساعدونا نطوّر التطبيق'
                : 'Honoring community heroes who caught bugs & improved the app'}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/20 border border-amber-400/40 text-amber-200 shrink-0">
          {isArabic ? 'قاعة الشرف' : 'Hall of Fame'}
        </span>
      </div>

      {/* Ranked Entries */}
      <div className="space-y-2.5">
        {HONORARY_DEBUGGERS.map((entry) => {
          const isFirst = entry.rank === 1;
          return (
            <div
              key={entry.rank}
              data-testid={`honorary-debugger-rank-${entry.rank}`}
              className={`p-3 rounded-2xl border flex items-start gap-3 transition ${
                isFirst
                  ? 'bg-amber-500/10 border-amber-400/45 shadow-md shadow-amber-500/10'
                  : 'bg-slate-800/45 border-slate-400/25'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center shrink-0 font-black border ${
                  isFirst
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                    : 'bg-slate-700/60 border-slate-400/35 text-slate-100'
                }`}
              >
                <span aria-hidden="true" className="text-lg leading-none">
                  {entry.medalEmoji}
                </span>
                <span className="text-[10px] leading-none mt-0.5 tabular-nums">#{entry.rank}</span>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="text-sm sm:text-base font-black text-[#F8FAFC] flex items-center gap-1">
                    {isFirst ? (
                      <Crown size={14} className="text-amber-300 shrink-0" />
                    ) : (
                      <Medal size={14} className="text-slate-300 shrink-0" />
                    )}
                    <span>{isArabic ? entry.nameAr : entry.nameEn}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                      isFirst
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                        : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                    }`}
                  >
                    {isArabic ? entry.badgeAr : entry.badgeEn}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-300 leading-relaxed">
                  {isArabic ? entry.contributionAr : entry.contributionEn}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

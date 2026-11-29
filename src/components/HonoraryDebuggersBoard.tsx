// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useMemo, useState } from 'react';
import { Bug, Crown, Medal, Sparkles, Trophy } from 'lucide-react';
import {
  BUG_HUNTERS_UPDATED_EVENT,
  loadLocalBugHunters,
  type LocalBugHunterEntry,
} from '../utils/autoBugDetector';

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

function mergeBugHunters(
  remote: LocalBugHunterEntry[],
  local: LocalBugHunterEntry[]
): LocalBugHunterEntry[] {
  const byName = new Map<string, LocalBugHunterEntry>();
  for (const item of [...remote, ...local]) {
    if (!item?.name) continue;
    const key = item.name.trim().toLowerCase();
    const prev = byName.get(key);
    if (!prev || item.reportsCount > prev.reportsCount) {
      byName.set(key, item);
    }
  }
  return Array.from(byName.values())
    .sort((a, b) => {
      if (b.reportsCount !== a.reportsCount) return b.reportsCount - a.reportsCount;
      return (b.lastReportedAt || '').localeCompare(a.lastReportedAt || '');
    })
    .slice(0, 20);
}

export const HonoraryDebuggersBoard: React.FC<HonoraryDebuggersBoardProps> = ({
  isArabic = true,
  compact = false,
}) => {
  const [localHunters, setLocalHunters] = useState<LocalBugHunterEntry[]>(() =>
    loadLocalBugHunters()
  );
  const [remoteHunters, setRemoteHunters] = useState<LocalBugHunterEntry[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleLocalUpdate = () => setLocalHunters(loadLocalBugHunters());
    window.addEventListener(BUG_HUNTERS_UPDATED_EVENT, handleLocalUpdate);

    let cancelled = false;
    if (typeof fetch === 'function') {
      fetch('/api/bug-hunters')
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { ok?: boolean; hunters?: LocalBugHunterEntry[] } | null) => {
          if (!cancelled && data?.ok && Array.isArray(data.hunters)) {
            setRemoteHunters(data.hunters);
          }
        })
        .catch(() => {
          // Offline-first: silently rely on local hunters cache
        });
    }

    return () => {
      cancelled = true;
      window.removeEventListener(BUG_HUNTERS_UPDATED_EVENT, handleLocalUpdate);
    };
  }, []);

  const communityHunters = useMemo(
    () => mergeBugHunters(remoteHunters, localHunters),
    [remoteHunters, localHunters]
  );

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

      {/* Founding Ranked Entries (#1 & #2) */}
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

      {/* Live Community Bug Hunters */}
      <div className="pt-2 border-t border-slate-400/15 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
            <Trophy size={13} className="shrink-0" />
            <span>
              {isArabic ? 'صائدو الأخطاء من المجتمع' : 'Community Bug Hunters'}
            </span>
          </span>
          <span className="text-[10px] font-bold text-slate-400">
            {isArabic ? 'يُضاف اسمك اختيارياً عند إرسال تقرير عطل' : 'Opt in when sending an auto-detected report'}
          </span>
        </div>

        {communityHunters.length === 0 ? (
          <p className="text-[11px] font-medium text-slate-400 bg-[#0B1120]/60 border border-slate-500/20 rounded-xl px-3 py-2">
            {isArabic
              ? 'إذا رصد النظام أي عطل تلقائياً وأرسلت التقرير، يمكنك اختيار وضع اسمك هنا مع +50 🪙.'
              : 'If the auto-detector catches a glitch and you send the report, you can optionally add your name here (+50 🪙).'}
          </p>
        ) : (
          <div className="space-y-1.5" data-testid="community-bug-hunters-list">
            {communityHunters.map((hunter, idx) => (
              <div
                key={hunter.name}
                className="px-3 py-2 rounded-xl bg-[#0B1120]/75 border border-cyan-400/25 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-black text-cyan-300 tabular-nums shrink-0">
                    #{HONORARY_DEBUGGERS.length + idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-[#F8FAFC] truncate">
                      {hunter.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {hunter.lastBugSummary}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-black shrink-0 tabular-nums">
                  🐞 {hunter.reportsCount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

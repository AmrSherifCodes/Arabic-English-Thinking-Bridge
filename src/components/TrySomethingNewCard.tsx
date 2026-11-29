// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Sparkles, Shuffle, ArrowLeft, ArrowRight, X } from 'lucide-react';
import {
  DISCOVERY_FEATURES,
  loadUserPreferences,
  pickNextDiscoveryFeature,
  recordFeatureVisit,
  type DiscoveryFeature,
  type DiscoveryFeatureId,
} from '../utils/userPreferences';

export interface TrySomethingNewCardProps {
  isArabic?: boolean;
  onLaunchFeature: (featureId: DiscoveryFeatureId) => void;
  compact?: boolean;
}

/**
 * Sleek "جرّب حاجة جديدة ✨" smart-discovery card for the Launch Gate and "؟" Rescue sheet.
 * Prioritizes unvisited or least-recently-used features across the whole app.
 */
export const TrySomethingNewCard: React.FC<TrySomethingNewCardProps> = ({
  isArabic = true,
  onLaunchFeature,
  compact = false,
}) => {
  const [suggested, setSuggested] = useState<DiscoveryFeature | null>(null);
  const [seenInSession, setSeenInSession] = useState<DiscoveryFeatureId[]>([]);

  const handleDiscover = () => {
    const prefs = loadUserPreferences();
    const pick = pickNextDiscoveryFeature(prefs, { excludeIds: [] });
    setSuggested(pick);
    setSeenInSession([pick.id]);
  };

  const handleReroll = () => {
    const prefs = loadUserPreferences();
    const totalCount = DISCOVERY_FEATURES.length;
    const exclude = seenInSession.length >= totalCount ? (suggested ? [suggested.id] : []) : seenInSession;
    const nextPick = pickNextDiscoveryFeature(prefs, { excludeIds: exclude });
    setSuggested(nextPick);
    setSeenInSession((prev) =>
      prev.length >= totalCount ? [nextPick.id] : Array.from(new Set([...prev, nextPick.id]))
    );
  };

  const handleOpenSuggested = () => {
    if (!suggested) return;
    recordFeatureVisit(suggested.id);
    onLaunchFeature(suggested.id);
  };

  if (!suggested) {
    return (
      <button
        type="button"
        data-testid="try-something-new-btn"
        onClick={handleDiscover}
        className={`w-full ${compact ? 'min-h-[56px] px-4 py-3 rounded-2xl' : 'min-h-[56px] px-5 py-3.5 rounded-[22px]'
          } bg-gradient-to-l from-emerald-500/15 via-cyan-500/12 to-indigo-500/15 hover:from-emerald-500/22 hover:to-indigo-500/22 border border-emerald-400/35 text-[#F8FAFC] font-black text-sm sm:text-base flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 flex items-center justify-center shrink-0">
            <Sparkles size={18} />
          </span>
          <span className="truncate">
            {isArabic ? 'جرّب حاجة جديدة ✨' : 'Try Something New ✨'}
          </span>
        </span>
        <span className="text-xs font-bold text-emerald-300 shrink-0">
          {isArabic ? 'اقتراح ذكي' : 'Smart Pick'}
        </span>
      </button>
    );
  }

  return (
    <section
      data-testid="try-something-new-card"
      dir={isArabic ? 'rtl' : 'ltr'}
      className={`w-full ${compact ? 'p-3.5 rounded-2xl' : 'p-4 rounded-[24px]'
        } bg-[#131C31] border border-emerald-400/40 shadow-xl space-y-3 text-start`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
          <Sparkles size={13} />
          <span>{isArabic ? 'جرّب حاجة جديدة ✨' : 'Try Something New ✨'}</span>
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black border ${suggested.accentClass}`}
          >
            <span aria-hidden="true">{suggested.emoji}</span>
            <span>{isArabic ? suggested.titleAr : suggested.titleEn}</span>
          </span>
          <button
            type="button"
            onClick={() => setSuggested(null)}
            aria-label={isArabic ? 'إغلاق الاقتراح' : 'Close suggestion'}
            className="w-7 h-7 rounded-full bg-[#1B2742] hover:bg-[#233254] text-slate-300 flex items-center justify-center cursor-pointer active:scale-95 transition"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <p
        data-testid="try-something-new-teaser"
        className="text-sm sm:text-[15px] font-bold text-[#E2E8F0] leading-relaxed"
      >
        {isArabic ? suggested.teaserAr : suggested.teaserEn}
      </p>

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          data-testid="try-something-new-go-btn"
          onClick={handleOpenSuggested}
          className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition"
        >
          <span>{isArabic ? `افتح ${suggested.titleAr}` : `Open ${suggested.titleEn}`}</span>
          {isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
        </button>

        <button
          type="button"
          data-testid="try-something-new-reroll-btn"
          onClick={handleReroll}
          className="min-h-[46px] px-3.5 rounded-xl bg-[#1B2742] hover:bg-[#233254] border border-slate-500/35 text-[#CBD5E1] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition shrink-0"
        >
          <Shuffle size={15} />
          <span>{isArabic ? 'اختار حاجة تانية' : 'Pick Another'}</span>
        </button>
      </div>
    </section>
  );
};

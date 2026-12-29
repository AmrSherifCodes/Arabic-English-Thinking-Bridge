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
import { getModuleAccessState, isModuleHidden, type ModuleId } from '../app/modules';

export interface TrySomethingNewCardProps {
  isArabic?: boolean;
  onLaunchFeature: (featureId: DiscoveryFeatureId) => void;
  compact?: boolean;
}

const FEATURE_TO_MODULE: Partial<Record<DiscoveryFeatureId, ModuleId>> = {
  quran: 'quran',
  hadith: 'hadith',
  nahw: 'nahw',
  literacy: 'literacy',
};

function getBlockedDiscoveryIds(): DiscoveryFeatureId[] {
  const blocked: DiscoveryFeatureId[] = [];
  for (const feature of DISCOVERY_FEATURES) {
    const mod = FEATURE_TO_MODULE[feature.id];
    if (!mod) continue;
    if (isModuleHidden(mod) || !getModuleAccessState(mod).unlocked) {
      blocked.push(feature.id);
    }
  }
  return blocked;
}

/**
 * Sleek "جرّب حاجة جديدة ✨" smart-discovery card for the Launch Gate and "؟" Rescue sheet.
 * Prioritizes unvisited or least-recently-used features across unlocked tracks.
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
    const blocked = getBlockedDiscoveryIds();
    const pick = pickNextDiscoveryFeature(prefs, { excludeIds: blocked });
    setSuggested(pick);
    setSeenInSession([pick.id]);
  };

  const handleReroll = () => {
    const prefs = loadUserPreferences();
    const blocked = getBlockedDiscoveryIds();
    const availableCount = Math.max(1, DISCOVERY_FEATURES.length - blocked.length);
    const exclude =
      seenInSession.length >= availableCount
        ? [...blocked, ...(suggested ? [suggested.id] : [])]
        : [...blocked, ...seenInSession];
    const nextPick = pickNextDiscoveryFeature(prefs, { excludeIds: exclude });
    setSuggested(nextPick);
    setSeenInSession((prev) =>
      prev.length >= availableCount ? [nextPick.id] : Array.from(new Set([...prev, nextPick.id]))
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
        className={`w-full ${
          compact ? 'min-h-[56px] px-4 py-3 rounded-2xl' : 'min-h-[56px] px-5 py-3.5 rounded-[22px]'
        } bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--accent)] text-[var(--ink)] font-black text-sm sm:text-base flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/35 text-[var(--accent)] flex items-center justify-center shrink-0">
            <Sparkles size={18} />
          </span>
          <span className="truncate">
            {isArabic ? 'جرّب حاجة جديدة ✨' : 'Try Something New ✨'}
          </span>
        </span>
        <span className="text-xs font-bold text-[var(--accent)] shrink-0">
          {isArabic ? 'اقتراح ذكي' : 'Smart Pick'}
        </span>
      </button>
    );
  }

  return (
    <section
      data-testid="try-something-new-card"
      dir={isArabic ? 'rtl' : 'ltr'}
      className={`w-full ${
        compact ? 'p-3.5 rounded-2xl' : 'p-4 rounded-[24px]'
      } bg-[var(--surface)] border border-[var(--accent)] shadow-xl space-y-3 text-start`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30">
          <Sparkles size={13} />
          <span>{isArabic ? 'جرّب حاجة جديدة ✨' : 'Try Something New ✨'}</span>
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black border border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)]">
            <span aria-hidden="true">{suggested.emoji}</span>
            <span>{isArabic ? suggested.titleAr : suggested.titleEn}</span>
          </span>
          <button
            type="button"
            onClick={() => setSuggested(null)}
            aria-label={isArabic ? 'إغلاق الاقتراح' : 'Close suggestion'}
            className="min-h-[48px] min-w-[48px] rounded-full bg-[var(--surface-2)] hover:opacity-90 border border-[var(--border)] text-[var(--ink-muted)] flex items-center justify-center cursor-pointer active:scale-95 transition"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <p
        data-testid="try-something-new-teaser"
        className="text-sm sm:text-[15px] font-bold text-[var(--ink)] leading-relaxed"
      >
        {isArabic ? suggested.teaserAr : suggested.teaserEn}
      </p>

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          data-testid="try-something-new-go-btn"
          onClick={handleOpenSuggested}
          className="flex-1 min-h-[48px] px-4 rounded-xl bg-[var(--accent)] hover:opacity-95 text-[var(--accent-ink)] font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition"
        >
          <span>{isArabic ? `افتح ${suggested.titleAr}` : `Open ${suggested.titleEn}`}</span>
          {isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
        </button>

        <button
          type="button"
          data-testid="try-something-new-reroll-btn"
          onClick={handleReroll}
          className="min-h-[48px] px-3.5 rounded-xl bg-[var(--surface-2)] hover:opacity-90 border border-[var(--border)] text-[var(--ink)] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition shrink-0"
        >
          <Shuffle size={15} />
          <span>{isArabic ? 'اختار حاجة تانية' : 'Pick Another'}</span>
        </button>
      </div>
    </section>
  );
};

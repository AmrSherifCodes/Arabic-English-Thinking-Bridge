// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { ShieldCheck } from 'lucide-react';
import {
  BoosterCard,
  type CuratedBoosterItem,
  type CuratedBoosterKey,
} from './BoosterCard';

export interface BoostersTabProps {
  boosters: CuratedBoosterItem[];
  coins: number;
  shakingId: string | null;
  justBoughtId: string | null;
  isArabic: boolean;
  onBuy: (id: CuratedBoosterKey) => void;
}

/**
 * Tab 2: Curated 3 high-value Boosters (Streak Freeze, 2x XP 15m, Accuracy Shield x2).
 */
export function BoostersTab({
  boosters,
  coins,
  shakingId,
  justBoughtId,
  isArabic,
  onBuy,
}: BoostersTabProps) {
  return (
    <div data-testid="store-panel-boosters" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-black" style={{ color: 'var(--accent)' }}>
          {isArabic ? 'تعزيزات التعلّم' : 'Learning Boosters'}
        </h2>
        <span
          className="text-[11px] font-bold inline-flex items-center gap-1"
          style={{ color: 'var(--fever)' }}
        >
          <ShieldCheck size={13} aria-hidden="true" />
          <span>{isArabic ? 'محفوظة على جهازك' : 'Saved on device'}</span>
        </span>
      </div>
      <div className="space-y-2.5">
        {boosters.map((item) => (
          <BoosterCard
            key={item.id}
            item={item}
            coins={coins}
            isShaking={shakingId === `booster:${item.id}`}
            isJustBought={justBoughtId === `booster:${item.id}`}
            isArabic={isArabic}
            onBuy={onBuy}
          />
        ))}
      </div>
    </div>
  );
}

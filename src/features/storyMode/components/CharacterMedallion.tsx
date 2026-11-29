// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Heart } from 'lucide-react';
import type { NpcMood, StoryCastMember } from '../types';
import { NPC_MOOD_META } from '../storyEngine';

export interface CharacterMedallionProps {
  name: string;
  nameAr?: string;
  roleAr: string;
  emoji: string;
  mood?: NpcMood;
  bond?: number;
  bondDelta?: number | null;
  accentClass?: string;
  compact?: boolean;
  castMember?: StoryCastMember;
}

export const CharacterMedallion: React.FC<CharacterMedallionProps> = ({
  name,
  nameAr,
  roleAr,
  emoji,
  mood = 'friendly',
  bond,
  bondDelta,
  accentClass,
  compact = false,
  castMember,
}) => {
  const moodMeta = NPC_MOOD_META[mood];
  const displayName = castMember ? `${castMember.nameAr} (${castMember.name})` : nameAr ? `${nameAr} (${name})` : name;
  const ringClass =
    castMember?.accentClass || accentClass || 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200';

  return (
    <div
      data-testid="story-character-medallion"
      className={`flex items-center justify-between gap-2.5 min-w-0 ${compact ? '' : 'w-full'}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`relative w-11 h-11 rounded-2xl border-2 flex items-center justify-center text-xl shrink-0 shadow-inner ${ringClass}`}
        >
          <span>{castMember?.emoji ?? emoji}</span>
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -left-1 w-5 h-5 rounded-full bg-[#0B1120] border border-slate-500/40 text-[11px] flex items-center justify-center"
          >
            {moodMeta.emoji}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-black text-[#F8FAFC] truncate max-w-[160px] sm:max-w-none">
              {displayName}
            </span>
            <span
              data-testid="story-mood-chip"
              className={`px-2 py-0.5 rounded-full text-[10px] font-black border shrink-0 ${moodMeta.chipClass}`}
            >
              {moodMeta.emoji} {moodMeta.labelAr}
            </span>
          </div>
          <div className="text-[11px] font-bold text-slate-300 truncate">{castMember?.roleAr ?? roleAr}</div>
        </div>
      </div>

      {typeof bond === 'number' && (
        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="flex items-center gap-1 text-[11px] font-black">
            <Heart size={12} className="text-rose-400 fill-rose-400" />
            <span className="text-emerald-300 tabular-nums">{bond}٪</span>
            {typeof bondDelta === 'number' && bondDelta !== 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                  bondDelta > 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-200'
                }`}
              >
                {bondDelta > 0 ? `+${bondDelta}٪` : `${bondDelta}٪`}
              </span>
            )}
          </div>
          <div className="w-20 h-2 rounded-full bg-slate-800/90 overflow-hidden border border-slate-500/30">
            <div
              className="h-full bg-gradient-to-l from-emerald-400 via-teal-400 to-rose-400 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, bond))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

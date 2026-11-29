// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Film, Heart, Play, Sparkles, Volume2 } from 'lucide-react';
import { speakText } from '../../../utils/offlineTts';
import type { StoryCastMember, StoryEpisode, StoryProgressState, StorySeason } from '../types';
import {
  CITY_ATMOSPHERE_THEMES,
  extractEpisodeKeySentences,
  getCastBond,
} from '../storyEngine';

export interface PassportStampFinaleProps {
  season: StorySeason;
  episode: StoryEpisode;
  nextEpisode?: StoryEpisode;
  awardedXp: number;
  trustScore: number;
  isFirstCompletion: boolean;
  progress: StoryProgressState;
  speechRate: number;
  onNextEpisode: (next: StoryEpisode) => void;
  onBackToCity: () => void;
}

export const PassportStampFinale: React.FC<PassportStampFinaleProps> = ({
  season,
  episode,
  nextEpisode,
  awardedXp,
  trustScore,
  isFirstCompletion,
  progress,
  speechRate,
  onNextEpisode,
  onBackToCity,
}) => {
  const cityTheme = CITY_ATMOSPHERE_THEMES[season.lang];
  const keySentences = extractEpisodeKeySentences(episode);
  const episodeCast = season.cast.filter((c) => episode.castIds.includes(c.id));

  return (
    <section
      data-testid="story-episode-finale"
      className="rounded-3xl bg-gradient-to-br from-emerald-500/20 via-[#131C31] to-amber-500/20 border-2 border-emerald-400/55 p-5 space-y-4 shadow-2xl"
    >
      {/* Passport Stamp Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-300">
            <Sparkles size={14} className="text-amber-300" />
            <span>
              ختم جواز السفر · الحلقة {episode.episodeNumber} ({episode.band})
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[#F8FAFC]">
            عاش! خلّصت &ldquo;{episode.titleAr}&rdquo;
          </h2>
          <p className="text-xs font-bold text-slate-300">
            {isFirstCompletion
              ? 'اتفتحلك ختم جديد في جواز سفرك وزادت ثقة أصدقائك فيك!'
              : 'مراجعة رائعة! حافظت على مستواك وزوّدت رصيدك.'}
          </p>
        </div>

        {/* Animated Stamp Seal */}
        <div
          data-testid="story-passport-stamp-seal"
          dir="ltr"
          className="tb-stamp-drop px-4 py-2.5 rounded-2xl border-4 border-double border-emerald-400 bg-emerald-500/15 text-center shadow-lg shrink-0"
        >
          <div className="text-[10px] font-black tracking-widest text-emerald-200">
            {season.flag} PASSPORT STAMP
          </div>
          <div className="text-sm font-black tracking-wider text-[#F8FAFC]">
            {cityTheme.stampCityLabel} · {episode.band} ✓
          </div>
        </div>
      </div>

      {/* Points & Cast Trust */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-[#0B1120]/80 border border-emerald-400/35 p-3 text-center">
          <div className="text-xs text-slate-300 font-bold">نقاط الحلقة</div>
          <div className="text-xl font-black text-emerald-300 tabular-nums">+{awardedXp} نقطة</div>
        </div>
        <div className="rounded-2xl bg-[#0B1120]/80 border border-rose-400/35 p-3 text-center">
          <div className="text-xs text-slate-300 font-bold">ثقة المشهد</div>
          <div className="text-xl font-black text-rose-300 tabular-nums">{trustScore}٪ ❤️</div>
        </div>
      </div>

      {/* Cast Bond Level-up Strip */}
      {episodeCast.length > 0 && (
        <div className="rounded-2xl bg-[#0B1120]/70 border border-slate-500/25 p-3 space-y-2">
          <div className="text-xs font-black text-amber-300">علاقتك بشخصيات الحلقة:</div>
          <div className="flex flex-wrap gap-2">
            {episodeCast.map((member: StoryCastMember) => {
              const bond = getCastBond(progress, member.id);
              return (
                <div
                  key={member.id}
                  className="flex-1 min-w-[130px] rounded-xl bg-[#131C31] border border-slate-600/35 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-base">{member.emoji}</span>
                    <span className="text-xs font-black text-[#F8FAFC] truncate">
                      {member.nameAr}
                    </span>
                  </div>
                  <span className="text-xs font-black text-rose-300 flex items-center gap-1 tabular-nums shrink-0">
                    <Heart size={11} className="fill-rose-400 text-rose-400" />
                    {bond}٪
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top 3 Sentences Strip */}
      {keySentences.length > 0 && (
        <div
          data-testid="story-top-sentences-strip"
          className="rounded-2xl bg-[#0B1120]/75 border border-slate-500/25 p-3 space-y-2"
        >
          <div className="text-xs font-black text-sky-300">أهم ٣ جمل من الحلقة — اسمعها قبل ما تمشي:</div>
          <div className="space-y-2">
            {keySentences.map((item, idx) => (
              <div
                key={`${episode.id}-top-${idx}`}
                className="rounded-xl bg-[#131C31] border border-slate-600/30 p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[10px] font-black text-amber-300">{item.tagAr}</div>
                  <div dir="ltr" className="text-left text-xs sm:text-sm font-black text-[#F8FAFC]">
                    {item.text}
                  </div>
                  <div className="text-[11px] font-bold text-slate-300">{item.translationAr}</div>
                </div>
                <button
                  type="button"
                  onClick={() => void speakText(item.text, season.ttsLang, speechRate)}
                  aria-label="استمع للجملة"
                  className="min-h-[48px] min-w-[48px] rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Volume2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Episode & Return to City Actions */}
      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        {nextEpisode && (
          <button
            type="button"
            data-testid="story-next-episode-btn"
            onClick={() => onNextEpisode(nextEpisode)}
            className="flex-1 min-h-[54px] px-4 rounded-2xl bg-[#10B981] hover:bg-[#0ea572] text-[#071318] font-black text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition shadow-lg shadow-emerald-500/25"
          >
            <Play size={18} className="fill-current" />
            <span>الحلقة التالية ({nextEpisode.band}) ←</span>
          </button>
        )}

        <button
          type="button"
          data-testid="story-back-to-city-btn"
          onClick={onBackToCity}
          className="flex-1 min-h-[54px] px-4 rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-slate-400/30 text-[#F8FAFC] font-black text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
        >
          <Film size={18} />
          <span>رجوع للمدينة</span>
        </button>
      </div>
    </section>
  );
};

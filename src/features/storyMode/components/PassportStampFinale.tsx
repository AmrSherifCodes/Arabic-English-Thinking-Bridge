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
      className="rounded-3xl border-2 p-5 space-y-4 shadow-lg"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--fever)',
        color: 'var(--ink)',
      }}
    >
      {/* Passport Stamp Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--fever)' }}>
            <Sparkles size={14} style={{ color: 'var(--gold)' }} />
            <span>
              ختم جواز السفر · الحلقة {episode.episodeNumber} ({episode.band})
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black" style={{ color: 'var(--ink)' }}>
            عاش! خلّصت &ldquo;{episode.titleAr}&rdquo;
          </h2>
          <p className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
            {isFirstCompletion
              ? 'اتفتحلك ختم جديد في جواز سفرك وزادت ثقة أصدقائك فيك!'
              : 'مراجعة رائعة! حافظت على مستواك وزوّدت رصيدك.'}
          </p>
        </div>

        {/* Animated Stamp Seal */}
        <div
          data-testid="story-passport-stamp-seal"
          dir="ltr"
          className="tb-stamp-drop px-4 py-2.5 rounded-2xl border-4 border-double text-center shadow-sm shrink-0"
          style={{
            backgroundColor: 'var(--fever-soft)',
            borderColor: 'var(--fever)',
            color: 'var(--ink)',
          }}
        >
          <div className="text-[10px] font-black tracking-widest" style={{ color: 'var(--fever)' }}>
            {season.flag} PASSPORT STAMP
          </div>
          <div className="text-sm font-black tracking-wider" style={{ color: 'var(--ink)' }}>
            {cityTheme.stampCityLabel} · {episode.band} ✓
          </div>
        </div>
      </div>

      {/* Points & Cast Trust */}
      <div className="grid grid-cols-2 gap-2.5">
        <div
          className="rounded-2xl border p-3 text-center"
          style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)' }}
        >
          <div className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>نقاط الحلقة</div>
          <div className="text-xl font-black tabular-nums" style={{ color: 'var(--fever)' }}>+{awardedXp} نقطة</div>
        </div>
        <div
          className="rounded-2xl border p-3 text-center"
          style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}
        >
          <div className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>ثقة المشهد</div>
          <div className="text-xl font-black tabular-nums" style={{ color: 'var(--accent)' }}>{trustScore}٪ ❤️</div>
        </div>
      </div>

      {/* Cast Bond Level-up Strip */}
      {episodeCast.length > 0 && (
        <div
          className="rounded-2xl border p-3 space-y-2"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="text-xs font-black" style={{ color: 'var(--gold)' }}>علاقتك بشخصيات الحلقة:</div>
          <div className="flex flex-wrap gap-2">
            {episodeCast.map((member: StoryCastMember) => {
              const bond = getCastBond(progress, member.id);
              return (
                <div
                  key={member.id}
                  className="flex-1 min-w-[130px] rounded-xl border px-3 py-2 flex items-center justify-between gap-2"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-base">{member.emoji}</span>
                    <span className="text-xs font-black truncate" style={{ color: 'var(--ink)' }}>
                      {member.nameAr}
                    </span>
                  </div>
                  <span
                    className="text-xs font-black flex items-center gap-1 tabular-nums shrink-0"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Heart size={11} style={{ fill: 'var(--accent)' }} />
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
          className="rounded-2xl border p-3 space-y-2"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="text-xs font-black" style={{ color: 'var(--accent)' }}>
            أهم ٣ جمل من الحلقة — اسمعها قبل ما تمشي:
          </div>
          <div className="space-y-2">
            {keySentences.map((item, idx) => (
              <div
                key={`${episode.id}-top-${idx}`}
                className="rounded-xl border p-2.5 flex items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[10px] font-black" style={{ color: 'var(--gold)' }}>{item.tagAr}</div>
                  <div dir="ltr" className="text-left text-xs sm:text-sm font-black" style={{ color: 'var(--ink)' }}>
                    {item.text}
                  </div>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>{item.translationAr}</div>
                </div>
                <button
                  type="button"
                  onClick={() => void speakText(item.text, season.ttsLang, speechRate)}
                  aria-label="استمع للجملة"
                  className="min-h-[48px] min-w-[48px] rounded-xl border flex items-center justify-center cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--fever-soft)',
                    borderColor: 'var(--fever)',
                    color: 'var(--fever)',
                  }}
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
            className="flex-1 min-h-[54px] px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer border-b-4 active:translate-y-[3px] active:border-b-0 transition-transform"
            style={{
              backgroundColor: 'var(--accent)',
              borderBottomColor: 'var(--accent-lip)',
              color: 'var(--accent-ink)',
            }}
          >
            <Play size={18} className="fill-current" />
            <span>الحلقة التالية ({nextEpisode.band}) ←</span>
          </button>
        )}

        <button
          type="button"
          data-testid="story-back-to-city-btn"
          onClick={onBackToCity}
          className="flex-1 min-h-[54px] px-4 rounded-2xl border font-black text-sm flex items-center justify-center gap-2 cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          <Film size={18} />
          <span>رجوع للمدينة</span>
        </button>
      </div>
    </section>
  );
};

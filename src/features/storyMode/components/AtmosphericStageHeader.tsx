// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import {
  ArrowRight,
  BatteryCharging,
  BatteryLow,
  Bookmark,
  Clock,
  Eye,
  EyeOff,
  MapPin,
  Volume2,
} from 'lucide-react';
import type { NpcMood, StoryCastMember, StoryEpisode, StoryLanguage, StorySeason } from '../types';
import { CITY_ATMOSPHERE_THEMES, TIME_OF_DAY_META } from '../storyEngine';
import { CharacterMedallion } from './CharacterMedallion';

function CitySkylineSvg({ lang, accentHex }: { lang: StoryLanguage; accentHex: string }) {
  switch (lang) {
    case 'de':
      return (
        <svg viewBox="0 0 360 64" className="w-full h-14 opacity-30 pointer-events-none" aria-hidden="true">
          <path
            d="M0 64 L0 44 L28 44 L28 32 L54 32 L54 44 L92 44 L92 24 L110 24 L110 44 L158 44 L164 12 L166 2 L168 12 L174 44 L220 44 L220 28 L258 28 L258 44 L296 44 L296 34 L334 34 L334 44 L360 44 L360 64 Z"
            fill={accentHex}
          />
          <circle cx="166" cy="20" r="5" fill="#FBBF24" />
        </svg>
      );
    case 'en':
      return (
        <svg viewBox="0 0 360 64" className="w-full h-14 opacity-30 pointer-events-none" aria-hidden="true">
          <path
            d="M0 64 L0 42 L34 42 L34 26 L62 26 L62 42 L95 42 L102 10 L108 42 L135 42 L145 24 L215 24 L225 42 L258 42 L258 20 L278 20 L278 42 L322 42 L322 30 L360 30 L360 64 Z"
            fill={accentHex}
          />
          <circle cx="102" cy="22" r="4" fill="#FDE68A" />
        </svg>
      );
    case 'fr':
      return (
        <svg viewBox="0 0 360 64" className="w-full h-14 opacity-30 pointer-events-none" aria-hidden="true">
          <path
            d="M0 64 L0 46 L50 46 Q75 30 100 46 L146 46 L168 6 L172 6 L194 46 L240 46 Q265 30 290 46 L360 46 L360 64 Z"
            fill={accentHex}
          />
          <circle cx="170" cy="14" r="3" fill="#FCD34D" />
        </svg>
      );
    case 'es':
      return (
        <svg viewBox="0 0 360 64" className="w-full h-14 opacity-30 pointer-events-none" aria-hidden="true">
          <path
            d="M0 64 L0 44 L30 44 L30 28 L46 18 L62 28 L62 44 L120 44 L134 22 L152 22 L166 44 L214 44 L228 24 L248 24 L262 44 L306 44 L320 20 L336 20 L350 44 L360 44 L360 64 Z"
            fill={accentHex}
          />
        </svg>
      );
    case 'it':
      return (
        <svg viewBox="0 0 360 64" className="w-full h-14 opacity-30 pointer-events-none" aria-hidden="true">
          <path
            d="M0 64 L0 46 L48 46 L48 24 L132 24 L132 46 L168 46 L184 16 L200 46 L242 46 L242 26 L312 26 L312 46 L360 46 L360 64 Z"
            fill={accentHex}
          />
          <circle cx="72" cy="36" r="4" fill="#0B1120" />
          <circle cx="90" cy="36" r="4" fill="#0B1120" />
          <circle cx="108" cy="36" r="4" fill="#0B1120" />
        </svg>
      );
  }
}

export interface AtmosphericStageHeaderProps {
  season: StorySeason;
  episode: StoryEpisode;
  leadCast?: StoryCastMember;
  liveMood: NpcMood;
  castBond: number;
  lastBondDelta: number | null;
  revealedCount: number;
  totalBeats: number;
  autoSpeak: boolean;
  showSubtitles: boolean;
  speechRate: 0.8 | 1.0;
  journalCount: number;
  onExit: () => void;
  onToggleAutoSpeak: () => void;
  onToggleSubtitles: () => void;
  onToggleSpeed: () => void;
  onOpenJournal: () => void;
}

export const AtmosphericStageHeader: React.FC<AtmosphericStageHeaderProps> = ({
  season,
  episode,
  leadCast,
  liveMood,
  castBond,
  lastBondDelta,
  revealedCount,
  totalBeats,
  autoSpeak,
  showSubtitles,
  speechRate,
  journalCount,
  onExit,
  onToggleAutoSpeak,
  onToggleSubtitles,
  onToggleSpeed,
  onOpenJournal,
}) => {
  const cityTheme = CITY_ATMOSPHERE_THEMES[season.lang];
  const timeMeta = TIME_OF_DAY_META[episode.timeOfDay];
  const progressPct = Math.round((revealedCount / Math.max(1, totalBeats)) * 100);

  return (
    <header
      data-testid="story-atmospheric-header"
      className={`sticky top-0 z-30 relative overflow-hidden border-b border-slate-500/25 bg-gradient-to-b ${cityTheme.baseGradient} backdrop-blur-md px-3 sm:px-5 pt-safe pb-3`}
    >
      {/* Dynamic Time-of-Day Overlay */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-l ${timeMeta.overlayClass} pointer-events-none`}
      />

      {/* Rain Streaks Overlay for Rainy Berlin / London Scenes */}
      {episode.timeOfDay === 'rain' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 tb-story-rain-layer opacity-40 pointer-events-none"
        />
      )}

      {/* Ambient City Glow + Skyline */}
      <div
        aria-hidden="true"
        className={`absolute -top-10 start-1/4 w-48 h-24 rounded-full blur-3xl ${cityTheme.glowClass} pointer-events-none`}
      />
      <div className="absolute inset-x-0 bottom-0 pointer-events-none overflow-hidden">
        <CitySkylineSvg lang={season.lang} accentHex={cityTheme.accentHex} />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto space-y-2.5 pt-2">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="story-exit-episode-btn"
            onClick={onExit}
            className="min-h-[48px] px-3.5 rounded-2xl bg-[#0B1120]/85 hover:bg-[#1B2742] border border-slate-400/25 text-sm font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0"
          >
            <ArrowRight size={18} />
            <span>الحلقات</span>
          </button>

          <div className="min-w-0 text-center px-1">
            <div className="flex items-center justify-center gap-1.5 text-xs font-black text-emerald-300 flex-wrap">
              <span>{season.flag}</span>
              <span>{season.cityAr}</span>
              <span>·</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35">
                {episode.band}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#0B1120]/80 border border-slate-500/35 text-amber-200">
                {timeMeta.emoji} {timeMeta.labelAr}
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-black text-[#F8FAFC] truncate mt-0.5">
              {episode.titleAr}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="story-open-journal-btn"
              onClick={onOpenJournal}
              aria-label="افتح مذكرتي"
              className="min-h-[48px] px-3 rounded-2xl bg-[#0B1120]/85 hover:bg-[#1B2742] border border-amber-400/35 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <Bookmark size={15} className="text-amber-300" />
              <span className="hidden sm:inline">مذكرتي</span>
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-[10px] tabular-nums">
                {journalCount}
              </span>
            </button>

            <div className="min-h-[48px] px-2.5 rounded-2xl bg-[#0B1120]/85 border border-slate-400/25 flex items-center gap-1 shrink-0">
              {episode.batteryPct <= 15 ? (
                <BatteryLow size={16} className="text-rose-400" />
              ) : (
                <BatteryCharging size={16} className="text-emerald-400" />
              )}
              <span className="text-xs font-black tabular-nums">{episode.batteryPct}٪</span>
            </div>
          </div>
        </div>

        {/* Scene Location + Lead Character Medallion & Bond */}
        <div className="rounded-2xl bg-[#0B1120]/80 border border-slate-400/20 px-3 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 border-b border-slate-500/15 pb-1.5">
            <div className="flex items-center gap-1.5 min-w-0 font-bold">
              <MapPin size={12} className="text-amber-300 shrink-0" />
              <span className="truncate">{episode.locationAr}</span>
            </div>
            <div className="flex items-center gap-1 shrink-0 text-sky-200 font-bold">
              <Clock size={11} className="text-sky-300 shrink-0" />
              <span>{episode.timeOfDayAr}</span>
            </div>
          </div>

          <CharacterMedallion
            name={episode.leadNpcName}
            roleAr={episode.leadNpcRoleAr}
            emoji={episode.leadNpcEmoji}
            mood={liveMood}
            bond={castBond}
            bondDelta={lastBondDelta}
            castMember={leadCast}
          />
        </div>

        {/* Progress Bar + Audio/Subtitle Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex-1 min-w-[110px] flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-[#0B1120]/80 overflow-hidden border border-slate-500/25">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[11px] font-black text-slate-200 tabular-nums">
              {revealedCount}/{totalBeats}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              data-testid="story-autospeak-toggle"
              onClick={onToggleAutoSpeak}
              className={`min-h-[48px] px-2.5 rounded-xl text-xs font-black border flex items-center gap-1 cursor-pointer transition ${
                autoSpeak
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-[#0B1120]/85 border-slate-500/30 text-slate-300'
              }`}
            >
              <Volume2 size={14} />
              <span>تشغيل تلقائي</span>
            </button>

            <button
              type="button"
              data-testid="story-speed-toggle"
              onClick={onToggleSpeed}
              className="min-h-[48px] px-2.5 rounded-xl text-xs font-black bg-[#0B1120]/85 border border-slate-500/30 text-amber-200 cursor-pointer transition"
            >
              {speechRate === 0.8 ? '٠.٨× بطيء' : '١.٠× طبيعي'}
            </button>

            <button
              type="button"
              data-testid="story-subtitle-toggle"
              onClick={onToggleSubtitles}
              className={`min-h-[48px] px-2.5 rounded-xl text-xs font-black border flex items-center gap-1 cursor-pointer transition ${
                showSubtitles
                  ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                  : 'bg-[#0B1120]/85 border-slate-500/30 text-slate-300'
              }`}
            >
              {showSubtitles ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{showSubtitles ? 'إخفاء الترجمة' : 'إظهار الترجمة'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

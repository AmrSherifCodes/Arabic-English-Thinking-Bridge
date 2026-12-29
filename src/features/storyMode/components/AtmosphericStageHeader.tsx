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
import type { NpcMood, StoryCastMember, StoryEpisode, StorySeason } from '../types';
import { TIME_OF_DAY_META } from '../storyEngine';
import { CharacterMedallion } from './CharacterMedallion';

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
  const timeMeta = TIME_OF_DAY_META[episode.timeOfDay];
  const progressPct = Math.round((revealedCount / Math.max(1, totalBeats)) * 100);

  return (
    <header
      data-testid="story-atmospheric-header"
      className="sticky top-0 z-30 border-b px-3 sm:px-5 pt-safe pb-3 shadow-sm"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      <div className="max-w-2xl mx-auto space-y-2.5 pt-2">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="story-exit-episode-btn"
            onClick={onExit}
            className="min-h-[48px] px-3.5 rounded-2xl border text-sm font-black flex items-center gap-1.5 cursor-pointer tb-pressable shrink-0"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <ArrowRight size={18} />
            <span>الحلقات</span>
          </button>

          <div className="min-w-0 text-center px-1">
            <div className="flex items-center justify-center gap-1.5 text-xs font-black flex-wrap" style={{ color: 'var(--fever)' }}>
              <span>{season.flag}</span>
              <span>{season.cityAr}</span>
              <span>·</span>
              <span
                className="px-2 py-0.5 rounded-full border"
                style={{ backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
              >
                {episode.band}
              </span>
              <span
                className="px-2 py-0.5 rounded-full border"
                style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
              >
                {timeMeta.emoji} {timeMeta.labelAr}
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-black truncate mt-0.5" style={{ color: 'var(--ink)' }}>
              {episode.titleAr}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="story-open-journal-btn"
              onClick={onOpenJournal}
              aria-label="افتح مذكرتي"
              className="min-h-[48px] px-3 rounded-2xl border text-xs font-black flex items-center gap-1.5 cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold)',
                color: 'var(--gold)',
              }}
            >
              <Bookmark size={15} />
              <span className="hidden sm:inline">مذكرتي</span>
              <span
                className="px-1.5 py-0.5 rounded-full text-[10px] tabular-nums"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--gold)' }}
              >
                {journalCount}
              </span>
            </button>

            <div
              className="min-h-[48px] px-2.5 rounded-2xl border flex items-center gap-1 shrink-0"
              style={{
                backgroundColor: 'var(--surface-2)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {episode.batteryPct <= 15 ? (
                <BatteryLow size={16} style={{ color: 'var(--danger)' }} />
              ) : (
                <BatteryCharging size={16} style={{ color: 'var(--fever)' }} />
              )}
              <span className="text-xs font-black tabular-nums">{episode.batteryPct}٪</span>
            </div>
          </div>
        </div>

        {/* Scene Location + Lead Character Medallion & Bond */}
        <div
          className="rounded-2xl border px-3 py-2.5 space-y-2"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-[11px] border-b pb-1.5"
            style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
          >
            <div className="flex items-center gap-1.5 min-w-0 font-bold">
              <MapPin size={12} style={{ color: 'var(--gold)' }} className="shrink-0" />
              <span className="truncate">{episode.locationAr}</span>
            </div>
            <div className="flex items-center gap-1 shrink-0 font-bold" style={{ color: 'var(--accent)' }}>
              <Clock size={11} className="shrink-0" />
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
            <div
              className="flex-1 h-2 rounded-full overflow-hidden border"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
            >
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: 'var(--fever)' }}
              />
            </div>
            <span className="text-[11px] font-black tabular-nums" style={{ color: 'var(--ink)' }}>
              {revealedCount}/{totalBeats}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              data-testid="story-autospeak-toggle"
              onClick={onToggleAutoSpeak}
              className="min-h-[48px] px-2.5 rounded-xl text-xs font-black border flex items-center gap-1 cursor-pointer tb-pressable"
              style={
                autoSpeak
                  ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }
                  : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
              }
            >
              <Volume2 size={14} />
              <span>تشغيل تلقائي</span>
            </button>

            <button
              type="button"
              data-testid="story-speed-toggle"
              onClick={onToggleSpeed}
              className="min-h-[48px] px-2.5 rounded-xl text-xs font-black border cursor-pointer tb-pressable"
              style={{
                backgroundColor: 'var(--gold-soft)',
                borderColor: 'var(--gold)',
                color: 'var(--gold)',
              }}
            >
              {speechRate === 0.8 ? '٠.٨× بطيء' : '١.٠× طبيعي'}
            </button>

            <button
              type="button"
              data-testid="story-subtitle-toggle"
              onClick={onToggleSubtitles}
              className="min-h-[48px] px-2.5 rounded-xl text-xs font-black border flex items-center gap-1 cursor-pointer tb-pressable"
              style={
                showSubtitles
                  ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                  : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }
              }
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

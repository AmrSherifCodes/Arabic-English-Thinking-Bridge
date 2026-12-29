// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Bookmark, Heart, Play, Stamp } from 'lucide-react';
import type { StoryCastMember, StoryLanguage, StoryProgressState } from '../types';
import {
  STORY_CITY_META,
  STORY_LANGUAGES,
  getCastBond,
  getCityPassportStamps,
  getTotalPassportStamps,
} from '../storyEngine';

export interface PassportHubHeaderProps {
  selectedLang: StoryLanguage;
  progress: StoryProgressState;
  cast: StoryCastMember[];
  journalCount: number;
  onSelectCity: (lang: StoryLanguage) => void;
  onResumeLastScene: (lang: StoryLanguage, episodeId: string, beatIndex: number) => void;
  onOpenJournal: () => void;
}

export const PassportHubHeader: React.FC<PassportHubHeaderProps> = ({
  selectedLang,
  progress,
  cast,
  journalCount,
  onSelectCity,
  onResumeLastScene,
  onOpenJournal,
}) => {
  const totalStamps = getTotalPassportStamps(progress);
  const hasResume = Boolean(progress.lastPlayedLang && progress.lastPlayedEpisodeId);
  const resumeLang = progress.lastPlayedLang ?? selectedLang;
  const resumeCity = STORY_CITY_META[resumeLang];
  const resumeBand = progress.lastPlayedEpisodeId?.split('-')[1] ?? 'A0';

  return (
    <div className="space-y-4">
      {/* 1-Tap Resume Banner */}
      {hasResume && progress.lastPlayedEpisodeId && (
        <button
          type="button"
          data-testid="story-resume-banner"
          onClick={() =>
            onResumeLastScene(
              resumeLang,
              progress.lastPlayedEpisodeId!,
              progress.lastPlayedBeatIndex ?? 0
            )
          }
          className="w-full min-h-[58px] rounded-3xl border-2 px-4 py-3 flex items-center justify-between gap-3 cursor-pointer tb-pressable shadow-sm"
          style={{
            backgroundColor: 'var(--fever-soft)',
            borderColor: 'var(--fever)',
            color: 'var(--ink)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0 text-start">
            <span
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--fever)', color: 'var(--accent-ink)' }}
            >
              <Play size={20} className="fill-current" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-black" style={{ color: 'var(--fever)' }}>
                كمّل من آخر مشهد 🎬 · {resumeCity.flag} {resumeCity.cityAr}
              </div>
              <div className="text-sm font-black truncate" style={{ color: 'var(--ink)' }}>
                الحلقة {resumeBand} · جاهز تكمل رحلتك من مكان ما وقفت
              </div>
            </div>
          </div>
          <span
            className="px-3 py-1.5 rounded-xl border text-xs font-black shrink-0"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--fever)', color: 'var(--fever)' }}
          >
            كمّل الآن ←
          </span>
        </button>
      )}

      {/* 5-City Passport Hub */}
      <section
        data-testid="story-passport-hub"
        className="rounded-3xl border p-4 space-y-3 shadow-sm"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className="w-9 h-9 rounded-2xl border flex items-center justify-center"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
            >
              <Stamp size={18} />
            </span>
            <div>
              <h2 className="text-sm font-black" style={{ color: 'var(--ink)' }}>
                جواز سفر المدن الخمس
              </h2>
              <p className="text-[11px] font-bold" style={{ color: 'var(--ink-muted)' }}>
                مجموع الأختام: {totalStamps} / 30 ختم
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="story-hub-journal-btn"
            onClick={onOpenJournal}
            className="min-h-[48px] px-3.5 rounded-2xl border text-xs font-black flex items-center gap-1.5 cursor-pointer tb-pressable"
            style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--gold)' }}
          >
            <Bookmark size={15} />
            <span>مذكرتي 📌</span>
            <span
              className="px-2 py-0.5 rounded-full text-[11px] tabular-nums"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--gold)' }}
            >
              {journalCount}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {STORY_LANGUAGES.map((langCode) => {
            const meta = STORY_CITY_META[langCode];
            const stamps = getCityPassportStamps(langCode, progress);
            const active = selectedLang === langCode;
            return (
              <button
                key={langCode}
                type="button"
                onClick={() => onSelectCity(langCode)}
                className="min-h-[48px] rounded-2xl border-2 p-2.5 text-start cursor-pointer tb-pressable"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg)',
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-xs font-black flex items-center gap-1" style={{ color: 'var(--ink)' }}>
                    <span>{meta.flag}</span>
                    <span>{meta.cityAr}</span>
                  </span>
                  <span className="text-[10px] font-black tabular-nums" style={{ color: 'var(--fever)' }}>
                    {stamps.filter((s) => s.stamped).length}/6
                  </span>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-3 gap-1">
                  {stamps.map((s) => (
                    <span
                      key={s.episodeId}
                      className="px-1 py-0.5 rounded-md text-[9px] font-black text-center border"
                      style={
                        s.stamped
                          ? { backgroundColor: 'var(--fever-soft)', borderColor: 'var(--fever)', color: 'var(--fever)' }
                          : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                      }
                    >
                      {s.band}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* 3-Character Recurring Cast Bond Strip for Selected City */}
        {cast.length > 0 && (
          <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
            <div className="text-[11px] font-black" style={{ color: 'var(--ink-muted)' }}>
              أصدقاؤك الدائمون في {STORY_CITY_META[selectedLang].cityAr} (علاقة الثقة):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {cast.map((member) => {
                const bond = getCastBond(progress, member.id);
                return (
                  <div
                    key={member.id}
                    data-testid={`story-cast-card-${member.id}`}
                    className="rounded-2xl border p-2.5 space-y-1.5"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-8 h-8 rounded-xl border flex items-center justify-center text-base shrink-0"
                          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                        >
                          {member.emoji}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-black truncate" style={{ color: 'var(--ink)' }}>
                            {member.nameAr}
                          </div>
                          <div className="text-[10px] font-bold truncate" style={{ color: 'var(--ink-muted)' }}>
                            {member.roleAr}
                          </div>
                        </div>
                      </div>
                      <span
                        className="text-[11px] font-black flex items-center gap-0.5 shrink-0 tabular-nums"
                        style={{ color: 'var(--accent)' }}
                      >
                        <Heart size={11} style={{ fill: 'var(--accent)' }} />
                        {bond}٪
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--surface-2)' }}
                    >
                      <div
                        className="h-full transition-all duration-300"
                        style={{ width: `${bond}%`, backgroundColor: 'var(--fever)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

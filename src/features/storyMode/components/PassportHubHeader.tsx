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
          className="w-full min-h-[58px] rounded-3xl bg-gradient-to-l from-emerald-500/25 via-[#131C31] to-amber-500/20 border-2 border-emerald-400/50 px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:brightness-110 active:scale-[0.99] transition shadow-xl"
        >
          <div className="flex items-center gap-3 min-w-0 text-start">
            <span className="w-11 h-11 rounded-2xl bg-[#10B981] text-[#071318] flex items-center justify-center shrink-0 shadow-md">
              <Play size={20} className="fill-current" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-black text-emerald-300">
                كمّل من آخر مشهد 🎬 · {resumeCity.flag} {resumeCity.cityAr}
              </div>
              <div className="text-sm font-black text-[#F8FAFC] truncate">
                الحلقة {resumeBand} · جاهز تكمل رحلتك من مكان ما وقفت
              </div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-black text-emerald-200 shrink-0">
            كمّل الآن ←
          </span>
        </button>
      )}

      {/* 5-City Passport Hub */}
      <section
        data-testid="story-passport-hub"
        className="rounded-3xl bg-[#131C31] border border-slate-400/25 p-4 space-y-3 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Stamp size={18} />
            </span>
            <div>
              <h2 className="text-sm font-black text-[#F8FAFC]">جواز سفر المدن الخمس</h2>
              <p className="text-[11px] font-bold text-slate-300">
                مجموع الأختام: {totalStamps} / 30 ختم
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="story-hub-journal-btn"
            onClick={onOpenJournal}
            className="min-h-[48px] px-3.5 rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-amber-400/40 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
          >
            <Bookmark size={15} className="text-amber-300" />
            <span>مذكرتي 📌</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-[11px] tabular-nums">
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
                className={`rounded-2xl border p-2.5 text-start cursor-pointer transition ${
                  active
                    ? 'bg-[#1B2742] border-emerald-400/70 shadow-lg'
                    : 'bg-[#0B1120]/70 border-slate-600/35 hover:border-slate-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-xs font-black text-[#F8FAFC] flex items-center gap-1">
                    <span>{meta.flag}</span>
                    <span>{meta.cityAr}</span>
                  </span>
                  <span className="text-[10px] font-black text-emerald-300 tabular-nums">
                    {stamps.filter((s) => s.stamped).length}/6
                  </span>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-3 gap-1">
                  {stamps.map((s) => (
                    <span
                      key={s.episodeId}
                      className={`px-1 py-0.5 rounded-md text-[9px] font-black text-center border ${
                        s.stamped
                          ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                          : 'bg-[#131C31] border-slate-700/60 text-slate-500'
                      }`}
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
          <div className="pt-2 border-t border-slate-600/25 space-y-2">
            <div className="text-[11px] font-black text-slate-300">
              أصدقاؤك الدائمون في {STORY_CITY_META[selectedLang].cityAr} (علاقة الثقة):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {cast.map((member) => {
                const bond = getCastBond(progress, member.id);
                return (
                  <div
                    key={member.id}
                    data-testid={`story-cast-card-${member.id}`}
                    className="rounded-2xl bg-[#0B1120]/75 border border-slate-600/35 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-[#1B2742] flex items-center justify-center text-base shrink-0">
                          {member.emoji}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#F8FAFC] truncate">
                            {member.nameAr}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 truncate">
                            {member.roleAr}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-black text-rose-300 flex items-center gap-0.5 shrink-0 tabular-nums">
                        <Heart size={11} className="fill-rose-400 text-rose-400" />
                        {bond}٪
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-l from-emerald-400 to-rose-400 transition-all duration-300"
                        style={{ width: `${bond}%` }}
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

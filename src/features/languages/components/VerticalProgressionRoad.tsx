// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Check, Lock, MapPin, Play, Sparkles, Star, Wrench } from 'lucide-react';
import {
  STAGE_ORDER,
  getLevelRecord,
  isLevelUnlocked,
} from '../engine/cognitiveEngine';
import type {
  CognitiveLevelDefinition,
  CognitivePathState,
  CognitiveStageKey,
} from '../engine/types';
import { RELEASE_FLAGS } from '../../../config/releaseFlags';

export interface VerticalProgressionRoadProps {
  lang: string;
  curriculum: readonly CognitiveLevelDefinition[];
  pathState: CognitivePathState;
  activeLevelNumber: number;
  isArabic: boolean;
  onLaunchLevel: (level: CognitiveLevelDefinition, startStage: CognitiveStageKey) => void;
}

export const VerticalProgressionRoad: React.FC<VerticalProgressionRoadProps> = ({
  lang,
  curriculum,
  pathState,
  activeLevelNumber,
  isArabic,
  onLaunchLevel,
}) => {
  const visibleCurriculum = RELEASE_FLAGS.SHOW_WIP_LANGUAGES
    ? curriculum
    : curriculum.filter((lvl) => lvl.status !== 'under_construction');
  const totalLevels = visibleCurriculum.length || 1;

  return (
    <div data-testid="vertical-progression-road" className="relative space-y-5">
      {/* 5-Second Clarity Hero Beacon */}
      <div
        className="tb-card-elevated rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3.5"
        style={{
          borderColor: 'var(--accent)',
          background: 'linear-gradient(135deg, var(--accent-soft), var(--surface))',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 animate-anticipate"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <MapPin size={24} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <span>📍 {isArabic ? `أنت هنا الآن (المستوى ${activeLevelNumber} من ${totalLevels})` : `You are here (Level ${activeLevelNumber} of ${totalLevels})`}</span>
            </div>
            <h2 className="text-base sm:text-lg font-black truncate" style={{ color: 'var(--ink)' }}>
              {(() => {
                const activeLvl = visibleCurriculum.find((l) => l.levelNumber === activeLevelNumber) || visibleCurriculum[0];
                return activeLvl ? (isArabic ? activeLvl.titleAr : activeLvl.titleEn) : '';
              })()}
            </h2>
          </div>
        </div>

        <button
          type="button"
          data-testid="beacon-launch-active-level"
          onClick={() => {
            const activeLvl = visibleCurriculum.find((l) => l.levelNumber === activeLevelNumber) || visibleCurriculum[0];
            if (!activeLvl || activeLvl.status === 'under_construction') return;
            const rec = getLevelRecord(pathState, lang, activeLvl.id);
            const nextStage =
              STAGE_ORDER.find((s) => !rec.completedStages.includes(s)) || 'mental_model';
            onLaunchLevel(activeLvl, nextStage);
          }}
          className="min-h-[48px] px-5 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald shrink-0"
        >
          <Play size={16} className="fill-current" />
          <span>{isArabic ? 'ابدأ الآن' : 'Start Now'}</span>
        </button>
      </div>

      {/* Fluid Vertical Progression Road (Pre-A0 -> C1+) */}
      <div className="relative flex flex-col gap-5 ps-3 sm:ps-5">
        {/* Vertical Spine Line (Zero clipping on nodes) */}
        <div
          aria-hidden="true"
          className="absolute top-6 bottom-6 start-[27px] sm:start-[35px] w-1 rounded-full"
          style={{ backgroundColor: 'var(--border)' }}
        />

        {visibleCurriculum.map((lvl) => {
          const rec = getLevelRecord(pathState, lang, lvl.id);
          const unlocked = isLevelUnlocked(pathState, lang, lvl, curriculum);
          const isCompleted = rec.stars >= 1;
          const isCurrent = lvl.levelNumber === activeLevelNumber && lvl.status === 'ready';
          const isUnderConstruction = lvl.status === 'under_construction';
          const nextStage =
            STAGE_ORDER.find((s) => !rec.completedStages.includes(s)) || 'mental_model';

          return (
            <div key={lvl.id} className="relative flex items-stretch gap-3 sm:gap-4">
              {/* Circular Node Wrapper — NEVER overflow: hidden so glow renders cleanly */}
              <div className="relative z-10 flex flex-col items-center pt-4 shrink-0">
                <button
                  type="button"
                  disabled={!unlocked || isUnderConstruction}
                  onClick={() => unlocked && !isUnderConstruction && onLaunchLevel(lvl, nextStage)}
                  aria-label={isArabic ? `المستوى ${lvl.levelNumber}: ${lvl.titleAr}` : `Level ${lvl.levelNumber}: ${lvl.titleEn}`}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center font-black text-base transition tb-pressable ${
                    isCurrent
                      ? 'animate-anticipate cursor-pointer'
                      : unlocked && !isUnderConstruction
                        ? 'cursor-pointer'
                        : 'cursor-not-allowed opacity-75'
                  }`}
                  style={
                    isCompleted
                      ? {
                          backgroundColor: 'var(--accent)',
                          borderColor: 'var(--accent-lip)',
                          color: 'var(--accent-ink)',
                          boxShadow: '0 0 18px var(--accent-soft)',
                        }
                      : isCurrent
                        ? {
                            backgroundColor: 'var(--surface)',
                            borderColor: 'var(--accent)',
                            color: 'var(--accent)',
                            boxShadow: '0 0 22px var(--accent-soft)',
                          }
                        : {
                            backgroundColor: 'var(--surface-2)',
                            borderColor: 'var(--border)',
                            color: 'var(--ink-muted)',
                          }
                  }
                >
                  {isCompleted ? (
                    <Check size={22} strokeWidth={3} />
                  ) : isUnderConstruction ? (
                    <Wrench size={18} />
                  ) : unlocked ? (
                    <span>{lvl.levelNumber}</span>
                  ) : (
                    <Lock size={18} />
                  )}
                </button>

                {/* Stars directly on every completed node */}
                {isCompleted && (
                  <div
                    className="flex items-center gap-0.5 mt-1.5 px-1.5 py-0.5 rounded-full border"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--gold)' }}
                    aria-label={`${rec.stars} stars`}
                  >
                    {[1, 2, 3].map((slot) => (
                      <Star
                        key={slot}
                        size={11}
                        fill={rec.stars >= slot ? 'var(--gold)' : 'transparent'}
                        style={{ color: rec.stars >= slot ? 'var(--gold)' : 'var(--border)' }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Titled Level Card (Never blank grey circles!) */}
              <button
                type="button"
                data-testid={`road-level-card-${lvl.id}`}
                disabled={!unlocked || isUnderConstruction}
                onClick={() => unlocked && !isUnderConstruction && onLaunchLevel(lvl, nextStage)}
                className={`flex-1 min-w-0 tb-card-elevated rounded-3xl p-5 text-start space-y-3 tb-pressable ${
                  unlocked && !isUnderConstruction ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'
                }`}
                style={{
                  borderColor: isCurrent
                    ? 'var(--accent)'
                    : isCompleted
                      ? 'var(--gold)'
                      : 'var(--border)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-black"
                      style={{
                        backgroundColor: isCurrent ? 'var(--accent)' : 'var(--surface-2)',
                        color: isCurrent ? 'var(--accent-ink)' : 'var(--accent)',
                      }}
                    >
                      {lvl.cefr}
                    </span>
                    <span className="text-[11px] font-black" style={{ color: 'var(--ink-muted)' }}>
                      {isArabic ? `المستوى ${lvl.levelNumber}` : `Level ${lvl.levelNumber}`}
                    </span>
                    {isCurrent && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1"
                        style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                      >
                        <Sparkles size={11} />
                        {isArabic ? 'محطتك الحالية' : 'Active'}
                      </span>
                    )}
                    {isUnderConstruction && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-black"
                        style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                      >
                        {isArabic ? 'قيد التوسيع' : 'Under Expansion'}
                      </span>
                    )}
                  </div>

                  {isCompleted && (
                    <span className="text-xs font-black tabular-nums" style={{ color: 'var(--gold)' }}>
                      {'⭐'.repeat(rec.stars)} {rec.bestAccuracy}%
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-black leading-snug break-words" style={{ color: 'var(--ink)' }}>
                    {isArabic ? lvl.titleAr : lvl.titleEn}
                  </h3>
                  <p className="text-xs font-medium leading-relaxed mt-0.5 break-words" style={{ color: 'var(--ink-muted)' }}>
                    {isArabic ? lvl.subtitleAr : lvl.subtitleEn}
                  </p>
                </div>

                {/* 4-Stage Progress Indicators */}
                {!isUnderConstruction && (
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {STAGE_ORDER.map((sKey, sIdx) => {
                      const done = rec.completedStages.includes(sKey);
                      const labelsAr = ['١ تفكير', '٢ نمط', '٣ سياق', '٤ تحدي'];
                      const labelsEn = ['1 Model', '2 Drill', '3 Context', '4 Boss'];
                      return (
                        <div
                          key={sKey}
                          className="px-1.5 py-1 rounded-lg text-[10px] font-black text-center truncate border"
                          style={
                            done
                              ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                              : { backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink-muted)' }
                          }
                        >
                          {done ? '✓ ' : ''}
                          {isArabic ? labelsAr[sIdx] : labelsEn[sIdx]}
                        </div>
                      );
                    })}
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

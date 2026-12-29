import React, { useState, useEffect } from 'react';
import type { UserProfile } from '../types';
import { applyAgePreset, AgePresetKey } from '../features/age/presets';

export { AGE_PRESETS, applyAgePreset } from '../features/age/presets';
export type { AgePresetKey, AgePreset } from '../features/age/presets';

type LearnerTrack = NonNullable<UserProfile['learnerTrack']>;
type AgeBand = NonNullable<UserProfile['ageBand']>;

export interface AgeTrackSliderProps {
  value: LearnerTrack | null;
  ageBand: AgeBand | null;
  onChange: (track: LearnerTrack, ageBand: AgeBand | null, examSubTrack?: 'thanawiya_amma' | 'igcse_gcse' | 'american_diploma') => void;
  isArabic: boolean;
  examSubTrack?: 'thanawiya_amma' | 'igcse_gcse' | 'american_diploma' | null;
}

function getPresetKeyForStop(index: number): AgePresetKey {
  if (index === 1) return 'kids';
  if (index === 2 || index === 3) return 'teens';
  if (index === 4) return 'adults';
  return 'seniors';
}

const STOPS = [
  {
    index: 1,
    presetKey: 'kids' as AgePresetKey,
    track: 'kg_primary' as LearnerTrack,
    ageBand: '4-11' as AgeBand,
    emoji: '🧒',
    labelAr: 'طفل',
    labelEn: 'KG & Primary',
    hintAr: 'العيلة والألوان والحيوانات',
    hintEn: 'Family, colors, animals',
    fontScale: 1.15,
    fontLabelAr: 'كبير وواضح',
    audioAr: 'يشتغل تلقائي',
    audio: 'Auto-play ON',
    grammar: 'Zero terminology',
    ageRange: '(4-11)'
  },
  {
    index: 2,
    presetKey: 'teens' as AgePresetKey,
    track: 'prep_stage' as LearnerTrack,
    ageBand: '12-14' as AgeBand,
    emoji: '🎒',
    labelAr: 'إعدادي',
    labelEn: 'Prep',
    hintAr: 'بناء الجمل اليومية',
    hintEn: 'Sentence building',
    fontScale: 1.0,
    fontLabelAr: 'عادي ومريح',
    audioAr: 'اسمع عند الضغط',
    audio: 'Tap-to-hear',
    grammar: 'Minimal terms',
    ageRange: '(12-14)'
  },
  {
    index: 3,
    presetKey: 'teens' as AgePresetKey,
    track: 'thanawiya_igcse' as LearnerTrack,
    ageBand: '15-18' as AgeBand,
    emoji: '🎓',
    labelAr: 'ثانوي',
    labelEn: 'Thanawiya',
    hintAr: 'الروابط والتعبير الدقيق',
    hintEn: 'Connectors, aspect',
    fontScale: 1.0,
    fontLabelAr: 'عادي ومريح',
    audioAr: 'اسمع عند الضغط',
    audio: 'Tap-to-hear',
    grammar: 'Connectors, aspect',
    ageRange: '(15-18)'
  },
  {
    index: 4,
    presetKey: 'adults' as AgePresetKey,
    track: 'uni_career' as LearnerTrack,
    ageBand: '18-30' as AgeBand,
    emoji: '🚀',
    labelAr: 'جامعة وشغل',
    labelEn: 'Uni / Career',
    hintAr: 'الشغل والحياة اليومية',
    hintEn: 'Workplace, tech',
    fontScale: 1.0,
    fontLabelAr: 'عادي ومريح',
    audioAr: 'اسمع عند الضغط',
    audio: 'Tap-to-hear',
    grammar: 'Full terminology',
    ageRange: '(18-30)'
  },
  {
    index: 5,
    presetKey: 'seniors' as AgePresetKey,
    track: 'uni_career' as LearnerTrack,
    ageBand: '30+' as AgeBand,
    emoji: '🏛',
    labelAr: 'كبار وأسرة',
    labelEn: 'Adult / Parent',
    hintAr: 'السفر والحياة اليومية',
    hintEn: 'Career + travel',
    fontScale: 1.05,
    fontLabelAr: 'كبير ومريح للعين',
    audioAr: 'اسمع عند الضغط',
    audio: 'Tap-to-hear',
    grammar: 'Full terminology',
    ageRange: '(30+)'
  }
];

export function AgeTrackSlider({ value, ageBand, onChange, isArabic, examSubTrack }: AgeTrackSliderProps) {
  const indexFromTrack =
    value === 'kg_primary'
      ? 1
      : value === 'prep_stage'
        ? 2
        : value === 'thanawiya_igcse'
          ? 3
          : value === 'uni_career'
            ? 4
            : 5;
  const currentIndex = STOPS.find(s => s.ageBand === ageBand)?.index || indexFromTrack;
  const [sliderValue, setSliderValue] = useState<number>(currentIndex);
  const [subTrack, setSubTrack] = useState<'thanawiya_amma' | 'igcse_gcse' | 'american_diploma' | undefined>(examSubTrack || undefined);

  useEffect(() => {
    if (ageBand) {
      const stop = STOPS.find(s => s.ageBand === ageBand);
      if (stop) {
        setSliderValue(stop.index);
        applyAgePreset(stop.presetKey);
      }
    } else {
      setSliderValue(indexFromTrack);
    }
  }, [ageBand, indexFromTrack]);

  const selectedStop = STOPS[Math.max(0, Math.min(STOPS.length - 1, (sliderValue || 3) - 1))] || STOPS[2];

  const selectStop = (index: number) => {
    const validIndex = Math.max(1, Math.min(STOPS.length, Number.isFinite(index) ? index : 3));
    setSliderValue(validIndex);
    const stop = STOPS[validIndex - 1];
    if (stop) {
      applyAgePreset(stop.presetKey);
    }
  };

  const handlePointerUp = () => {
    if (selectedStop) {
      applyAgePreset(selectedStop.presetKey);
      onChange(selectedStop.track, selectedStop.ageBand, subTrack);
    }
  };

  const handleSubTrackChange = (newSubTrack: 'thanawiya_amma' | 'igcse_gcse' | 'american_diploma') => {
    setSubTrack(newSubTrack);
    if (selectedStop) {
      onChange(selectedStop.track, selectedStop.ageBand, newSubTrack);
    }
  };

  const handleSkip = () => {
    onChange('street_starter', null, undefined);
  };

  const fillPercentage = ((sliderValue - 1) / (STOPS.length - 1)) * 100;
  const fillStyle = isArabic
    ? { right: 0, width: `${fillPercentage}%`, left: 'auto' }
    : { left: 0, width: `${fillPercentage}%`, right: 'auto' };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center space-y-6 select-none" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="relative w-full px-4 mt-2">
        <div className="flex justify-between relative z-10 w-full mb-3">
          {STOPS.map((stop) => {
            const isSelected = stop.index === sliderValue;
            return (
              <div
                key={stop.index}
                onClick={() => {
                  selectStop(stop.index);
                  onChange(stop.track, stop.ageBand);
                }}
                className={`flex flex-col items-center justify-end cursor-pointer group min-w-[48px] transition-all
                  ${isSelected ? 'opacity-100 scale-110' : 'opacity-60 hover:opacity-100'}`}
                aria-label={`${stop.labelAr} ${stop.ageRange}`}
              >
                <span className="text-2xl mb-1 filter drop-shadow-md">{stop.emoji}</span>
                <span
                  className={`text-[11px] sm:text-xs font-extrabold whitespace-nowrap ${
                    isSelected ? 'text-amber-500 dark:text-amber-300' : ''
                  }`}
                  style={isSelected ? undefined : { color: 'var(--ink)' }}
                >
                  {isArabic ? stop.labelAr : stop.labelEn}
                </span>
                <span
                  className="text-[11px] font-mono font-semibold mt-0.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {stop.ageRange}
                </span>
              </div>
            );
          })}
        </div>

        <div className="relative min-h-[48px] h-12 w-full flex items-center overflow-visible">
          <div
            className="relative h-3 w-full rounded-full shadow-inner overflow-hidden"
            style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}
          >
            <div
              className="absolute top-0 bottom-0 bg-gradient-to-r from-teal-500 to-amber-500 rounded-full transition-all duration-200"
              style={fillStyle}
            />
          </div>
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={sliderValue}
            onChange={(e) => selectStop(parseInt(e.target.value, 10))}
            onPointerUp={handlePointerUp}
            onTouchEnd={handlePointerUp}
            className="absolute inset-0 w-full h-12 min-h-[48px] opacity-0 cursor-grab active:cursor-grabbing"
            aria-valuetext={`${selectedStop.labelAr} ${selectedStop.ageRange}`}
            style={{ direction: isArabic ? 'rtl' : 'ltr' }}
          />
        </div>
      </div>

      <div className="w-full bg-slate-900 border border-slate-600 rounded-2xl p-4 shadow-lg flex flex-col space-y-3 transition-all duration-300">
        <h4 className="text-sm font-black text-teal-200 flex items-center gap-2">
          <span>{selectedStop.emoji}</span>
          <span>{isArabic ? `نمط: ${selectedStop.labelAr}` : `Mode: ${selectedStop.labelEn}`}</span>
        </h4>
        <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm text-slate-100">
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-700">
            <span className="block text-slate-200 font-semibold mb-1">{isArabic ? 'حجم الخط' : 'Font Scale'}</span>
            <span className="font-bold text-white">{isArabic ? selectedStop.fontLabelAr : `${selectedStop.fontScale}x`}</span>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-700">
            <span className="block text-slate-200 font-semibold mb-1">{isArabic ? 'الصوت' : 'Audio'}</span>
            <span className="font-bold text-white">{isArabic ? selectedStop.audioAr : selectedStop.audio}</span>
          </div>
          <div className="col-span-2 bg-slate-950 p-2.5 rounded-xl border border-slate-700">
            <span className="block text-slate-200 font-semibold mb-1">{isArabic ? 'التركيز' : 'Focus'}</span>
            <span className="font-bold text-white">{isArabic ? selectedStop.hintAr : selectedStop.hintEn}</span>
          </div>
        </div>

        {selectedStop.track === 'thanawiya_igcse' && (
          <div className="mt-4 border-t border-stone-700/70 pt-4">
            <h5 className="text-sm font-bold text-stone-200 mb-2">{isArabic ? 'النظام التعليمي:' : 'Educational System:'}</h5>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSubTrackChange('thanawiya_amma')}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                  subTrack === 'thanawiya_amma'
                    ? 'bg-teal-900/40 border-teal-500/50 text-teal-300'
                    : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-stone-500'
                }`}
              >
                ثانوي عام
              </button>
              <button
                onClick={() => handleSubTrackChange('igcse_gcse')}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                  subTrack === 'igcse_gcse'
                    ? 'bg-teal-900/40 border-teal-500/50 text-teal-300'
                    : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-stone-500'
                }`}
              >
                IGCSE
              </button>
              <button
                onClick={() => handleSubTrackChange('american_diploma')}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                  subTrack === 'american_diploma'
                    ? 'bg-teal-900/40 border-teal-500/50 text-teal-300'
                    : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-stone-500'
                }`}
              >
                American Diploma
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import { BookMarked, Scale, Sparkles } from 'lucide-react';
import { QUICK_IRAB_KEYS, SARF_ROOT_PRESETS } from '../data';
import { CASE_STYLE_MAP, generateSarfForms, parseCustomArabicRoot } from '../nahwEngine';

export function SarfCheatSheetSandbox() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(SARF_ROOT_PRESETS[0].id);
  const [customInput, setCustomInput] = useState('');

  const activePreset = useMemo(
    () => SARF_ROOT_PRESETS.find((r) => r.id === selectedPresetId) ?? SARF_ROOT_PRESETS[0],
    [selectedPresetId]
  );

  const customLetters = useMemo(() => parseCustomArabicRoot(customInput), [customInput]);

  const activeLetters = customLetters ?? activePreset.letters;
  const isCustomMode = customLetters !== null;

  const derivatives = useMemo(
    () =>
      isCustomMode
        ? generateSarfForms(activeLetters)
        : generateSarfForms(activePreset.letters, {
            presentMiddleVowel: activePreset.presentMiddleVowel,
            makanMiddleVowel: activePreset.makanMiddleVowel,
            famousNoun: activePreset.famousNoun,
            famousNounPattern: activePreset.famousNounPattern,
            famousNounMeaning: activePreset.famousNounMeaning,
          }),
    [activeLetters, activePreset, isCustomMode]
  );

  return (
    <div className="space-y-6" dir="rtl" lang="ar">
      {/* SECTION 1: Interactive Sarf Root-Pattern Explorer */}
      <section className="rounded-3xl border border-amber-400/25 bg-[#131C31] p-4 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-amber-500/20 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
              <Scale size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#F8FAFC]">
                مختبر الميزان الصرفي التفاعلي
              </h2>
              <p className="text-xs font-semibold text-slate-300">
                اختر أي جذر ثلاثي وشوف إزاي اللغة العربية بتصنع منه ٦ كلمات في لحظة!
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
            الجذر: {activeLetters.join(' - ')}
          </span>
        </div>

        {/* Preset Root Chips */}
        <div className="flex flex-wrap gap-2">
          {SARF_ROOT_PRESETS.map((preset) => {
            const isSelected = !isCustomMode && preset.id === activePreset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCustomInput('');
                  setSelectedPresetId(preset.id);
                }}
                className={`min-h-[48px] rounded-2xl border px-3.5 py-2 text-sm font-black transition cursor-pointer ${
                  isSelected
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-2 ring-amber-400/40'
                    : 'border-slate-400/20 bg-[#0B1120] text-slate-200 hover:bg-[#1B2742]'
                }`}
              >
                <span className="block">{preset.letters.join(' - ')}</span>
                <span className="block text-[10px] font-semibold text-slate-400">
                  {preset.meaning}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom 3-Letter Root Input */}
        <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-3.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
          <label
            htmlFor="custom-sarf-root"
            className="text-xs font-extrabold text-slate-300 shrink-0"
          >
            أو جرّب جذر ثلاثي من عندك:
          </label>
          <input
            id="custom-sarf-root"
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="مثال: ش ر ب أو ح ف ظ"
            className="min-h-[48px] flex-1 rounded-xl border border-slate-400/25 bg-[#131C31] px-3.5 py-2 text-base font-bold text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            dir="rtl"
          />
          {customInput.trim().length > 0 && !customLetters && (
            <span className="text-xs font-bold text-amber-300">
              اكتب ٣ حروف عربية بالضبط (مثل: ش ر ب)
            </span>
          )}
        </div>

        {/* Generated Derivatives Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {derivatives.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-4 space-y-2 hover:border-amber-400/35 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-emerald-300">{item.label}</span>
                <span className="rounded-lg bg-[#1B2742] px-2.5 py-0.5 text-xs font-black text-amber-300">
                  {item.pattern}
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#F8FAFC] leading-relaxed">
                {item.word}
              </div>
              <p className="text-xs font-semibold text-slate-300 leading-relaxed break-words">
                {item.egyptianHint}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: 1-Glance Quick I'rab Keys Cheat Sheet */}
      <section className="rounded-3xl border border-slate-400/20 bg-[#131C31] p-4 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 flex items-center justify-center shrink-0">
            <BookMarked size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#F8FAFC]">
              مفاتيح الإعراب السريعة (ورقة الغش الحلال!)
            </h2>
            <p className="text-xs font-semibold text-slate-300">
              كل حالات الإعراب الأربعة وعلاماتها وأسئلتها السريعة في شاشة واحدة
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {QUICK_IRAB_KEYS.map((item) => {
            const style = CASE_STYLE_MAP[item.grammaticalCase];
            return (
              <div
                key={item.grammaticalCase}
                className={`rounded-2xl border p-4 space-y-3 bg-[#0B1120] ${style.borderClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-base font-black ${style.textClass}`}>{item.title}</span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${style.bgClass} ${style.borderClass} ${style.textClass}`}
                  >
                    الأصل: {item.originalSign}
                  </span>
                </div>

                <div className="text-xs font-semibold text-slate-300 leading-relaxed">
                  <span className="font-extrabold text-slate-100">العلامات الفرعية: </span>
                  {item.secondarySigns}
                </div>

                <div className="rounded-xl bg-[#131C31] p-3 text-xs font-bold text-amber-200 flex items-start gap-2">
                  <Sparkles size={15} className="text-amber-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed break-words">{item.egyptianQuestion}</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {item.topRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-lg border border-slate-400/15 bg-[#131C31] px-2 py-1 text-[11px] font-bold text-slate-200"
                    >
                      {role}
                    </span>
                  ))}
                </div>

                <div className="pt-1 border-t border-slate-400/15 text-sm font-black text-[#F8FAFC]">
                  {item.miniExample}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

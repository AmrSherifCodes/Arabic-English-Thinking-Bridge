// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Delete,
  DoorOpen,
  Hospital,
  Lock,
  LogOut,
  Phone,
  Pill,
  Receipt,
  Send,
  Signpost,
  Unlock,
  UserCheck,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ARABIC_NUMERALS,
  LITERACY_COACH_LINES,
  NAME_BUILDER_TILES,
  STREET_SIGNS,
} from '../data/literacyCurriculum';
import { speakCoach, speakTashkeel } from '../literacyAudio';
import type { LiteracyProgressState, StreetSignIconName } from '../types';
import { VoiceGuideBanner } from './VoiceGuideBanner';
import { FingerTracingCanvas } from './FingerTracingCanvas';

export interface Stage5DailyLifeProps {
  progress: LiteracyProgressState;
  onSaveName: (name: string) => void;
  onPracticeSign: (signId: string) => void;
  onCompleteStage: () => void;
}

function SignIcon({ name }: { name: StreetSignIconName }) {
  const props = { size: 28, strokeWidth: 2.2, className: 'shrink-0' };
  switch (name) {
    case 'pill':
      return <Pill {...props} />;
    case 'hospital':
      return <Hospital {...props} />;
    case 'door-open':
      return <DoorOpen {...props} />;
    case 'log-out':
      return <LogOut {...props} />;
    case 'unlock':
      return <Unlock {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'ban':
      return <Ban {...props} />;
    case 'receipt':
      return <Receipt {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'send':
      return <Send {...props} />;
    case 'x-circle':
      return <XCircle {...props} />;
  }
}

const ACCENT_STYLES = {
  emerald: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
  amber: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
  rose: 'bg-rose-500/15 border-rose-400/35 text-rose-300',
  sky: 'bg-sky-500/15 border-sky-400/35 text-sky-300',
} as const;

export const Stage5DailyLife: React.FC<Stage5DailyLifeProps> = ({
  progress,
  onSaveName,
  onPracticeSign,
  onCompleteStage,
}) => {
  const [subTab, setSubTab] = useState<'signs' | 'name'>('signs');
  const [draftName, setDraftName] = useState<string>(progress.savedName || '');

  const handleAddTile = (char: string) => {
    if (draftName.length >= 24) return;
    const next = draftName + char;
    setDraftName(next);
    onSaveName(next);
    void speakTashkeel(char);
  };

  const handleBackspace = () => {
    const next = draftName.slice(0, -1);
    setDraftName(next);
    onSaveName(next);
  };

  const handleClearName = () => {
    setDraftName('');
    onSaveName('');
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <VoiceGuideBanner text={LITERACY_COACH_LINES.stage5Intro} />

      {/* Sub-tabs: Street & Phone Signs vs Write Your Name */}
      <div className="grid grid-cols-2 gap-2.5 w-full">
        <button
          type="button"
          onClick={() => setSubTab('signs')}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            subTab === 'signs'
              ? 'bg-[#10B981] text-[#071318]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <Signpost size={20} className="shrink-0" />
          <span>الشارع والتليفون</span>
        </button>

        <button
          type="button"
          data-testid="literacy-tab-name"
          onClick={() => {
            setSubTab('name');
            void speakCoach('دوس على حروف اسمك بالترتيب، وبعدين اسمع اسمك وارسمه بإيدك!');
          }}
          className={`min-h-[56px] px-3 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition ${
            subTab === 'name'
              ? 'bg-[#F59E0B] text-[#0B1120]'
              : 'bg-[#131C31] border border-slate-400/20 text-[#CBD5E1]'
          }`}
        >
          <UserCheck size={20} className="shrink-0" />
          <span>اكتب اسمك</span>
        </button>
      </div>

      {subTab === 'signs' ? (
        <div className="flex flex-col gap-4">
          {/* Street & Phone Signs Grid */}
          <div className="grid grid-cols-2 gap-3">
            {STREET_SIGNS.map((sign) => {
              const practiced = progress.practicedSignIds.includes(sign.id);
              return (
                <button
                  key={sign.id}
                  type="button"
                  data-testid={`literacy-sign-${sign.id}`}
                  onClick={() => {
                    onPracticeSign(sign.id);
                    void speakTashkeel(sign.word, sign.audioUrl);
                  }}
                  className={`min-h-[124px] p-3.5 rounded-3xl bg-[#131C31] border flex flex-col items-center justify-center gap-2 text-center cursor-pointer active:scale-[0.97] transition relative ${
                    practiced
                      ? 'border-emerald-400/45'
                      : 'border-slate-400/20 hover:border-amber-400/35'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
                      ACCENT_STYLES[sign.accent]
                    }`}
                  >
                    <SignIcon name={sign.icon} />
                  </div>
                  <div className="text-xl sm:text-2xl font-black text-[#F8FAFC] leading-tight">
                    {sign.word}
                  </div>
                  <div className="text-xs font-semibold text-[#94A3B8] leading-snug">
                    {sign.contextHint}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Arabic Numerals 0-9 */}
          <section className="w-full rounded-3xl bg-[#131C31] border border-amber-400/25 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-black text-[#F8FAFC]">الأرقام العربية (٠ – ٩)</h3>
              <span className="text-xs font-bold text-amber-300">للأرقام والفواتير</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {ARABIC_NUMERALS.map((num) => (
                <button
                  key={num.id}
                  type="button"
                  onClick={() => {
                    onPracticeSign(num.id);
                    void speakTashkeel(num.word, num.audioUrl);
                  }}
                  className="min-h-[68px] rounded-2xl bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition"
                >
                  <span className="text-2xl font-black text-[#F8FAFC] leading-none">
                    {num.arabicDigit}
                  </span>
                  <span className="text-[11px] font-bold text-amber-300 mt-1">
                    {num.westernDigit}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Name Display + Audio */}
          <section className="w-full rounded-3xl bg-[#131C31] border border-amber-400/30 p-4 flex flex-col gap-3">
            <div className="text-sm font-bold text-amber-300">اسمك بالعربي</div>
            <div
              data-testid="literacy-name-display"
              className="w-full min-h-[72px] rounded-2xl bg-[#0B1120] border border-slate-400/20 px-4 py-3 flex items-center justify-center text-3xl sm:text-4xl font-black text-[#F8FAFC] text-center break-words"
            >
              {draftName || 'دوس على الحروف تحت'}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={!draftName.trim()}
                onClick={() => void speakTashkeel(draftName)}
                className="min-h-[56px] px-4 rounded-2xl bg-[#10B981] disabled:opacity-40 text-[#071318] font-black text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
              >
                <Volume2 size={20} />
                <span>اسمع اسمك</span>
              </button>

              <button
                type="button"
                disabled={!draftName}
                onClick={handleBackspace}
                className="min-h-[56px] px-4 rounded-2xl bg-[#1B2742] disabled:opacity-40 border border-slate-400/25 text-[#F8FAFC] font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
              >
                <Delete size={20} />
                <span>امسح حرف</span>
              </button>
            </div>

            {/* Letter Tiles Keyboard */}
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 pt-1">
              {NAME_BUILDER_TILES.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => handleAddTile(ch)}
                  className="min-h-[48px] rounded-xl bg-[#1B2742] hover:bg-[#233254] border border-slate-400/20 text-[#F8FAFC] font-black text-xl flex items-center justify-center cursor-pointer active:scale-95 transition"
                >
                  {ch}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleAddTile(' ')}
                className="col-span-2 min-h-[48px] rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 font-bold text-sm flex items-center justify-center cursor-pointer active:scale-95 transition"
              >
                مسافة
              </button>
              <button
                type="button"
                onClick={handleClearName}
                className="col-span-2 min-h-[48px] rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 font-bold text-sm flex items-center justify-center cursor-pointer active:scale-95 transition"
              >
                مسح الكل
              </button>
            </div>
          </section>

          {/* Trace Your Own Name */}
          <FingerTracingCanvas
            guideText={draftName.trim() || 'اسمك'}
            title="اتمرّن على كتابة اسمك بإيدك"
            onPracticeComplete={() => {
              void speakCoach('عاش يا بطل! اسمك مكتوب زي الفل!');
            }}
            completeLabel="كتبت اسمي ✓"
          />
        </div>
      )}

      <button
        type="button"
        onClick={onCompleteStage}
        className="w-full min-h-[56px] px-6 rounded-2xl bg-[#F59E0B] hover:bg-[#e59208] text-[#0B1120] font-black text-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
      >
        <CheckCircle2 size={22} />
        <span>خلصت كلمات الشارع — كمّل لأول قراءة كاملة</span>
      </button>
    </div>
  );
};

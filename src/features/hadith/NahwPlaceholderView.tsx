// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, PenTool } from 'lucide-react';

export interface NahwPlaceholderViewProps {
  onBack: () => void;
  onOpenHadith: () => void;
  isArabic?: boolean;
}

export const NahwPlaceholderView: React.FC<NahwPlaceholderViewProps> = ({
  onBack,
  onOpenHadith,
  isArabic = true,
}) => {
  return (
    <div
      data-testid="nahw-placeholder-view"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#0B1120] text-[#F8FAFC] flex flex-col pt-safe pb-safe px-4"
    >
      <header className="w-full max-w-lg mx-auto py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label={isArabic ? 'رجوع' : 'Back'}
          className="min-h-[48px] px-4 rounded-2xl border border-slate-500/30 bg-[#131C31] text-sm font-black inline-flex items-center gap-2 cursor-pointer active:scale-95 transition"
        >
          {isArabic ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
          <span>{isArabic ? 'رجوع' : 'Back'}</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto flex flex-col items-center justify-center text-center gap-5 py-8">
        <div className="w-20 h-20 rounded-3xl bg-sky-500/15 border border-sky-400/40 text-sky-300 flex items-center justify-center">
          <PenTool size={38} />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-black bg-sky-500/15 text-sky-300 border border-sky-400/30">
            {isArabic ? 'قريباً · بدون إنترنت' : 'Coming Soon · Offline'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#F8FAFC]">
            {isArabic ? 'تعلّم النحو العربي' : 'Arabic Grammar (Nahw)'}
          </h1>
          <p className="text-sm sm:text-base font-bold text-slate-300 leading-relaxed">
            {isArabic
              ? 'نعمل الآن على بناء وحدة النحو العربي بأسلوب جسر التفكير التفاعلي (الإعراب، الجملة الاسمية والفعلية، وتطبيقات من القرآن والسنة).'
              : 'We are building an interactive Arabic Nahw module with step-by-step sentence analysis and offline drills.'}
          </p>
        </div>

        <div className="w-full flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenHadith}
            className="flex-1 min-h-[52px] px-4 rounded-2xl tb-btn-3d tb-btn-gold text-[#0B1120] font-black text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen size={18} />
            <span>{isArabic ? 'تصفح صحيح البخاري الآن' : 'Explore Sahih al-Bukhari'}</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="flex-1 min-h-[52px] px-4 rounded-2xl border border-slate-500/35 bg-[#131C31] text-[#F8FAFC] font-black text-sm cursor-pointer"
          >
            {isArabic ? 'العودة لبوابة البداية' : 'Back to Launch Gate'}
          </button>
        </div>
      </main>
    </div>
  );
};

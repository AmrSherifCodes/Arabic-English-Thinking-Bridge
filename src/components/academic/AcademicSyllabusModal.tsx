// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Award, BookOpen, Brain, FlaskConical, GraduationCap, Shield, X } from 'lucide-react';

export interface AcademicSyllabusModalProps {
  isOpen: boolean;
  isArabic: boolean;
  onClose: () => void;
}

export const AcademicSyllabusModal: React.FC<AcademicSyllabusModalProps> = ({
  isOpen,
  isArabic,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      data-testid="academic-syllabus-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'المنهج والاعتماد الأكاديمي' : 'Academic Syllabus & Methodology'}
      className="fixed inset-0 z-[210] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-5 sm:pt-safe sm:pb-safe"
      onClick={onClose}
    >
      <div
        className="tb-android-sheet w-full sm:max-w-2xl max-h-[88dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-t-3xl sm:rounded-3xl border-t sm:border p-5 sm:p-6 pb-safe space-y-4 shadow-2xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tb-sheet-handle sm:hidden -mt-1 mb-1" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <Award size={20} style={{ color: 'var(--gold)' }} />
            <h2 className="text-base sm:text-lg font-black">
              {isArabic ? 'المنهج والاعتماد الأكاديمي — Thinking Bridge v16.0.0' : 'Academic Syllabus & Cognitive Methodology'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
          <div className="p-4 rounded-2xl border space-y-1.5" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <h3 className="font-black flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <Brain size={16} />
              <span>{isArabic ? '١. المنهجية المعرفية للغات (Pre-A0 ➔ C1+)' : '1. Cognitive Contrastive Pedagogy (CEFR Pre-A0 to C1+)'}</span>
            </h3>
            <p style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'بدلاً من الحفظ الأعمى، يعالج محرك الدوران الرباعي التداخل اللغوي (L1 Transfer) بين العربية واللغة الهدف عبر ٤ مراحل حتمية: كشف النموذج الذهني، البطاقات وبناء النمط، السياق الحواري الحي، وبوابة الاسترجاع بتقدير النجوم.'
                : 'Targets Arabic-to-Target L1 structural transfer across 4 deterministic stages: Mental Model Contrast, Micro-Pattern Drills, Living Context Dialogue, and Active Recall Star Grading.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl border space-y-1.5" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <h3 className="font-black flex items-center gap-1.5" style={{ color: 'var(--gold)' }}>
              <BookOpen size={16} />
              <span>{isArabic ? '٢. معيار مصحف المدينة (٦٠٤ صفحات) والنحو والحديث' : '2. 604-Page Madani Mushaf, Nahw & Hadith Standards'}</span>
            </h3>
            <p style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'ترقيم صفحات مطابق لمصحف المدينة المنورة (١–٦٠٤) مع خريطة تظليل للحفظ، حلقة المقرئ الحتمية (سماعان + فجوة صامتة + تأكيد)، قناع استرجاع مكاني، و١٠ مستويات نحو وصرف وصحيح البخاري كاملاً دون إنترنت.'
                : 'Exact 1:1 604-page Madani pagination with spatial Hifz masking, deterministic Muqri audio loop, 10-level Arabic Grammar (Nahw), and offline Sahih al-Bukhari explorer.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl border space-y-1.5" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <h3 className="font-black flex items-center gap-1.5" style={{ color: 'var(--fever)' }}>
              <FlaskConical size={16} />
              <span>{isArabic ? '٣. رفيق كلية العلوم — الكيمياء العضوية والبيئية (علوم+)' : '3. Faculty of Science Buddy — Organic & Environmental Chemistry'}</span>
            </h3>
            <p style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? '١٤ عائلة عضوية بتراكيب SVG ومفكك تسمية IUPAC وميكانيكيات SN1/SN2/E1/E2/EAS، محاور كيمياء المياه والغلاف الجوي والتربة والـ Buffers، مفكك الجذور اللاتينية واليونانية، وحاسبات معملية دقيقة للمولارية والـ ppm والـ pH وبير-لامبرت.'
                : 'Covers 14 Organic families with IUPAC decoders and mechanisms, Environmental Chemistry (Water/Air/Soil/Buffers), Greek/Latin Root-Breaker, and deterministic Molarity, Dilution, ppm, pH, and Beer-Lambert calculators.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl border space-y-1.5" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <h3 className="font-black flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <GraduationCap size={16} />
              <span>{isArabic ? '٤. محو الأمية للكبار + كي جي (٤–٦ سنوات)' : '4. Dignified Adult Literacy + Kindergarten Phonics'}</span>
            </h3>
            <p style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'فصل كامل ومحترم بين مسار الكبار العملي (لافتات الشوارع، ملصقات الأدوية، النماذج الرسمية، والكتابة) وركن كي جي الصوتي التفاعلي لتتبّع الحروف العربية والإنجليزية.'
                : 'Respectful separation between practical Adult Literacy (signs, medicine labels, forms) and calm voice-guided Kindergarten tracing & phonics.'}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl border flex items-start gap-2" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
            <Shield size={18} style={{ color: 'var(--accent)' }} className="shrink-0 mt-0.5" />
            <div className="text-xs font-bold">
              <span className="font-black block">
                {isArabic
                  ? 'إعداد وتطوير: عمرو شريف عبدالعال — كلية العلوم، الكيمياء وعلوم البيئة، جامعة الإسكندرية'
                  : 'Created by Amr Sherif Abdelaal — Chemistry & Environmental Sciences, Alexandria University'}
              </span>
              <span style={{ color: 'var(--ink-muted)' }}>
                {isArabic
                  ? '١٠٠٪ مجاني ومفتوح المصدر (AGPL-3.0 + CC BY-NC-SA 4.0) · يعمل بدون إنترنت.'
                  : '100% Free & Open Source (AGPL-3.0 + CC BY-NC-SA 4.0) · Offline-First.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

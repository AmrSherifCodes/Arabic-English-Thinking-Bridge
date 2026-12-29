// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Lock, Shield, Sparkles } from 'lucide-react';
import { ParentGateLink } from '../components/ParentGateLink';
import { APP_VERSION_LABEL } from '../config/releaseFlags';

const OFFICIAL_PRIVACY_POLICY_URL = 'https://tb-eg.vercel.app/privacy';

export interface PrivacyPolicyViewProps {
  onBack: () => void;
  isArabic?: boolean;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({
  onBack,
  isArabic = true,
}) => {
  return (
    <div
      data-testid="privacy-policy-page"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip flex flex-col pt-safe pb-safe"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-md px-4 py-3"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={isArabic ? 'رجوع' : 'Back'}
            className="min-h-[48px] min-w-[48px] rounded-2xl border flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
          </button>
          <div>
            <h1 className="text-base sm:text-lg font-black">
              {isArabic ? `سياسة الخصوصية — جسر التفكير ${APP_VERSION_LABEL}` : `Privacy Policy — Thinking Bridge ${APP_VERSION_LABEL}`}
            </h1>
            <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? '١٠٠٪ محلي على جهازك · صفر تتبع · صفر إعلانات' : '100% On-Device · Zero Tracking · Zero Ads'}
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-6 space-y-5">
        <section className="tb-card-elevated rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-black" style={{ color: 'var(--accent)' }}>
            <Shield size={20} />
            <span>{isArabic ? 'الالتزام الكامل بالخصوصية (Privacy by Default)' : 'Privacy by Default Guarantee'}</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? 'صُمم تطبيق جسر التفكير (Thinking Bridge — com.amrsherif.thinkingbridge) ليعمل بالكامل على جهازك بدون الحاجة إلى حسابات إجبارية أو خوادم تتبع. نحن لا نجمع أو نبيع أو نشارك أي بيانات شخصية.'
              : 'Thinking Bridge (com.amrsherif.thinkingbridge) is engineered to run locally on your device without mandatory accounts or analytics servers. We never collect, sell, or share personal data.'}
          </p>
          <ParentGateLink
            href={OFFICIAL_PRIVACY_POLICY_URL}
            isArabic={isArabic}
            hideInPlayStore={false}
            data-testid="privacy-policy-online-link"
            className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border font-bold text-xs flex items-center justify-between gap-2 transition hover:opacity-90"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
          >
            <span className="truncate">
              {isArabic ? 'النسخة الرسمية على الويب' : 'Official Web Privacy Policy'}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 font-mono text-[11px]" dir="ltr" style={{ color: 'var(--accent)' }}>
              tb-eg.vercel.app/privacy
              <ExternalLink size={14} />
            </span>
          </ParentGateLink>
        </section>

        <section className="tb-card-elevated rounded-3xl p-5 space-y-3">
          <h2 className="text-base font-black flex items-center gap-2" style={{ color: 'var(--accent)' }}>
            <CheckCircle2 size={18} />
            <span>{isArabic ? 'ما الذي لا نجمعه أو نستخدمه أبداً:' : 'Zero Invasive Permissions or Uploads:'}</span>
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            <li>• {isArabic ? 'تخزين محلي ١٠٠٪: تقدم الدروس، خريطة حفظ القرآن الكريم، تقدم علوم+، وأهدافك اليومية تُحفظ محلياً في IndexedDB و localStorage على جهازك فقط.' : '100% Local Storage: Lesson stars, Mushaf highlights, Science+ progress, and daily goals remain strictly in local IndexedDB/localStorage.'}</li>
            <li>• {isArabic ? 'الميزات الاختيارية عبر الإنترنت: تحميل تلاوات القرآن الكريم، الترجمة/المدرب الذكي الاختياري، والنسخ الاحتياطي أو تقارير الأخطاء لا ترسل أي بيانات إلا عند استخدامك الصريح لها. لا يطلب التطبيق أذونات الكاميرا أو الموقع الجغرافي أبداً، ويُطلب الميكروفون فقط عند بدء تدريب النطق.' : 'Optional Online Features & Permissions: Core learning is 100% offline. Optional Quran audio streaming/downloads, optional online translation/AI coach, and user-submitted feedback/backups connect only when explicitly triggered. Camera and location are never requested; microphone is optional only for speaking practice.'}</li>
            <li>• {isArabic ? 'صفر حزم إعلانية أو تتبع: لا يحتوي التطبيق على Google Analytics أو Facebook SDK أو أي شبكات إعلانية.' : 'Zero Third-Party Ad/Tracking SDKs: No advertising identifiers, analytics trackers, or tracking pixels.'}</li>
            <li>• {isArabic ? 'الامتثال لسياسة العائلات للأطفال (Families Policy): عند اختيار ملف طفل (كي جي / تحت ١٣ سنة)، يتم إخفاء محتوى القصص غير المناسب للأطفال ولوحات الصدارة تلقائياً، وحماية الروابط الخارجية ببوابة ولي أمر.' : 'Google Play Families Policy Compliance: Selecting the child/KG profile automatically disables leaderboard sync, age-gates mature story scenarios, and guards external links behind a parent check.'}</li>
          </ul>
        </section>

        <section className="tb-card-elevated rounded-3xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-black" style={{ color: 'var(--gold)' }}>
            <Sparkles size={18} />
            <span>{isArabic ? 'المطوّر والاعتماد الأكاديمي' : 'Developer & Academic Credits'}</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {isArabic
              ? 'تطوير: عمرو شريف عبدالعال (Amr Sherif Abdelaal) — كلية العلوم، تخصص الكيمياء وعلوم البيئة، جامعة الإسكندرية.'
              : 'Developed by Amr Sherif Abdelaal — Chemistry & Environmental Sciences, Faculty of Science, Alexandria University.'}
          </p>
          <p className="text-xs font-bold flex items-center gap-1.5 pt-1" style={{ color: 'var(--accent)' }}>
            <Lock size={14} />
            <span dir="ltr">© 2026 Amr Sherif Abdelaal · AGPL-3.0-or-later & CC BY-NC-SA 4.0</span>
          </p>
        </section>
      </main>
    </div>
  );
};

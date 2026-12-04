// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { Shield, Lock, CheckCircle2, X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  isArabic?: boolean;
}

export function PrivacyPolicyModal({ isOpen, onClose, isArabic = true }: PrivacyPolicyModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 pt-safe pb-safe bg-black/75 backdrop-blur-md"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div
        className="w-full max-w-lg rounded-3xl border p-6 space-y-4 text-start max-h-[85dvh] overflow-y-auto shadow-2xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 font-black text-sm" style={{ color: 'var(--accent)' }}>
            <Shield size={18} />
            <span>{isArabic ? 'عن التطبيق والخصوصية والشروط' : 'About, Privacy & Terms'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full font-bold text-xs cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ink-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 text-xs leading-relaxed font-medium" style={{ color: 'var(--ink-muted)' }}>
          <p className="font-bold" style={{ color: 'var(--ink)' }}>
            {isArabic
              ? 'تطبيق جسر التفكير مصمم بالكامل بمبدأ الخصوصية أولاً (Privacy by Default). ١٠٠٪ محلي على جهازك بدون جمع بيانات أو كاميرا أو تتبع.'
              : 'Thinking Bridge is strictly Privacy-by-Default: 100% local-only storage, zero data collection, and zero camera or mic uploads.'}
          </p>

          <div className="space-y-2 p-3 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <h4 className="font-black flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <CheckCircle2 size={14} />
              <span>{isArabic ? 'الملخص الواضح:' : 'Plain Summary:'}</span>
            </h4>
            <ul className="list-disc list-inside space-y-1">
              <li>{isArabic ? 'لا يتطلب التطبيق رقم هاتف أو اسم حقيقي أو حساب سحابي.' : 'No real name, phone number, or mandatory account required.'}</li>
              <li>{isArabic ? 'جميع البيانات تحفظ محلياً (IndexedDB / localStorage) مع حق التصدير والحذف الفوري.' : 'All progress stays local on device with instant export & delete controls.'}</li>
              <li>{isArabic ? 'صفر أدوات تتبع إعلانية، صفر كاميرا، وصفر أذونات موقع جغرافي.' : 'Zero third-party ad/tracking SDKs, zero camera, and zero location permissions.'}</li>
              <li>{isArabic ? 'حماية مدمجة للأطفال (كي جي / تحت ١٣ سنة) وفق سياسات Google Play Families.' : 'Built-in child profile gating aligned with Google Play Families Policy.'}</li>
            </ul>
          </div>

          <div className="space-y-1.5 p-3 rounded-2xl border" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)' }}>
            <p className="font-black text-xs flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <Lock size={13} className="shrink-0" />
              <span>Amr Sherif Abdelaal · Chemistry & Environmental Sciences, Alexandria University</span>
            </p>
            <p className="text-[11px] leading-relaxed">
              {isArabic
                ? '© 2026 عمرو شريف عبدالعال — كلية العلوم (الكيمياء وعلوم البيئة)، جامعة الإسكندرية. البرمجيات مرخصة بـ AGPL-3.0-or-later والمحتوى التعليمي بـ CC BY-NC-SA 4.0.'
                : '© 2026 Amr Sherif Abdelaal — Chemistry & Environmental Sciences, Alexandria University. Code: AGPL-3.0-or-later; Content: CC BY-NC-SA 4.0.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

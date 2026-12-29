/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 *
 * Honor-system channel support card. Zero network calls, zero paywall, zero gating.
 */

import React from 'react';
import { Youtube } from 'lucide-react';
import { ParentGateLink } from '../../../components/ParentGateLink';
import { IS_PLAY_STORE_BUILD } from '../../../utils/distribution';

interface SupportCardProps {
  onEnableSupporterMode: () => void;
  onProceed: () => void;
}

export const SupportCard: React.FC<SupportCardProps> = ({
  onEnableSupporterMode,
  onProceed,
}) => {
  return (
    <div
      dir="rtl"
      className="w-full max-w-lg border rounded-3xl p-6 shadow-md font-arabic flex flex-col gap-5 text-right"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--ink)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
        <span
          className="text-xs px-2.5 py-1 rounded-full font-black border shrink-0"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          مجاني بالكامل
        </span>
        <h3 className="text-lg font-black" style={{ color: 'var(--ink)' }}>
          اختبار المستوى مجاني ١٠٠٪
        </h3>
      </div>

      {/* Body text */}
      <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
        بدون حساب، بدون اشتراك إجباري، بدون تتبع.
        {!IS_PLAY_STORE_BUILD && (
          <>
            <br />
            لو حابب تدعم القناة، اشترك في{' '}
            <ParentGateLink
              href="https://www.youtube.com/@SciAmrSherif"
              isArabic={true}
              className="inline-flex items-center gap-1 underline font-bold"
              style={{ color: 'var(--accent)' }}
            >
              <Youtube className="w-4 h-4 inline" /> @SciAmrSherif
            </ParentGateLink>{' '}
            على يوتيوب.
          </>
        )}
        <br />
        Supporter Mode يضيف كارت نتيجة مذهّب فقط — المحتوى والأسئلة واحد للكل.
      </p>

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 mt-1">
        <button
          type="button"
          onClick={() => {
            onEnableSupporterMode();
            onProceed();
          }}
          className="w-full min-h-[52px] py-3 px-4 rounded-2xl font-black text-base shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
          }}
        >
          ✅ اشتركت — فعّل Supporter Mode
        </button>

        <button
          type="button"
          onClick={onProceed}
          className="w-full min-h-[48px] py-3 px-4 rounded-2xl border font-bold text-sm transition-all cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          متابعة مباشرة للاختبار
        </button>
      </div>
    </div>
  );
};

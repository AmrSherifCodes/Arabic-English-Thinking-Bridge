// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

interface LanguageFlagProps {
  code: string;
  size?: number;
  className?: string;
  showCodePill?: boolean;
}

interface LangBadgeMeta {
  ar: string;
  en: string;
  bg: string;
  border: string;
  color: string;
  stripes?: [string, string, string];
}

const LANG_BADGE_MAP: Record<string, LangBadgeMeta> = {
  en: { ar: 'إنجليزي', en: 'EN', bg: '#EEF2FF', border: '#C7D2FE', color: '#3730A3', stripes: ['#1D4ED8', '#FFFFFF', '#DC2626'] },
  de: { ar: 'ألماني', en: 'DE', bg: '#FEF3C7', border: '#FDE68A', color: '#92400E', stripes: ['#1C1917', '#DC2626', '#EAB308'] },
  tr: { ar: 'تركي', en: 'TR', bg: '#FEE2E2', border: '#FECACA', color: '#991B1B', stripes: ['#DC2626', '#DC2626', '#FFFFFF'] },
  fr: { ar: 'فرنسي', en: 'FR', bg: '#EFF6FF', border: '#BFDBFE', color: '#1E40AF', stripes: ['#1D4ED8', '#FFFFFF', '#DC2626'] },
  es: { ar: 'إسباني', en: 'ES', bg: '#FEF3C7', border: '#FCD34D', color: '#9A3412', stripes: ['#DC2626', '#FACC15', '#DC2626'] },
  it: { ar: 'إيطالي', en: 'IT', bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46', stripes: ['#15803D', '#FFFFFF', '#DC2626'] },
  pt: { ar: 'برتغالي', en: 'PT', bg: '#ECFDF5', border: '#6EE7B7', color: '#065F46', stripes: ['#15803D', '#FACC15', '#1D4ED8'] },
  ja: { ar: 'ياباني', en: 'JA', bg: '#FFF1F2', border: '#FECDD3', color: '#9F1239', stripes: ['#FFFFFF', '#DC2626', '#FFFFFF'] },
  zh: { ar: 'صيني', en: 'ZH', bg: '#FEF2F2', border: '#FECACA', color: '#991B1B', stripes: ['#DC2626', '#FACC15', '#DC2626'] },
  ko: { ar: 'كوري', en: 'KO', bg: '#EFF6FF', border: '#BFDBFE', color: '#1E3A8A', stripes: ['#FFFFFF', '#DC2626', '#1D4ED8'] },
  ru: { ar: 'روسي', en: 'RU', bg: '#F0F9FF', border: '#BAE6FD', color: '#075985', stripes: ['#FFFFFF', '#2563EB', '#DC2626'] },
  el: { ar: 'يوناني', en: 'EL', bg: '#F0F9FF', border: '#BAE6FD', color: '#0369A1', stripes: ['#0284C7', '#FFFFFF', '#0284C7'] },
  hi: { ar: 'هندي', en: 'HI', bg: '#FFF7ED', border: '#FED7AA', color: '#9A3412', stripes: ['#EA580C', '#FFFFFF', '#16A34A'] },
  ar: { ar: 'عربي', en: 'AR', bg: '#ECFDF5', border: '#A7F3D0', color: '#14532D', stripes: ['#DC2626', '#FFFFFF', '#1C1917'] },
  arz: { ar: 'مصري', en: 'EG', bg: '#FEF2F2', border: '#FECACA', color: '#7F1D1D', stripes: ['#DC2626', '#FFFFFF', '#1C1917'] },
  'ar-eg': { ar: 'مصري', en: 'EG', bg: '#FEF2F2', border: '#FECACA', color: '#7F1D1D', stripes: ['#DC2626', '#FFFFFF', '#1C1917'] },
  egyptian: { ar: 'مصري', en: 'EG', bg: '#FEF2F2', border: '#FECACA', color: '#7F1D1D', stripes: ['#DC2626', '#FFFFFF', '#1C1917'] },
  apc: { ar: 'شامي', en: 'SH', bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46', stripes: ['#DC2626', '#FFFFFF', '#15803D'] },
  afb: { ar: 'خليجي', en: 'KH', bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46', stripes: ['#15803D', '#15803D', '#FFFFFF'] },
  ary: { ar: 'مغربي', en: 'MA', bg: '#FEF2F2', border: '#FECACA', color: '#991B1B', stripes: ['#B91C1C', '#15803D', '#B91C1C'] },
  msa: { ar: 'فصحى', en: 'MSA', bg: '#F5F5F4', border: '#D6D3D1', color: '#292524', stripes: ['#2F6F4E', '#FFFDF8', '#C2572A'] },
  he: { ar: 'عبري', en: 'HE', bg: '#F0F9FF', border: '#BAE6FD', color: '#0C4A6E', stripes: ['#2F6F4E', '#FFFFFF', '#1C1917'] },
};

/**
 * 100% offline-safe crisp SVG + Arabic label language badge.
 * Eliminates raw Windows "SA"/"GB" flag emoji fallbacks and external flagcdn dependencies.
 */
export function LanguageFlag({ code, size = 20, className = '', showCodePill = false }: LanguageFlagProps) {
  const cleanCode = (code || 'ar').toLowerCase();
  const meta = LANG_BADGE_MAP[cleanCode] || {
    ar: cleanCode.toUpperCase(),
    en: cleanCode.slice(0, 2).toUpperCase(),
    bg: 'var(--surface-2)',
    border: 'var(--border)',
    color: 'var(--ink)',
    stripes: ['#C2572A', '#FFFDF8', '#2F6F4E'] as [string, string, string],
  };

  const w = Math.max(18, Math.round(size * 1.25));
  const h = Math.max(14, Math.round(size * 0.85));
  const [c1, c2, c3] = meta.stripes || ['#C2572A', '#FFFDF8', '#2F6F4E'];

  return (
    <span
      className={`inline-flex items-center gap-1.5 shrink-0 select-none ${className}`}
      aria-label={meta.ar}
    >
      <svg
        width={w}
        height={h}
        viewBox="0 0 24 16"
        className="rounded-[4px] shrink-0 border"
        style={{ borderColor: 'rgba(28, 25, 23, 0.16)' }}
        aria-hidden="true"
      >
        <rect x="0" y="0" width="24" height="5.34" fill={c1} />
        <rect x="0" y="5.34" width="24" height="5.34" fill={c2} />
        <rect x="0" y="10.68" width="24" height="5.32" fill={c3} />
      </svg>
      {showCodePill && (
        <span
          className="text-[11px] font-black px-1.5 py-0.5 rounded-md border leading-none"
          style={{
            backgroundColor: meta.bg,
            borderColor: meta.border,
            color: meta.color,
          }}
        >
          {meta.ar}
        </span>
      )}
    </span>
  );
}

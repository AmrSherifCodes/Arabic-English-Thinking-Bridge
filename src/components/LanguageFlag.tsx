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
}

const LANG_BADGE_MAP: Record<string, LangBadgeMeta> = {
  en: { ar: 'إنجليزي', en: 'EN', bg: '#EEF2FF', border: '#C7D2FE', color: '#3730A3' },
  de: { ar: 'ألماني', en: 'DE', bg: '#FEF3C7', border: '#FDE68A', color: '#92400E' },
  tr: { ar: 'تركي', en: 'TR', bg: '#FEE2E2', border: '#FECACA', color: '#991B1B' },
  fr: { ar: 'فرنسي', en: 'FR', bg: '#EFF6FF', border: '#BFDBFE', color: '#1E40AF' },
  es: { ar: 'إسباني', en: 'ES', bg: '#FEF3C7', border: '#FCD34D', color: '#9A3412' },
  it: { ar: 'إيطالي', en: 'IT', bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46' },
  pt: { ar: 'برتغالي', en: 'PT', bg: '#ECFDF5', border: '#6EE7B7', color: '#065F46' },
  ja: { ar: 'ياباني', en: 'JA', bg: '#FFF1F2', border: '#FECDD3', color: '#9F1239' },
  zh: { ar: 'صيني', en: 'ZH', bg: '#FEF2F2', border: '#FECACA', color: '#991B1B' },
  ko: { ar: 'كوري', en: 'KO', bg: '#EFF6FF', border: '#BFDBFE', color: '#1E3A8A' },
  ru: { ar: 'روسي', en: 'RU', bg: '#F0F9FF', border: '#BAE6FD', color: '#075985' },
  el: { ar: 'يوناني', en: 'EL', bg: '#F0F9FF', border: '#BAE6FD', color: '#0369A1' },
  hi: { ar: 'هندي', en: 'HI', bg: '#FFF7ED', border: '#FED7AA', color: '#9A3412' },
  nl: { ar: 'هولندي', en: 'NL', bg: '#EFF6FF', border: '#BFDBFE', color: '#1E40AF' },
  ar: { ar: 'عربي', en: 'AR', bg: '#FEF2F2', border: '#FECACA', color: '#7F1D1D' },
  arz: { ar: 'مصري', en: 'EG', bg: '#FEF2F2', border: '#FECACA', color: '#7F1D1D' },
  'ar-eg': { ar: 'مصري', en: 'EG', bg: '#FEF2F2', border: '#FECACA', color: '#7F1D1D' },
  egyptian: { ar: 'مصري', en: 'EG', bg: '#FEF2F2', border: '#FECACA', color: '#7F1D1D' },
  apc: { ar: 'شامي', en: 'SH', bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46' },
  afb: { ar: 'خليجي', en: 'KH', bg: '#ECFDF5', border: '#A7F3D0', color: '#065F46' },
  ary: { ar: 'مغربي', en: 'MA', bg: '#FEF2F2', border: '#FECACA', color: '#991B1B' },
  msa: { ar: 'فصحى', en: 'MSA', bg: '#F5F5F4', border: '#D6D3D1', color: '#292524' },
  he: { ar: 'عبري', en: 'HE', bg: '#F0F9FF', border: '#BAE6FD', color: '#0C4A6E' },
};

function renderFlagArtwork(code: string) {
  switch (code) {
    // Egypt (used consistently for Arabic & Egyptian Arabic)
    case 'ar':
    case 'arz':
    case 'ar-eg':
    case 'egyptian':
    case 'msa':
      return (
        <>
          <rect x="0" y="0" width="24" height="5.34" fill="#CE1126" />
          <rect x="0" y="5.34" width="24" height="5.34" fill="#FFFFFF" />
          <rect x="0" y="10.68" width="24" height="5.32" fill="#111111" />
          {/* Golden Eagle of Saladin */}
          <path
            d="M12 6.1l0.6 0.6h0.8l-0.4 0.9 0.5 0.9-0.7 0.2-0.3 0.9h-1l-0.3-0.9-0.7-0.2 0.5-0.9-0.4-0.9h0.8z"
            fill="#C09300"
          />
        </>
      );

    // United Kingdom (Union Jack)
    case 'en':
    case 'en-gb':
    case 'en-us':
    case 'gb':
    case 'uk':
      return (
        <>
          <rect x="0" y="0" width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.6" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.6" />
        </>
      );

    // France (Vertical Blue - White - Red)
    case 'fr':
      return (
        <>
          <rect x="0" y="0" width="8" height="16" fill="#002395" />
          <rect x="8" y="0" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" y="0" width="8" height="16" fill="#ED2939" />
        </>
      );

    // Germany (Horizontal Black - Red - Gold)
    case 'de':
      return (
        <>
          <rect x="0" y="0" width="24" height="5.34" fill="#111111" />
          <rect x="0" y="5.34" width="24" height="5.34" fill="#DD0000" />
          <rect x="0" y="10.68" width="24" height="5.32" fill="#FFCE00" />
        </>
      );

    // Italy (Vertical Green - White - Red)
    case 'it':
      return (
        <>
          <rect x="0" y="0" width="8" height="16" fill="#009246" />
          <rect x="8" y="0" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" y="0" width="8" height="16" fill="#CE2B37" />
        </>
      );

    // Spain (Horizontal Red 25% - Yellow 50% - Red 25% + crest accent)
    case 'es':
      return (
        <>
          <rect x="0" y="0" width="24" height="4" fill="#AA151B" />
          <rect x="0" y="4" width="24" height="8" fill="#F1BF00" />
          <rect x="0" y="12" width="24" height="4" fill="#AA151B" />
          <rect x="5.4" y="6.2" width="2.8" height="3.6" rx="0.6" fill="#AA151B" />
          <rect x="6.1" y="6.9" width="1.4" height="1.5" fill="#F1BF00" />
        </>
      );

    // Turkey (Red field + white crescent & 5-point star)
    case 'tr':
      return (
        <>
          <rect x="0" y="0" width="24" height="16" fill="#E30A17" />
          <circle cx="9.6" cy="8" r="3.9" fill="#FFFFFF" />
          <circle cx="10.8" cy="8" r="3.1" fill="#E30A17" />
          <polygon
            points="15.2,6.2 15.7,7.5 17.1,7.5 16.0,8.3 16.4,9.6 15.2,8.8 14.0,9.6 14.4,8.3 13.3,7.5 14.7,7.5"
            fill="#FFFFFF"
          />
        </>
      );

    // Netherlands
    case 'nl':
      return (
        <>
          <rect x="0" y="0" width="24" height="5.34" fill="#AE1C28" />
          <rect x="0" y="5.34" width="24" height="5.34" fill="#FFFFFF" />
          <rect x="0" y="10.68" width="24" height="5.32" fill="#21468B" />
        </>
      );

    // Brazil / Portuguese
    case 'pt':
      return (
        <>
          <rect x="0" y="0" width="24" height="16" fill="#009B3A" />
          <polygon points="12,2.2 21,8 12,13.8 3,8" fill="#FEDF00" />
          <circle cx="12" cy="8" r="2.7" fill="#002776" />
        </>
      );

    // Japan
    case 'ja':
      return (
        <>
          <rect x="0" y="0" width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.2" fill="#BC002D" />
        </>
      );

    // China
    case 'zh':
      return (
        <>
          <rect x="0" y="0" width="24" height="16" fill="#DE2910" />
          <polygon
            points="5.5,3.2 6.1,5.0 8.0,5.0 6.5,6.1 7.0,7.9 5.5,6.8 4.0,7.9 4.5,6.1 3.0,5.0 4.9,5.0"
            fill="#FFDE00"
          />
        </>
      );

    // Russia
    case 'ru':
      return (
        <>
          <rect x="0" y="0" width="24" height="5.34" fill="#FFFFFF" />
          <rect x="0" y="5.34" width="24" height="5.34" fill="#0039A6" />
          <rect x="0" y="10.68" width="24" height="5.32" fill="#D52B1E" />
        </>
      );

    // Fallback: Egypt parchment tricolor
    default:
      return (
        <>
          <rect x="0" y="0" width="24" height="5.34" fill="#CE1126" />
          <rect x="0" y="5.34" width="24" height="5.34" fill="#FFFFFF" />
          <rect x="0" y="10.68" width="24" height="5.32" fill="#111111" />
        </>
      );
  }
}

/**
 * 100% offline-safe crisp inline SVG flag badge.
 * Eliminates broken CSS stripes, Windows emoji fallbacks, and external flag CDN requests.
 */
export function LanguageFlag({ code, size = 20, className = '', showCodePill = false }: LanguageFlagProps) {
  const cleanCode = (code || 'ar').toLowerCase();
  const meta = LANG_BADGE_MAP[cleanCode] || {
    ar: cleanCode.toUpperCase(),
    en: cleanCode.slice(0, 2).toUpperCase(),
    bg: 'var(--surface-2)',
    border: 'var(--border)',
    color: 'var(--ink)',
  };

  const w = Math.max(18, Math.round(size * 1.35));
  const h = Math.max(13, Math.round(size * 0.9));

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
        {renderFlagArtwork(cleanCode)}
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

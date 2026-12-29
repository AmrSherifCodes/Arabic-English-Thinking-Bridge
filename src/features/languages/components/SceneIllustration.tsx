// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo } from 'react';
import type { CognitiveLevelDefinition } from '../engine/types';

export type EditorialSceneKey =
  | 'travel'
  | 'cafe'
  | 'motion'
  | 'work'
  | 'home'
  | 'market'
  | 'study'
  | 'alexandria'
  | 'bridge';

const FALLBACK_SCENE_CYCLE: readonly EditorialSceneKey[] = [
  'alexandria',
  'cafe',
  'home',
  'work',
  'market',
  'travel',
  'study',
  'motion',
];

const SCENE_LABELS: Record<EditorialSceneKey, { ar: string; en: string }> = {
  travel: { ar: 'السفر والمطار', en: 'Travel & Airport' },
  cafe: { ar: 'المقهى والضيافة', en: 'Café & Food' },
  motion: { ar: 'الحركة والنشاط', en: 'Motion & Action' },
  work: { ar: 'العمل والمكتب', en: 'Work & Office' },
  home: { ar: 'البيت والعائلة', en: 'Home & Family' },
  market: { ar: 'السوق والتسوّق', en: 'Market & Shopping' },
  study: { ar: 'الدراسة والكتب', en: 'Study & Books' },
  alexandria: { ar: 'بحر الإسكندرية', en: 'Alexandria Sea' },
  bridge: { ar: 'جسر المحادثة', en: 'Thinking Bridge' },
};

const SCENE_KEYWORDS: ReadonlyArray<{ key: EditorialSceneKey; pattern: RegExp }> = [
  {
    key: 'travel',
    pattern: /airport|flight|travel|hotel|passport|ticket|train|station|taxi|trip|gate|سفر|مطار|فندق|تذكرة|رحلة|قطار/i,
  },
  {
    key: 'cafe',
    pattern: /caf[eé]|coffee|tea|food|restaurant|order|menu|drink|breakfast|dinner|lunch|eat|مقهى|قهوة|شاي|مطعم|طعام|أكل|فطار|غداء/i,
  },
  {
    key: 'motion',
    pattern: /run|walk|sport|gym|move|fast|action|verb|exercise|go|going|arrive|حركة|جري|رياضة|مشي|فعل|نشاط|طريق/i,
  },
  {
    key: 'work',
    pattern: /work|office|job|meeting|interview|boss|career|email|project|team|company|عمل|مكتب|وظيفة|اجتماع|مقابلة|شركة|مشروع/i,
  },
  {
    key: 'home',
    pattern: /home|family|house|room|mother|father|friend|morning|routine|daily|live|بيت|عائلة|أسرة|منزل|غرفة|صباح|يوم/i,
  },
  {
    key: 'market',
    pattern: /market|shop|buy|price|money|store|pay|discount|clothes|grocer|سوق|تسوق|شراء|سعر|محل|فلوس|بقالة/i,
  },
  {
    key: 'study',
    pattern: /study|book|school|university|exam|class|learn|read|write|teacher|student|library|دراسة|كتاب|مدرسة|جامعة|امتحان|قراءة|تعلم/i,
  },
  {
    key: 'alexandria',
    pattern: /alexandria|sea|beach|corniche|nile|cairo|egypt|weather|coast|sunset|إسكندرية|بحر|كورنيش|شاطئ|طقس|نيل|مصر/i,
  },
];

export function resolveSceneKeyForLevel(
  level: Pick<CognitiveLevelDefinition, 'levelNumber' | 'titleEn' | 'titleAr' | 'subtitleEn' | 'stage3'>
): EditorialSceneKey {
  const haystack = [
    level.stage3?.sceneTitleEn ?? '',
    level.stage3?.sceneSettingEn ?? '',
    level.stage3?.sceneTitleAr ?? '',
    level.titleEn ?? '',
    level.subtitleEn ?? '',
    level.titleAr ?? '',
  ].join(' ');

  for (const entry of SCENE_KEYWORDS) {
    if (entry.pattern.test(haystack)) {
      return entry.key;
    }
  }

  const idx = Math.max(0, (level.levelNumber || 1) - 1) % FALLBACK_SCENE_CYCLE.length;
  return FALLBACK_SCENE_CYCLE[idx] ?? 'bridge';
}

function renderSceneArtwork(scene: EditorialSceneKey): React.ReactNode {
  switch (scene) {
    case 'travel':
      return (
        <>
          <circle cx="196" cy="28" r="14" fill="var(--gold)" opacity="0.22" />
          <path d="M16 92 H224" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 92 V46 C24 34 36 26 52 26 C68 26 80 34 80 46 V92" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
          <path d="M36 92 V54 C36 46 43 40 52 40 C61 40 68 46 68 54 V92" fill="var(--accent-soft)" />
          <path d="M98 62 Q142 36 196 30" stroke="var(--accent)" strokeWidth="2" strokeDasharray="5 5" fill="none" />
          <path d="M174 26 L204 28 L184 42 L187 33 L174 26 Z" fill="var(--accent)" />
          <rect x="108" y="68" width="52" height="24" rx="5" fill="var(--surface)" stroke="var(--gold)" strokeWidth="1.8" />
          <path d="M124 68 V62 H144 V68" stroke="var(--gold)" strokeWidth="1.8" fill="none" />
          <line x1="118" y1="80" x2="150" y2="80" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case 'cafe':
      return (
        <>
          <path d="M20 26 L44 12 L68 26 L92 12 L116 26 L140 12 L164 26 L188 12 L212 26" stroke="var(--accent)" strokeWidth="2" fill="none" opacity="0.55" />
          <path d="M26 92 H214" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <path d="M104 42 C100 34 108 30 105 23" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M118 40 C114 32 122 28 119 21" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M88 50 H136 V70 C136 82 126 90 112 90 C98 90 88 82 88 70 Z" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.2" />
          <path d="M136 56 H144 C150 56 153 60 153 65 C153 70 150 74 144 74 H136" stroke="var(--accent)" strokeWidth="2.2" fill="none" />
          <ellipse cx="112" cy="92" rx="34" ry="4" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1.4" />
          <circle cx="176" cy="74" r="14" fill="var(--surface)" stroke="var(--fever)" strokeWidth="1.8" />
          <path d="M168 74 C172 68 180 68 184 74" stroke="var(--fever)" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="52" cy="78" r="10" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1.6" />
        </>
      );

    case 'motion':
      return (
        <>
          <path d="M18 86 Q120 68 222 86" stroke="var(--border)" strokeWidth="2" fill="none" />
          <path d="M24 96 Q120 78 216 96" stroke="var(--accent)" strokeWidth="2" strokeDasharray="8 6" fill="none" opacity="0.65" />
          <circle cx="184" cy="48" r="24" fill="var(--surface)" stroke="var(--fever)" strokeWidth="2" />
          <path d="M184 32 V48 L195 54" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M36 42 H88" stroke="var(--gold)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 54 H104" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M46 66 H94" stroke="var(--fever)" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          <path d="M112 36 L128 52 L112 68" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M128 36 L144 52 L128 68" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );

    case 'work':
      return (
        <>
          <path d="M20 92 H220" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <rect x="44" y="34" width="84" height="50" rx="8" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
          <rect x="52" y="42" width="68" height="32" rx="4" fill="var(--accent-soft)" />
          <rect x="60" y="58" width="10" height="12" rx="2" fill="var(--accent)" />
          <rect x="76" y="52" width="10" height="18" rx="2" fill="var(--fever)" />
          <rect x="92" y="46" width="10" height="24" rx="2" fill="var(--gold)" />
          <path d="M34 84 H138 L144 92 H28 Z" fill="var(--surface-2)" stroke="var(--border)" strokeWidth="1.6" />
          <rect x="156" y="42" width="48" height="50" rx="8" fill="var(--surface)" stroke="var(--gold)" strokeWidth="1.8" />
          <line x1="166" y1="54" x2="194" y2="54" stroke="var(--gold)" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="166" y1="65" x2="188" y2="65" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <line x1="166" y1="76" x2="192" y2="76" stroke="var(--fever)" strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case 'home':
      return (
        <>
          <circle cx="192" cy="30" r="13" fill="var(--gold)" opacity="0.28" />
          <path d="M22 92 H218" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <path d="M58 52 L116 20 L174 52" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="70" y="52" width="92" height="40" rx="4" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
          <path d="M104 92 V68 C104 61 110 58 116 58 C122 58 128 61 128 68 V92" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1.8" />
          <rect x="80" y="62" width="16" height="16" rx="3" fill="var(--fever-soft)" stroke="var(--fever)" strokeWidth="1.5" />
          <rect x="136" y="62" width="16" height="16" rx="3" fill="var(--fever-soft)" stroke="var(--fever)" strokeWidth="1.5" />
          <circle cx="44" cy="72" r="12" fill="var(--fever-soft)" stroke="var(--fever)" strokeWidth="1.6" />
          <line x1="44" y1="84" x2="44" y2="92" stroke="var(--fever)" strokeWidth="2" />
        </>
      );

    case 'market':
      return (
        <>
          <path d="M20 92 H220" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <path d="M38 38 H202 L194 56 H46 Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
          <line x1="76" y1="38" x2="74" y2="56" stroke="var(--accent)" strokeWidth="1.6" />
          <line x1="120" y1="38" x2="120" y2="56" stroke="var(--accent)" strokeWidth="1.6" />
          <line x1="164" y1="38" x2="166" y2="56" stroke="var(--accent)" strokeWidth="1.6" />
          <rect x="56" y="56" width="128" height="36" fill="var(--surface)" stroke="var(--border)" strokeWidth="1.8" />
          <rect x="74" y="66" width="28" height="26" rx="5" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1.8" />
          <path d="M82 66 V61 C82 58 94 58 94 61 V66" stroke="var(--gold)" strokeWidth="1.8" fill="none" />
          <circle cx="136" cy="78" r="10" fill="var(--fever-soft)" stroke="var(--fever)" strokeWidth="1.8" />
          <circle cx="160" cy="80" r="8" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.6" />
        </>
      );

    case 'study':
      return (
        <>
          <path d="M22 92 H218" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <rect x="42" y="70" width="96" height="20" rx="5" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
          <rect x="52" y="50" width="84" height="20" rx="5" fill="var(--fever-soft)" stroke="var(--fever)" strokeWidth="2" />
          <rect x="64" y="32" width="72" height="18" rx="5" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="2" />
          <path d="M112 32 V54 L118 49 L124 54 V32" fill="var(--accent)" />
          <path d="M168 92 V42 C168 30 180 24 192 28" stroke="var(--ink-muted)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M180 34 L204 34 L198 48 L186 48 Z" fill="var(--gold)" opacity="0.85" />
          <path d="M184 52 L174 72 H210 L200 52" fill="var(--gold)" opacity="0.14" />
        </>
      );

    case 'alexandria':
      return (
        <>
          <circle cx="182" cy="30" r="15" fill="var(--gold)" opacity="0.28" />
          <circle cx="182" cy="30" r="8" fill="var(--gold)" opacity="0.7" />
          <path d="M56 76 L64 36 H82 L90 76 Z" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
          <rect x="62" y="28" width="22" height="8" rx="2" fill="var(--accent)" />
          <path d="M73 16 L84 28 H62 Z" fill="var(--gold)" />
          <line x1="88" y1="24" x2="116" y2="18" stroke="var(--gold)" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
          <line x1="88" y1="30" x2="122" y2="30" stroke="var(--gold)" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
          <path d="M18 82 Q44 72 70 82 T122 82 T174 82 T222 82" stroke="var(--fever)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M24 94 Q50 86 76 94 T128 94 T180 94 T216 94" stroke="var(--accent)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.65" />
        </>
      );

    case 'bridge':
    default:
      return (
        <>
          <path d="M20 88 H220" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 88 Q120 26 204 88" stroke="var(--accent)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M60 88 Q120 48 180 88" fill="var(--accent-soft)" stroke="var(--gold)" strokeWidth="1.8" />
          <rect x="34" y="26" width="54" height="24" rx="10" fill="var(--surface)" stroke="var(--fever)" strokeWidth="1.8" />
          <rect x="152" y="26" width="54" height="24" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.8" />
          <line x1="94" y1="38" x2="146" y2="38" stroke="var(--gold)" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
        </>
      );
  }
}

export interface SceneIllustrationProps {
  level: Pick<CognitiveLevelDefinition, 'levelNumber' | 'titleEn' | 'titleAr' | 'subtitleEn' | 'stage3'>;
  isArabic: boolean;
  sceneOverride?: EditorialSceneKey;
  compact?: boolean;
  className?: string;
}

export const SceneIllustration: React.FC<SceneIllustrationProps> = ({
  level,
  isArabic,
  sceneOverride,
  compact = false,
  className = '',
}) => {
  const sceneKey = useMemo(
    () => sceneOverride ?? resolveSceneKeyForLevel(level),
    [level, sceneOverride]
  );
  const label = SCENE_LABELS[sceneKey];

  return (
    <div
      data-testid="scene-illustration"
      data-scene={sceneKey}
      className={`relative overflow-hidden rounded-2xl border ${compact ? 'h-[88px]' : 'h-[104px] sm:h-[112px]'} w-full ${className}`}
      style={{
        backgroundColor: 'var(--surface-2)',
        borderColor: 'var(--border)',
      }}
    >
      <svg
        viewBox="0 0 240 112"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full block"
        aria-hidden="true"
      >
        {/* Subtle editorial grid rule */}
        <rect x="0" y="0" width="240" height="112" fill="var(--surface-2)" />
        <circle cx="32" cy="22" r="26" fill="var(--accent-soft)" opacity="0.55" />
        {renderSceneArtwork(sceneKey)}
      </svg>

      <span
        className={`absolute top-2 ${isArabic ? 'right-2' : 'left-2'} px-2.5 py-0.5 rounded-full border text-[10px] font-black`}
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink)',
        }}
      >
        {isArabic ? label.ar : label.en}
      </span>
    </div>
  );
};

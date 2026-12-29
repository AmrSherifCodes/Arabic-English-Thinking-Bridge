// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';

/**
 * Matches inline Latin/English phrases, CEFR ranges (e.g. `(A0 → C1)`, `Pre-A0 -> C1`),
 * and slash-separated grammar chips (e.g. `(am / is / are)`) as a single atomic LTR run.
 */
const LATIN_RUN_RE =
  /(\(?[A-Za-z\u00C0-\u024F](?:[A-Za-z0-9\u00C0-\u024F/+'’.:,&→➔–-]|\s+(?=[A-Za-z0-9\u00C0-\u024F/→➔–-]))*\)?)/g;

/**
 * Wraps inline Latin/English phrases (including surrounding parentheses and arrows)
 * in `<bdi dir="ltr">` with `unicode-bidi: isolate` so RTL Arabic titles never flip
 * parentheses, slashes, or arrows across lines.
 */
export function renderBidiText(text: string): React.ReactNode {
  if (!text || !/[A-Za-z\u00C0-\u024F]/.test(text)) return text;
  const parts = text.split(LATIN_RUN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/[A-Za-z\u00C0-\u024F]/.test(part)) {
      return (
        <bdi
          key={idx}
          dir="ltr"
          className="inline px-[0.12em]"
          style={{ unicodeBidi: 'isolate' }}
        >
          {part}
        </bdi>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

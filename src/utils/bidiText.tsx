// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';

const LATIN_RUN_RE =
  /(\(?[A-Za-z\u00C0-\u024F](?:[A-Za-z0-9\u00C0-\u024F/+'’.:,&-]|\s+(?=[A-Za-z0-9\u00C0-\u024F]))*\)?)/g;

/**
 * Wraps inline Latin/English phrases (including surrounding parentheses) in
 * `<bdi dir="ltr">` so RTL Arabic titles never break parentheses across lines
 * or collapse surrounding spaces.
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

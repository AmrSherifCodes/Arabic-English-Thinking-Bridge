// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';

const LATIN_RUN_RE = /(\(?[A-Za-z][A-Za-z0-9\s/+'’.:,&-]*\)?)/g;

/**
 * Wraps inline Latin/English phrases (including surrounding parentheses) in
 * `<bdi dir="ltr">` so RTL Arabic titles never break parentheses across lines.
 */
export function renderBidiText(text: string): React.ReactNode {
  if (!text || !/[A-Za-z]/.test(text)) return text;
  const parts = text.split(LATIN_RUN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/[A-Za-z]/.test(part)) {
      return (
        <bdi key={idx} dir="ltr" className="inline-block">
          {part}
        </bdi>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

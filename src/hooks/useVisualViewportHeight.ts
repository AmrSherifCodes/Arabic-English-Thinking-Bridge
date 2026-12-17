// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useState } from 'react';

export interface VisualViewportState {
  height: number | null;
  isKeyboardOpen: boolean;
}

/**
 * Tracks `window.visualViewport.height` so full-screen modals shrink cleanly
 * above the Android/iOS soft keyboard without content bleeding above the header.
 */
export function useVisualViewportHeight(inputFocused = false): VisualViewportState {
  const [state, setState] = useState<VisualViewportState>(() => {
    if (typeof window === 'undefined') return { height: null, isKeyboardOpen: false };
    const vv = window.visualViewport;
    const h = vv ? Math.round(vv.height) : window.innerHeight;
    return {
      height: vv ? h : null,
      isKeyboardOpen: h <= 520 && inputFocused,
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const vv = window.visualViewport;
    let baselineHeight = Math.max(window.innerHeight, vv ? vv.height : window.innerHeight);

    const update = () => {
      const currentHeight = vv ? Math.round(vv.height) : window.innerHeight;
      if (currentHeight > baselineHeight) {
        baselineHeight = currentHeight;
      }
      const shrunk = baselineHeight - currentHeight > 120;
      const compactWithFocus = inputFocused && currentHeight <= 540;
      setState({
        height: currentHeight,
        isKeyboardOpen: shrunk || compactWithFocus,
      });
    };

    update();
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    window.addEventListener('resize', update);

    return () => {
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [inputFocused]);

  return state;
}

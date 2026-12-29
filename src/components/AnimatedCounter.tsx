// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useEffect, useRef, useState } from 'react';
import { formatLocaleDigits } from '../utils/numerals';
import { prefersReducedMotion } from '../utils/haptics';

interface AnimatedCounterProps {
  value: number;
  isArabic?: boolean;
  className?: string;
  durationMs?: number;
}

/**
 * Smoothly counts up numeric increments (XP / Coins) over 400ms ease-out
 * with a subtle 1.0 -> 1.12 -> 1.0 pop on increase. Respects prefers-reduced-motion.
 */
export function AnimatedCounter({
  value,
  isArabic = true,
  className = '',
  durationMs = 400,
}: AnimatedCounterProps) {
  const safeTarget = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  const [displayValue, setDisplayValue] = useState(safeTarget);
  const [popping, setPopping] = useState(false);
  const prevValueRef = useRef(safeTarget);

  useEffect(() => {
    const startValue = prevValueRef.current;
    prevValueRef.current = safeTarget;

    if (startValue === safeTarget) {
      setDisplayValue(safeTarget);
      return;
    }

    if (prefersReducedMotion() || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      setDisplayValue(safeTarget);
      return;
    }

    if (safeTarget > startValue) {
      setPopping(true);
    }

    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (safeTarget - startValue) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(safeTarget);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    const popTimer = window.setTimeout(() => setPopping(false), durationMs + 60);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(popTimer);
    };
  }, [safeTarget, durationMs]);

  return (
    <span
      className={`inline-block tabular-nums transition-transform duration-200 ${popping ? 'scale-[1.12]' : 'scale-100'} ${className}`}
      style={{ transitionTimingFunction: 'var(--ease-out)' }}
    >
      {formatLocaleDigits(displayValue, isArabic)}
    </span>
  );
}

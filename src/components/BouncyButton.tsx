// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type React from 'react';
import { haptics } from '../utils/haptics';

export interface BouncyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  disableHaptic?: boolean;
}

/**
 * Zero-JS-overhead tactile button using GPU-composited CSS transforms (`scale(0.97)` on active).
 */
export function BouncyButton({
  children,
  className = '',
  disabled,
  disableHaptic = false,
  onClick,
  ...props
}: BouncyButtonProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !disableHaptic) {
      haptics.tap();
    }
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <button
      type="button"
      {...props}
      disabled={disabled}
      onClick={handleClick}
      className={`min-h-[48px] min-w-[48px] transition-transform duration-75 ease-out ${
        disabled ? '' : 'active:scale-[0.97]'
      } ${className}`}
    >
      {children}
    </button>
  );
}

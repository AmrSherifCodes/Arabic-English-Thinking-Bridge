// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { haptics } from '../utils/haptics';

export interface BouncyButtonProps extends HTMLMotionProps<'button'> {
  disableHaptic?: boolean;
}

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
    <motion.button
      {...props}
      disabled={disabled}
      onClick={handleClick}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`min-h-[48px] min-w-[48px] ${className}`}
    >
      {children}
    </motion.button>
  );
}

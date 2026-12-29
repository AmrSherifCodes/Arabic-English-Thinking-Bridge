// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useId } from 'react';

export interface BridgeCoinIconProps {
  size?: number;
  className?: string;
  decorative?: boolean;
  label?: string;
}

/**
 * Custom metallic gold Bridge Coin emblem (scalable SVG).
 * Features a bevelled token-driven gold coin ring with a subtle architectural
 * bridge arch silhouette inside so the currency looks crisp across Android, iOS, and Web.
 */
export function BridgeCoinIcon({
  size = 18,
  className = '',
  decorative = true,
  label = 'Bridge Coin',
}: BridgeCoinIconProps) {
  const uid = useId().replace(/:/g, '');
  const rimGradId = `tb-coin-rim-${uid}`;
  const faceGradId = `tb-coin-face-${uid}`;
  const shineGradId = `tb-coin-shine-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block shrink-0 align-middle ${className}`}
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
    >
      <defs>
        <linearGradient id={rimGradId} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--gold-glow, #F4C675)" />
          <stop offset="52%" stopColor="var(--gold, #B45309)" />
          <stop offset="100%" stopColor="var(--gold, #9A4407)" />
        </linearGradient>
        <linearGradient id={faceGradId} x1="5" y1="4" x2="19" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--gold-glow, #F4C675)" stopOpacity="0.95" />
          <stop offset="55%" stopColor="var(--gold, #B45309)" stopOpacity="0.98" />
          <stop offset="100%" stopColor="var(--gold, #9A4407)" />
        </linearGradient>
        <linearGradient id={shineGradId} x1="5" y1="4" x2="14" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer bevelled gold coin body */}
      <circle cx="12" cy="12" r="10.75" fill={`url(#${rimGradId})`} />
      {/* Inner recessed coin face */}
      <circle
        cx="12"
        cy="12"
        r="8.6"
        fill={`url(#${faceGradId})`}
        stroke="var(--gold-ink, #FFFDF8)"
        strokeOpacity="0.42"
        strokeWidth="0.85"
      />
      {/* Top-left subtle metallic sheen */}
      <path
        d="M5.2 9.4A7.6 7.6 0 0 1 14.6 4.7"
        stroke={`url(#${shineGradId})`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Bridge deck */}
      <path
        d="M6.4 13.5H17.6"
        stroke="var(--gold-ink, #FFFDF8)"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      {/* Parabolic bridge arch span */}
      <path
        d="M7.6 15.8C8.6 11.4 15.4 11.4 16.4 15.8"
        stroke="var(--gold-ink, #FFFDF8)"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      {/* Twin architectural bridge piers */}
      <path
        d="M9.1 9.5V15.8M14.9 9.5V15.8"
        stroke="var(--gold-ink, #FFFDF8)"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* Subtle upper suspension cable */}
      <path
        d="M6.8 11.5C8.5 9.2 15.5 9.2 17.2 11.5"
        stroke="var(--gold-ink, #FFFDF8)"
        strokeOpacity="0.72"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  );
}

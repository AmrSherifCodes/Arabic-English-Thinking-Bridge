// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import type { OrganicFamilyId } from '../data/organicChemistryData';

/**
 * Deterministic skeletal/structural SVG diagrams for all 14 Faculty of Science organic families.
 * Color-coded heteroatoms: O (crimson #FB7185), N (cobalt #38BDF8), X (emerald #10B981).
 */
export const OrganicStructureSvg: React.FC<{ familyId: OrganicFamilyId }> = ({ familyId }) => {
  const stroke = 'currentColor';
  const oxy = '#FB7185';
  const nitro = '#38BDF8';
  const hal = '#10B981';

  return (
    <svg
      style={{ direction: 'ltr' }}
      viewBox="-16 0 252 100"
      className="w-full max-w-[260px] h-24 mx-auto select-none"
      role="img"
      aria-label={`Structural diagram for ${familyId}`}
    >
      {familyId === 'alkanes' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points="25,65 65,35 105,65 145,35 185,65" />
          <text x="25" y="84" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none" fontWeight="700">CH₃</text>
          <text x="185" y="84" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none" fontWeight="700">CH₃</text>
        </g>
      )}

      {familyId === 'alkenes' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <line x1="35" y1="62" x2="80" y2="38" />
          <line x1="80" y1="35" x2="135" y2="35" />
          <line x1="80" y1="42" x2="135" y2="42" stroke="#22D3EE" />
          <line x1="135" y1="38" x2="180" y2="62" />
          <text x="92" y="25" fontSize="11" fill="#22D3EE" stroke="none" fontWeight="800">sp² = sp²</text>
        </g>
      )}

      {familyId === 'alkynes' && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <line x1="25" y1="50" x2="72" y2="50" />
          <line x1="72" y1="42" x2="148" y2="42" stroke="#F59E0B" />
          <line x1="72" y1="50" x2="148" y2="50" />
          <line x1="72" y1="58" x2="148" y2="58" stroke="#F59E0B" />
          <line x1="148" y1="50" x2="195" y2="50" />
          <text x="92" y="28" fontSize="11" fill="#F59E0B" stroke="none" fontWeight="800">180° (sp)</text>
        </g>
      )}

      {(familyId === 'aromatics' || familyId === 'phenols') && (
        <g stroke={stroke} strokeWidth="2.6" fill="none">
          <polygon points="100,18 130,35 130,68 100,85 70,68 70,35" />
          <circle cx="100" cy="51.5" r="18" stroke="#F59E0B" strokeWidth="2.2" />
          {familyId === 'phenols' && (
            <>
              <line x1="130" y1="35" x2="162" y2="24" />
              <text x="166" y="29" fontSize="15" fill={oxy} stroke="none" fontWeight="900">OH</text>
            </>
          )}
        </g>
      )}

      {familyId === 'alkyl-halides' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="35,68 85,38 135,68 172,44" />
          <text x="175" y="45" fontSize="16" fill={hal} stroke="none" fontWeight="900">X (Br)</text>
        </g>
      )}

      {familyId === 'alcohols' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="35,68 85,38 135,68 168,45" />
          <text x="172" y="47" fontSize="16" fill={oxy} stroke="none" fontWeight="900">OH</text>
        </g>
      )}

      {familyId === 'ethers' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="25,65 65,38 98,58" />
          <text x="101" y="64" fontSize="16" fill={oxy} stroke="none" fontWeight="900">O</text>
          <polyline points="122,58 155,38 195,65" />
        </g>
      )}

      {familyId === 'aldehydes' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="35,70 85,42 125,66" />
          <line x1="122" y1="65" x2="122" y2="28" stroke={oxy} />
          <line x1="129" y1="65" x2="129" y2="28" stroke={oxy} />
          <text x="118" y="22" fontSize="15" fill={oxy} stroke="none" fontWeight="900">O</text>
          <line x1="125" y1="66" x2="162" y2="82" />
          <text x="166" y="88" fontSize="14" fill="currentColor" stroke="none" fontWeight="800">H</text>
        </g>
      )}

      {familyId === 'ketones' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="35,72 78,48 110,68 142,48 185,72" />
          <line x1="106.5" y1="66" x2="106.5" y2="26" stroke={oxy} />
          <line x1="113.5" y1="66" x2="113.5" y2="26" stroke={oxy} />
          <text x="103" y="21" fontSize="15" fill={oxy} stroke="none" fontWeight="900">O</text>
        </g>
      )}

      {familyId === 'carboxylic-acids' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="35,72 78,48 112,68" />
          <line x1="108.5" y1="66" x2="108.5" y2="26" stroke={oxy} />
          <line x1="115.5" y1="66" x2="115.5" y2="26" stroke={oxy} />
          <text x="105" y="21" fontSize="15" fill={oxy} stroke="none" fontWeight="900">O</text>
          <line x1="112" y1="68" x2="152" y2="48" />
          <text x="156" y="52" fontSize="15" fill={oxy} stroke="none" fontWeight="900">OH</text>
        </g>
      )}

      {familyId === 'esters' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="25,72 64,48 98,68" />
          <line x1="94.5" y1="66" x2="94.5" y2="26" stroke={oxy} />
          <line x1="101.5" y1="66" x2="101.5" y2="26" stroke={oxy} />
          <text x="91" y="21" fontSize="15" fill={oxy} stroke="none" fontWeight="900">O</text>
          <line x1="98" y1="68" x2="132" y2="50" />
          <text x="135" y="54" fontSize="15" fill={oxy} stroke="none" fontWeight="900">O</text>
          <polyline points="154,50 185,68 205,54" />
        </g>
      )}

      {familyId === 'amines' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="35,68 85,38 135,68 168,48" />
          <text x="172" y="50" fontSize="15" fill={nitro} stroke="none" fontWeight="900">NH₂</text>
        </g>
      )}

      {familyId === 'amides' && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <polyline points="32,72 76,48 110,68" />
          <line x1="106.5" y1="66" x2="106.5" y2="26" stroke={oxy} />
          <line x1="113.5" y1="66" x2="113.5" y2="26" stroke={oxy} />
          <text x="103" y="21" fontSize="15" fill={oxy} stroke="none" fontWeight="900">O</text>
          <line x1="110" y1="68" x2="148" y2="48" />
          <text x="152" y="52" fontSize="15" fill={nitro} stroke="none" fontWeight="900">NH₂</text>
        </g>
      )}
    </svg>
  );
};

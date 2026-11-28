// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakCoach } from '../literacyAudio';

export interface VoiceGuideBannerProps {
  text: string;
  audioUrl?: string;
  buttonLabel?: string;
  compact?: boolean;
}

export const VoiceGuideBanner: React.FC<VoiceGuideBannerProps> = ({
  text,
  audioUrl,
  buttonLabel = 'اسمع الشرح',
  compact = false,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeak = () => {
    setIsSpeaking(true);
    void speakCoach(text, audioUrl, () => {
      setIsSpeaking(false);
    });
  };

  return (
    <div
      className={`w-full rounded-3xl border border-emerald-400/25 bg-[#131C31] ${
        compact ? 'p-3.5' : 'p-4'
      } flex flex-col gap-3`}
      style={{ boxShadow: '0 10px 28px rgba(2, 6, 23, 0.36)' }}
    >
      <button
        type="button"
        data-testid="literacy-voice-guide-btn"
        onClick={handleSpeak}
        className={`w-full min-h-[56px] px-5 py-3 rounded-2xl font-black text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98] transition ${
          isSpeaking
            ? 'bg-emerald-400 text-[#06221B] ring-2 ring-emerald-300'
            : 'bg-[#10B981] hover:bg-[#0ea572] text-[#071318]'
        }`}
        style={{ boxShadow: '0 8px 20px rgba(16, 185, 129, 0.24)' }}
      >
        <Volume2 size={24} className={isSpeaking ? 'animate-pulse shrink-0' : 'shrink-0'} />
        <span>{buttonLabel}</span>
      </button>

      <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed text-start px-1">
        {text}
      </p>
    </div>
  );
};

// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React from 'react';
import { ExternalLink, MessageCircle, Youtube } from 'lucide-react';
import { ParentGateLink } from '../../components/ParentGateLink';
import { IS_PLAY_STORE_BUILD } from '../../utils/distribution';
import {
  WHATSAPP_CHANNEL_URL,
  YOUTUBE_CHANNEL_HANDLE,
  YOUTUBE_CHANNEL_URL,
} from '../../config/supporterConfig';

export interface CommunityChannelsCardProps {
  isArabic: boolean;
  compact?: boolean;
}

export const CommunityChannelsCard: React.FC<CommunityChannelsCardProps> = ({
  isArabic,
  compact = false,
}) => {
  if (IS_PLAY_STORE_BUILD) {
    return null;
  }

  return (
    <section
      data-testid="community-channels-card"
      dir={isArabic ? 'rtl' : 'ltr'}
      className={`rounded-3xl border bg-[#131C31] border-slate-400/20 text-start ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <h3 className="text-xs sm:text-sm font-black text-[#F8FAFC]">
            {isArabic ? '📢 تابع الدروس اليومية والمجتمع مجاناً' : '📢 Follow Daily Lessons & Community Free'}
          </h3>
          {!compact && (
            <p className="text-[11px] font-medium text-slate-300 mt-0.5">
              {isArabic
                ? 'شروحات التفكير بالإنجليزي على يوتيوب وتنبيهات الدروس والتحديثات على قناة واتساب.'
                : 'English thinking lessons on YouTube & instant updates on the official WhatsApp channel.'}
            </p>
          )}
        </div>
      </div>

      <div className={`grid gap-2 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <ParentGateLink
          href={YOUTUBE_CHANNEL_URL}
          isArabic={isArabic}
          data-testid="promo-youtube-channel"
          className="min-h-[46px] px-3.5 py-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/25 text-rose-100 font-black text-xs flex items-center justify-between gap-2 transition active:scale-[0.98]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Youtube size={17} className="text-rose-400 shrink-0" />
            <span className="leading-snug">
              {isArabic
                ? `قناة يوتيوب (${YOUTUBE_CHANNEL_HANDLE})`
                : `YouTube (${YOUTUBE_CHANNEL_HANDLE})`}
            </span>
          </span>
          <ExternalLink size={14} className="text-rose-300 shrink-0" />
        </ParentGateLink>

        <ParentGateLink
          href={WHATSAPP_CHANNEL_URL}
          isArabic={isArabic}
          data-testid="promo-whatsapp-channel"
          className="min-h-[46px] px-3.5 py-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-100 font-black text-xs flex items-center justify-between gap-2 transition active:scale-[0.98]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <MessageCircle size={17} className="text-emerald-400 shrink-0" />
            <span className="leading-snug">
              {isArabic ? 'قناة واتساب الرسمية' : 'Official WhatsApp Channel'}
            </span>
          </span>
          <ExternalLink size={14} className="text-emerald-300 shrink-0" />
        </ParentGateLink>
      </div>
    </section>
  );
};

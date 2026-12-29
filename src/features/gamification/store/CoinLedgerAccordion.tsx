// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useState } from 'react';
import { ChevronDown, ChevronUp, History } from 'lucide-react';
import type { CoinTransaction } from '../economy';
import { toWesternDigits } from '../../../utils/numerals';
import { haptics } from '../../../utils/haptics';
import { soundFX } from '../../../utils/soundFX';
import { BridgeCoinIcon } from './BridgeCoinIcon';

export interface CoinLedgerAccordionProps {
  history: CoinTransaction[];
  isArabic: boolean;
}

function formatRelativeTime(iso: string, isArabic: boolean): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) {
    return isArabic ? 'الآن' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return isArabic ? `منذ ${toWesternDigits(diffMin)} د` : `${toWesternDigits(diffMin)}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return isArabic ? `منذ ${toWesternDigits(diffHr)} س` : `${toWesternDigits(diffHr)}h ago`;
  }
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) {
    return isArabic ? `منذ ${toWesternDigits(diffDay)} ي` : `${toWesternDigits(diffDay)}d ago`;
  }
  const d = new Date(ts);
  const month = toWesternDigits(d.getMonth() + 1);
  const day = toWesternDigits(d.getDate());
  return `${day}/${month}`;
}

/**
 * Clean collapsible Coin Ledger accordion showing recent earned (+) and spent (-)
 * Bridge Coin entries with BridgeCoinIcon and crisp Western-digit timestamps.
 */
export function CoinLedgerAccordion({ history, isArabic }: CoinLedgerAccordionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      data-testid="coin-ledger-accordion"
      className="rounded-2xl border overflow-hidden"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
    >
      <button
        type="button"
        data-testid="coin-ledger-toggle"
        aria-expanded={expanded}
        onClick={() => {
          haptics.select();
          soundFX.playChipSelect();
          setExpanded((v) => !v);
        }}
        className="w-full min-h-[48px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-black cursor-pointer"
        style={{ color: 'var(--ink)' }}
      >
        <span className="flex items-center gap-2 min-w-0">
          <History size={15} style={{ color: 'var(--gold)' }} aria-hidden="true" />
          <span className="truncate">
            {isArabic
              ? `سجل العملات (${toWesternDigits(history.length)})`
              : `Coin Ledger (${toWesternDigits(history.length)})`}
          </span>
        </span>
        {expanded ? (
          <ChevronUp size={16} style={{ color: 'var(--ink-muted)' }} aria-hidden="true" />
        ) : (
          <ChevronDown size={16} style={{ color: 'var(--ink-muted)' }} aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div
          data-testid="coin-ledger-list"
          className="px-3.5 pb-3.5 pt-2 space-y-2 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          {history.length === 0 ? (
            <p className="text-xs py-1.5" style={{ color: 'var(--ink-muted)' }}>
              {isArabic
                ? 'أكمل أول درس لترى سجل عملاتك هنا.'
                : 'Complete your first lesson to see coin activity here.'}
            </p>
          ) : (
            history.slice(0, 12).map((tx) => {
              const isEarn = tx.delta >= 0;
              const timeText = formatRelativeTime(tx.timestampISO, isArabic);
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-2 py-1.5 border-b last:border-b-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="min-w-0 text-start">
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--ink)' }}>
                      {toWesternDigits(isArabic ? tx.reasonAr : tx.reasonEn)}
                    </p>
                    {timeText && (
                      <span className="text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                        {timeText}
                      </span>
                    )}
                  </div>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-black shrink-0 tabular-nums"
                    style={
                      isEarn
                        ? { backgroundColor: 'var(--fever-soft)', color: 'var(--fever)' }
                        : { backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }
                    }
                  >
                    <span>
                      {isEarn
                        ? `+${toWesternDigits(tx.delta)}`
                        : `-${toWesternDigits(Math.abs(tx.delta))}`}
                    </span>
                    <BridgeCoinIcon size={13} />
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState, useCallback } from 'react';
import { CheckCircle2, Download, HardDrive, Loader2, Trash2, WifiOff } from 'lucide-react';
import {
  downloadLanguagePack,
  getInstalledPackFootprintMb,
  getOfflinePackCatalog,
  removeLanguagePack,
  type OfflinePackInfo,
  type OptionalPackCode,
} from '../../utils/offlinePackManager';
import { haptics } from '../../utils/haptics';

interface OfflinePacksCardProps {
  isArabic: boolean;
  onToast?: (msg: string) => void;
}

export const OfflinePacksCard: React.FC<OfflinePacksCardProps> = ({ isArabic, onToast }) => {
  const [catalog, setCatalog] = useState<OfflinePackInfo[]>(() => getOfflinePackCatalog());
  const [footprint, setFootprint] = useState(() => getInstalledPackFootprintMb());
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  const refresh = useCallback(() => {
    setCatalog(getOfflinePackCatalog());
    setFootprint(getInstalledPackFootprintMb());
  }, []);

  const handleDownload = async (pack: OfflinePackInfo) => {
    if (busyCode) return;
    haptics.tap();
    setBusyCode(pack.code);
    setProgressMap((prev) => ({ ...prev, [pack.code]: 5 }));
    try {
      const result = await downloadLanguagePack(pack.code as OptionalPackCode, (pct) => {
        setProgressMap((prev) => ({ ...prev, [pack.code]: pct }));
      });
      haptics.success();
      refresh();
      onToast?.(
        isArabic
          ? `✅ تم تحميل حزمة ${pack.nameAr} أوفلاين (${result.sizeMb} ميجابايت)`
          : `✅ Downloaded ${pack.nameEn} offline pack (${result.sizeMb} MB)`
      );
    } catch {
      haptics.gentleNudge();
      onToast?.(
        isArabic
          ? `تعذر تحميل حزمة ${pack.nameAr}. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.`
          : `Could not download ${pack.nameEn} pack. Check your internet connection and retry.`
      );
    } finally {
      setBusyCode(null);
      setProgressMap((prev) => {
        const next = { ...prev };
        delete next[pack.code];
        return next;
      });
    }
  };

  const handleRemove = async (pack: OfflinePackInfo) => {
    if (busyCode) return;
    haptics.tap();
    setBusyCode(pack.code);
    try {
      await removeLanguagePack(pack.code as OptionalPackCode);
      refresh();
      onToast?.(
        isArabic
          ? `🗑️ تم إزالة حزمة ${pack.nameAr} لتوفير المساحة`
          : `🗑️ Removed ${pack.nameEn} pack to free space`
      );
    } finally {
      setBusyCode(null);
    }
  };

  const corePacks = catalog.filter((p) => p.bundled);
  const optionalPacks = catalog.filter((p) => !p.bundled);

  return (
    <section
      data-testid="offline-packs-card"
      aria-label={isArabic ? 'حزم اللغات الأوفلاين والتخزين المحلي' : 'Offline Storage & Language Packs'}
      className="pref-section"
    >
      <div className="p-4 rounded-2xl bg-surface-2 border border-border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <HardDrive size={18} className="text-primary shrink-0" />
            <h2 className="font-black text-base text-text m-0 break-words">
              {isArabic ? 'حزم اللغات الأوفلاين' : 'Offline Storage & Language Packs'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-success/15 text-success border border-success/30 shrink-0">
            <WifiOff size={12} />
            <span>
              {isArabic
                ? `${footprint.totalMb} ميجابايت محلياً`
                : `${footprint.totalMb} MB stored`}
            </span>
          </span>
        </div>

        <p className="text-xs text-muted leading-relaxed m-0">
          {isArabic
            ? 'اللغات الست الأساسية والمصحف الشريف مُثبّتة وجاهزة بدون إنترنت. يمكنك تحميل حزم إضافية عند الحاجة أو إزالتها لتوفير المساحة.'
            : 'All 6 core languages and the Madinah Mushaf are bundled offline out of the box. Download optional expansion packs on demand or remove them anytime.'}
        </p>

        {/* Bundled Core Packs */}
        <div className="space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-muted">
            {isArabic
              ? `الحزم الأساسية (${footprint.coreMb} ميجابايت)`
              : `Bundled Core Packs (${footprint.coreMb} MB)`}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {corePacks.map((pack) => (
              <div
                key={pack.id}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface border border-border min-w-0"
              >
                <div className="min-w-0">
                  <div className="font-bold text-xs text-text truncate">
                    {isArabic ? pack.nameAr : pack.nameEn}
                  </div>
                  <div className="text-[11px] text-muted truncate">
                    {isArabic ? pack.subtitleAr : pack.subtitleEn}
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-success">
                    <CheckCircle2 size={12} />
                    <span>{isArabic ? 'مُثبّت أوفلاين' : 'Installed'}</span>
                  </span>
                  <span className="text-[10px] text-muted font-mono">{pack.sizeMb} MB</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Optional Expansion Packs */}
        <div className="space-y-2 pt-1 border-t border-border">
          <div className="text-[11px] font-black uppercase tracking-wider text-muted">
            {isArabic
              ? `حزم توسعية اختيارية (${footprint.optionalMb} ميجابايت مُثبّت)`
              : `Optional Expansion Packs (${footprint.optionalMb} MB installed)`}
          </div>
          <div className="space-y-2">
            {optionalPacks.map((pack) => {
              const isBusy = busyCode === pack.code;
              const pct = progressMap[pack.code];
              return (
                <div
                  key={pack.id}
                  data-testid={`offline-pack-${pack.code}`}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface border border-border min-w-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-text truncate">
                        {isArabic ? pack.nameAr : pack.nameEn}
                      </span>
                      <span className="text-[11px] font-mono text-muted shrink-0">
                        {pack.sizeMb} MB
                      </span>
                    </div>
                    <div className="text-[11px] text-muted truncate">
                      {isArabic ? pack.subtitleAr : pack.subtitleEn}
                    </div>
                    {isBusy && typeof pct === 'number' && (
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-surface-2 overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {pack.installed ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-xs font-black text-success">
                        <CheckCircle2 size={14} />
                        <span>{isArabic ? 'مُثبّت أوفلاين' : 'Installed'}</span>
                      </span>
                      <button
                        type="button"
                        disabled={Boolean(busyCode)}
                        onClick={() => void handleRemove(pack)}
                        aria-label={
                          isArabic
                            ? `إزالة حزمة ${pack.nameAr}`
                            : `Remove ${pack.nameEn} offline pack`
                        }
                        className="min-h-[48px] min-w-[48px] px-3 py-2 rounded-xl bg-danger/10 border border-danger/30 text-danger font-black text-xs inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-40 cursor-pointer"
                      >
                        {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        <span>{isArabic ? 'إزالة' : 'Remove'}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(busyCode)}
                      onClick={() => void handleDownload(pack)}
                      aria-label={
                        isArabic
                          ? `تحميل حزمة ${pack.nameAr} أوفلاين (${pack.sizeMb} ميجابايت)`
                          : `Download ${pack.nameEn} offline pack (${pack.sizeMb} MB)`
                      }
                      className="min-h-[48px] px-3.5 py-2 rounded-xl bg-primary text-on-primary font-black text-xs inline-flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                      <span>{isArabic ? 'تحميل أوفلاين' : 'Download'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

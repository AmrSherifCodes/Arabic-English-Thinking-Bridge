// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Award, Printer, Share2, X } from 'lucide-react';
import {
  getCompletedLevelCountForLang,
  getTotalStarsForLang,
  loadCognitivePathState,
} from '../../features/languages/engine/cognitiveEngine';
import {
  getMushafMasteryStats,
  loadMushafHighlights,
} from '../../features/quran/mushafHighlights';
import { loadLiteracyProgress } from '../../features/literacy/literacyStorage';
import { loadKgProgress } from '../../features/literacy/components/KindergartenStudio';
import { loadGoalsState } from '../../features/gamification/goalsEngine';
import { ACADEMIC_TITLES, loadStoreState } from '../../features/gamification/storeCatalog';
import { getActiveLevelLabel, type ProgressionState } from '../../progression/types';

export interface StudentProgressReportModalProps {
  isOpen: boolean;
  isArabic: boolean;
  progression: ProgressionState;
  learnerName?: string;
  onClose: () => void;
  onToast?: (msg: string) => void;
}

export const StudentProgressReportModal: React.FC<StudentProgressReportModalProps> = ({
  isOpen,
  isArabic,
  progression,
  learnerName,
  onClose,
  onToast,
}) => {
  const [sharing, setSharing] = useState(false);

  const report = useMemo(() => {
    const cog = loadCognitivePathState();
    const enStars = getTotalStarsForLang(cog, 'en');
    const enCompleted = getCompletedLevelCountForLang(cog, 'en');
    const mushaf = getMushafMasteryStats(loadMushafHighlights());
    const literacy = loadLiteracyProgress();
    const kg = loadKgProgress();
    const goals = loadGoalsState();
    const store = loadStoreState();
    const titleDef =
      ACADEMIC_TITLES.find((t) => t.id === store.equippedTitle) || ACADEMIC_TITLES[0];

    let scienceExplored = 0;
    let scienceEnvDone = 0;
    try {
      const raw = localStorage.getItem('tb.scienceProgress.v1');
      if (raw) {
        const parsed = JSON.parse(raw) as {
          exploredFamilies?: string[];
          completedEnvTopics?: string[];
        };
        scienceExplored = parsed.exploredFamilies?.length || 0;
        scienceEnvDone = parsed.completedEnvTopics?.length || 0;
      }
    } catch {}

    return {
      cefrLabel: getActiveLevelLabel(progression),
      enStars,
      enCompleted,
      mushaf,
      literacyStages: literacy.completedStages.length,
      kgStars: kg.stars,
      streakDays: goals.streakDays,
      titleDef,
      scienceExplored,
      scienceEnvDone,
    };
  }, [progression, isOpen]);

  if (!isOpen) return null;

  const displayName =
    learnerName || progression.anonymousAlias || (isArabic ? 'طالب جسر التفكير' : 'Thinking Bridge Learner');

  const handleShare = async () => {
    setSharing(true);
    const summaryText = isArabic
      ? `تقرير إنجاز الطالب (${displayName}) — جسر التفكير v17.0.0\nاللقب: ${report.titleDef.badge} ${report.titleDef.nameAr}\nCEFR: ${report.cefrLabel} | مستويات الإنجليزية: ${report.enCompleted}/10 (${report.enStars}⭐)\nالمصحف: ${report.mushaf.reviewedPagesCount} صفحة مراجعة · ${report.mushaf.masteredCount} آية متقنة\nعلوم+: ${report.scienceExplored}/14 عائلة عضوية · ${report.scienceEnvDone}/4 محاور بيئية\nالسلسلة اليومية: ${report.streakDays} يوم`
      : `Student Progress Report (${displayName}) — Thinking Bridge v17.0.0\nTitle: ${report.titleDef.badge} ${report.titleDef.nameEn}\nCEFR: ${report.cefrLabel} | English Levels: ${report.enCompleted}/10 (${report.enStars}⭐)\nMushaf: ${report.mushaf.reviewedPagesCount} pages reviewed · ${report.mushaf.masteredCount} mastered ayahs\nScience+: ${report.scienceExplored}/14 organic families · ${report.scienceEnvDone}/4 env modules\nStreak: ${report.streakDays} days`;

    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({
          title: isArabic ? 'تقرير الطالب — جسر التفكير' : 'Student Report — Thinking Bridge',
          text: summaryText,
        });
      } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: isArabic ? 'تقرير الطالب — جسر التفكير' : 'Student Report — Thinking Bridge',
          text: summaryText,
        });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(summaryText);
        onToast?.(isArabic ? '📋 تم نسخ التقرير للحافظة' : '📋 Report copied to clipboard');
      }
    } catch {
      // User dismissed share sheet
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      data-testid="student-progress-report-modal"
      dir={isArabic ? 'rtl' : 'ltr'}
      lang={isArabic ? 'ar' : 'en'}
      role="dialog"
      aria-modal="true"
      aria-label={isArabic ? 'تقرير إنجاز الطالب الأكاديمي' : 'Student Progress Report'}
      className="fixed inset-0 z-[210] flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5 pt-safe pb-safe"
      onClick={onClose}
    >
      <div
        className="tb-print-surface w-full max-w-xl max-h-[90dvh] overflow-y-auto overflow-x-clip overscroll-y-contain tb-touch-scroll rounded-3xl border p-5 sm:p-6 pb-safe space-y-4 shadow-2xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <Award size={20} style={{ color: 'var(--accent)' }} />
            <h2 className="text-base sm:text-lg font-black">
              {isArabic ? 'بطاقة وتقرير إنجاز الطالب' : 'Student Academic Progress Report'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isArabic ? 'إغلاق' : 'Close'}
            className="no-print min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Identity Banner */}
        <div className="p-4 rounded-2xl border flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--accent)' }}>
          <div>
            <span className="text-xs font-black" style={{ color: 'var(--gold)' }}>
              {report.titleDef.badge} {isArabic ? report.titleDef.nameAr : report.titleDef.nameEn}
            </span>
            <h3 className="text-lg font-black">{displayName}</h3>
            <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Thinking Bridge v17.0.0 · {new Date().toLocaleDateString()}
            </p>
          </div>
          <div className="text-center px-3 py-2 rounded-2xl border" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
            <span className="text-[10px] font-black block" style={{ color: 'var(--accent)' }}>CEFR</span>
            <span className="text-lg font-black">{report.cefrLabel}</span>
          </div>
        </div>

        {/* Domain Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl border space-y-1" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'مسار اللغات (EN)' : 'Languages (EN)'}
            </span>
            <div className="text-base font-black tabular-nums">
              {report.enCompleted}/10 · {report.enStars} ⭐
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border space-y-1" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'المصحف (٦٠٤ ص)' : 'Madani Mushaf'}
            </span>
            <div className="text-base font-black tabular-nums">
              {report.mushaf.reviewedPagesCount} {isArabic ? 'صفحة' : 'pages'} · {report.mushaf.masteredCount} 🟢
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border space-y-1" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'علوم+ (الكيمياء)' : 'Science+ Chem'}
            </span>
            <div className="text-base font-black tabular-nums">
              {report.scienceExplored}/14 {isArabic ? 'عضوية' : 'organic'} · {report.scienceEnvDone}/4 {isArabic ? 'بيئية' : 'env'}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border space-y-1" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
            <span className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {isArabic ? 'محو الأمية وكي جي' : 'Literacy & KG'}
            </span>
            <div className="text-base font-black tabular-nums">
              {report.literacyStages}/6 {isArabic ? 'مراحل' : 'stages'} · {report.kgStars} ⭐ KG
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="no-print grid grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[48px] px-4 rounded-2xl border font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <Printer size={16} />
            <span>{isArabic ? 'طباعة / حفظ PDF' : 'Print / Save PDF'}</span>
          </button>

          <button
            type="button"
            disabled={sharing}
            onClick={() => void handleShare()}
            className="min-h-[48px] px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer tb-btn-3d tb-btn-emerald"
          >
            <Share2 size={16} />
            <span>{isArabic ? 'مشاركة التقرير' : 'Share Report'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

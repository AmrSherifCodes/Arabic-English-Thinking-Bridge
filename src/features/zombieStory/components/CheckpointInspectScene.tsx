// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import {
  AlertOctagon,
  Check,
  ChevronLeft,
  FileSearch,
  Stamp,
  Volume2,
  XCircle,
} from 'lucide-react';
import { playStampThud } from '../audioCues';
import { getHintPolicy, getTimerSecondsForLevel } from '../engine';
import type {
  CefrLevel,
  CheckpointInspectNode,
  CheckpointOutcome,
  InspectDocument,
  InspectField,
} from '../types';
import { TensionTimerBar } from './TensionTimerBar';

export interface CheckpointInspectSceneProps {
  node: CheckpointInspectNode;
  cefrLevel: CefrLevel;
  sfxEnabled: boolean;
  isArabic: boolean;
  committedOutcome: {
    outcomeTarget: string;
    outcomeAr: string;
    timedOut: boolean;
    stampType: 'approve' | 'deny' | 'forge' | 'timeout';
  } | null;
  onSpeak: (text: string) => void;
  onStampAction: (
    stampType: 'approve' | 'deny' | 'forge',
    outcome: CheckpointOutcome
  ) => void;
  onTimeout: (outcome: CheckpointOutcome) => void;
  onContinue: () => void;
}

export const CheckpointInspectScene: React.FC<CheckpointInspectSceneProps> = ({
  node,
  cefrLevel,
  sfxEnabled,
  isArabic,
  committedOutcome,
  onSpeak,
  onStampAction,
  onTimeout,
  onContinue,
}) => {
  const hintPolicy = getHintPolicy(cefrLevel);
  // Checkpoint inspections give slightly more reading time on A0/A1 (20+5) or exact CEFR window
  const timerSeconds = getTimerSecondsForLevel(cefrLevel);
  const isResolved = committedOutcome !== null;
  const isImmersion = hintPolicy === 'immersion' && !isResolved;

  const [activeDocTab, setActiveDocTab] = useState<number>(0);
  const [flaggedFieldIds, setFlaggedFieldIds] = useState<Record<string, boolean>>({});
  const [selectedFieldInfo, setSelectedFieldInfo] = useState<InspectField | null>(null);

  const toggleFlagField = (field: InspectField) => {
    setFlaggedFieldIds((prev) => ({ ...prev, [field.id]: !prev[field.id] }));
    setSelectedFieldInfo(field);
  };

  const renderDocumentCard = (doc: InspectDocument) => {
    const isPermit = doc.docType === 'permit';
    return (
      <div
        key={doc.id}
        data-testid={`zombie-doc-${doc.id}`}
        className={`rounded-2xl border-2 p-3.5 sm:p-4 space-y-3 shadow-xl relative overflow-hidden ${
          isPermit
            ? 'bg-[#EDE4CF] border-[#8B7E66] text-[#1C1917]'
            : 'bg-[#DCE2E6] border-[#64748B] text-[#0F172A]'
        }`}
      >
        <div className="flex items-start justify-between gap-2 border-b-2 border-dashed border-black/20 pb-2.5">
          <div dir="ltr" className="text-left min-w-0">
            <div className="text-[10px] font-black tracking-widest uppercase opacity-70">
              {doc.subtitleTarget}
            </div>
            <h3 className="text-sm sm:text-base font-black leading-tight">
              {doc.titleTarget}
            </h3>
            {!isImmersion && (
              <div dir="rtl" className="text-right text-[11px] font-bold opacity-80 mt-0.5">
                {doc.titleAr}
              </div>
            )}
          </div>
          <span className="px-2 py-1 rounded border border-black/30 bg-black/5 font-mono text-[10px] font-black shrink-0">
            {doc.stampCode}
          </span>
        </div>

        <div className="space-y-2">
          {doc.fields.map((field) => {
            const flagged = Boolean(flaggedFieldIds[field.id]);
            const displayValue =
              (cefrLevel === 'B2' || cefrLevel === 'C1') && field.b2C1Value
                ? field.b2C1Value
                : field.valueTarget;

            return (
              <button
                key={field.id}
                type="button"
                data-testid={`zombie-field-${field.id}`}
                onClick={() => toggleFlagField(field)}
                className={`w-full min-h-[48px] px-3 py-2 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                  flagged
                    ? 'bg-rose-600/15 border-rose-700 ring-2 ring-rose-600/40'
                    : 'bg-white/55 hover:bg-white/80 border-black/15'
                }`}
              >
                <div dir="ltr" className="min-w-0 flex-1">
                  <div className="text-[10px] font-black uppercase tracking-wide opacity-70">
                    {field.labelTarget}
                    {!isImmersion ? ` · ${field.labelAr}` : ''}
                  </div>
                  <div className="text-xs sm:text-sm font-black break-words mt-0.5">
                    {displayValue}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 mt-1 ${
                    flagged
                      ? 'bg-rose-700 text-white'
                      : 'bg-black/10 text-black/60'
                  }`}
                >
                  {flagged ? 'FLAGGED' : 'INSPECT'}
                </span>
              </button>
            );
          })}
        </div>

        {isPermit && committedOutcome && (
          <div
            className={`mt-2 px-3 py-1.5 rounded-lg border-2 font-mono text-xs font-black tracking-widest text-center uppercase -rotate-2 ${
              committedOutcome.stampType === 'approve'
                ? 'border-emerald-800 text-emerald-900 bg-emerald-500/20'
                : committedOutcome.stampType === 'forge'
                  ? 'border-amber-800 text-amber-900 bg-amber-500/25'
                  : 'border-rose-800 text-rose-900 bg-rose-500/20'
            }`}
          >
            {committedOutcome.stampType === 'approve'
              ? 'APPROVED'
              : committedOutcome.stampType === 'forge'
                ? 'OVER-STAMPED'
                : committedOutcome.stampType === 'timeout'
                  ? 'EXPIRED / SEIZED'
                  : 'DENIED'}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <TensionTimerBar
        durationSeconds={timerSeconds}
        active={!isResolved}
        timerKey={node.id}
        sfxEnabled={sfxEnabled}
        isArabic={isArabic}
        onExpire={() => {
          playStampThud('deny', sfxEnabled);
          onTimeout(node.onTimeout);
        }}
      />

      {/* Applicant Desk Header */}
      <section className="rounded-3xl bg-[#111824]/95 border border-amber-500/35 p-4 space-y-3 shadow-xl">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-500/20 text-amber-300 border border-amber-400/35">
              {node.caseNumber} · {isArabic ? node.locationAr : node.locationTarget}
            </span>
            <h2 className="text-base sm:text-lg font-black text-[#F8FAFC] mt-1.5">
              {node.applicantName}
            </h2>
            <p className="text-xs font-bold text-slate-300">
              {isArabic ? node.applicantDescAr : node.applicantDescEn}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSpeak(node.applicantLineTarget)}
            className="min-h-[48px] px-3.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Volume2 size={16} />
            <span>{isArabic ? 'استمع' : 'Listen'}</span>
          </button>
        </div>

        <blockquote dir="ltr" className="text-left text-sm sm:text-base font-bold text-amber-50 bg-[#0A1018] rounded-2xl p-3 border border-slate-700/60">
          {node.applicantLineTarget}
        </blockquote>

        {!isImmersion && (
          <p className="text-xs font-bold text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">
            {isArabic ? node.linguisticRuleAr : node.linguisticRuleEn}
          </p>
        )}
      </section>

      {/* Mobile Tab Switcher for Documents (Side-by-side on sm+) */}
      <div className="flex sm:hidden gap-2">
        {node.documents.map((doc, idx) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => setActiveDocTab(idx)}
            className={`flex-1 min-h-[48px] px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
              activeDocTab === idx
                ? 'bg-amber-500 text-[#0B1120] border-amber-400'
                : 'bg-[#151E2B] text-slate-200 border-slate-600/50'
            }`}
          >
            <FileSearch size={15} />
            <span className="truncate">{isArabic ? doc.titleAr : doc.titleTarget}</span>
          </button>
        ))}
      </div>

      {/* Documents Container */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {node.documents.map((doc, idx) => (
          <div
            key={doc.id}
            className={activeDocTab === idx ? 'block' : 'hidden sm:block'}
          >
            {renderDocumentCard(doc)}
          </div>
        ))}
      </div>

      {/* Inspector Field Feedback Box */}
      {selectedFieldInfo && (
        <div
          data-testid="zombie-field-feedback"
          className={`rounded-2xl border p-3 text-xs font-bold flex items-start gap-2 ${
            selectedFieldInfo.isDiscrepancy
              ? 'bg-rose-950/60 border-rose-500/50 text-rose-100'
              : 'bg-slate-900/80 border-slate-600/50 text-slate-200'
          }`}
        >
          <AlertOctagon size={16} className="shrink-0 mt-0.5 text-amber-300" />
          <div className="min-w-0">
            <span className="block">
              {isImmersion && !isResolved
                ? selectedFieldInfo.isDiscrepancy
                  ? isArabic
                    ? 'تم رصد تناقض محتمل — راجع الختم!'
                    : 'Potential discrepancy flagged — verify before stamping!'
                  : isArabic
                    ? 'حقل مسجّل للفحص.'
                    : 'Field marked for inspection.'
                : isArabic
                  ? selectedFieldInfo.explanationAr
                  : selectedFieldInfo.explanationEn}
            </span>
          </div>
        </div>
      )}

      {/* Tactile Stamp Buttons OR Outcome */}
      {!isResolved ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            data-testid="zombie-stamp-approve"
            onClick={() => {
              playStampThud('approve', sfxEnabled);
              onStampAction('approve', node.actions.approve);
            }}
            className="min-h-[54px] px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition shadow-lg"
          >
            <Check size={18} />
            <span>
              {isArabic
                ? node.actions.approve.actionLabelAr
                : node.actions.approve.actionLabelEn}
            </span>
          </button>

          <button
            type="button"
            data-testid="zombie-stamp-deny"
            onClick={() => {
              playStampThud('deny', sfxEnabled);
              onStampAction('deny', node.actions.deny);
            }}
            className="min-h-[54px] px-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition shadow-lg"
          >
            <XCircle size={18} />
            <span>
              {isArabic
                ? node.actions.deny.actionLabelAr
                : node.actions.deny.actionLabelEn}
            </span>
          </button>

          {node.actions.forge && (
            <button
              type="button"
              data-testid="zombie-stamp-forge"
              onClick={() => {
                playStampThud('forge', sfxEnabled);
                onStampAction('forge', node.actions.forge!);
              }}
              className="sm:col-span-2 min-h-[54px] px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] font-black text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition shadow-lg"
            >
              <Stamp size={18} />
              <span>
                {isArabic
                  ? node.actions.forge.actionLabelAr
                  : node.actions.forge.actionLabelEn}
              </span>
            </button>
          )}
        </section>
      ) : (
        <section
          data-testid="zombie-outcome-card"
          className={`rounded-3xl border p-4 sm:p-5 space-y-3 shadow-2xl ${
            committedOutcome.timedOut
              ? 'bg-[#221016] border-rose-500/60'
              : 'bg-[#122026] border-emerald-500/50'
          }`}
        >
          <p dir="ltr" className="text-left text-sm sm:text-base font-bold text-[#F8FAFC] leading-relaxed">
            {committedOutcome.outcomeTarget}
          </p>
          <p dir="rtl" className="text-right text-xs sm:text-sm font-bold text-slate-200 leading-relaxed">
            {committedOutcome.outcomeAr}
          </p>
          <button
            type="button"
            data-testid="zombie-continue-btn"
            onClick={onContinue}
            className="w-full min-h-[52px] px-5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
          >
            <span>{isArabic ? 'المتابعة' : 'Continue'}</span>
            <ChevronLeft size={18} />
          </button>
        </section>
      )}
    </div>
  );
};

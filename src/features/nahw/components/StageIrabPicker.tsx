// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import type { IrabPickerQuestion, PickableCase } from '../types';
import { CASE_STYLE_MAP, PICKABLE_CASES } from '../nahwEngine';

interface StageIrabPickerProps {
  questions: IrabPickerQuestion[];
  onCompleteStage: () => void;
}

export function StageIrabPicker({ questions, onCompleteStage }: StageIrabPickerProps) {
  const [index, setIndex] = useState(0);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedCase, setSelectedCase] = useState<PickableCase | null>(null);
  const [checked, setChecked] = useState(false);

  const q = questions[index];
  if (!q) return null;

  const targetWord = q.sentence.words[q.targetWordIndex];
  const isRoleCorrect = selectedRole === q.correctRole;
  const isCaseCorrect = selectedCase === q.correctCase;
  const isFullyCorrect = isRoleCorrect && isCaseCorrect;
  const canCheck = selectedRole !== null && selectedCase !== null;
  const isLast = index >= questions.length - 1;

  const handleCheck = () => {
    if (!canCheck) return;
    setChecked(true);
  };

  const handleRetry = () => {
    setChecked(false);
    setSelectedRole(null);
    setSelectedCase(null);
  };

  const handleNext = () => {
    if (isLast) {
      onCompleteStage();
    } else {
      setIndex((prev) => prev + 1);
      setSelectedRole(null);
      setSelectedCase(null);
      setChecked(false);
    }
  };

  return (
    <div className="space-y-4" dir="rtl" lang="ar">
      {/* Progress bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-amber-300">
          تدريب {index + 1} من {questions.length}
        </span>
        <div className="flex-1 max-w-[180px] h-2 rounded-full bg-[#1B2742] overflow-hidden">
          <div
            className="h-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${((index + (checked && isFullyCorrect ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Sentence card with highlighted target word */}
      <div className="rounded-3xl border border-slate-400/20 bg-[#131C31] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-slate-300">
            أعرب الكلمة المظلّلة بالذهبي:
          </span>
          {q.sentence.source && (
            <span className="rounded-full bg-[#0B1120] px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
              {q.sentence.source}
            </span>
          )}
        </div>

        <div className="rounded-2xl border border-slate-400/15 bg-[#0B1120] p-4 flex flex-wrap items-center justify-center gap-2.5">
          {q.sentence.words.map((w, i) => {
            const isTarget = i === q.targetWordIndex;
            return (
              <span
                key={`${q.id}-w-${i}`}
                className={`rounded-xl px-3 py-1.5 text-xl sm:text-2xl font-black leading-relaxed transition ${
                  isTarget
                    ? 'bg-amber-500/20 text-amber-300 border-2 border-amber-400 shadow-md'
                    : 'text-[#F8FAFC]'
                }`}
              >
                {w.text}
              </span>
            );
          })}
        </div>

        {/* Step A: Pick Grammatical Role */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-200">
            ١. اختَر الموقع الإعرابي لكلمة «{targetWord?.text}»:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {q.roleOptions.map((roleOpt) => {
              const isSelected = selectedRole === roleOpt;
              const showRight = checked && roleOpt === q.correctRole;
              const showWrong = checked && isSelected && roleOpt !== q.correctRole;

              return (
                <button
                  key={roleOpt}
                  type="button"
                  disabled={checked && isFullyCorrect}
                  onClick={() => {
                    setSelectedRole(roleOpt);
                    if (checked) setChecked(false);
                  }}
                  className={`min-h-[48px] rounded-2xl border px-3.5 py-2.5 text-sm font-extrabold transition cursor-pointer ${
                    showRight
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : showWrong
                        ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                        : isSelected
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-400/20 bg-[#0B1120] text-slate-200 hover:bg-[#1B2742]'
                  }`}
                >
                  {roleOpt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step B: Pick Grammatical Case */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-200">
            ٢. اختَر الحالة الإعرابية (علامة الإعراب):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PICKABLE_CASES.map((caseId) => {
              const meta = CASE_STYLE_MAP[caseId];
              const isSelected = selectedCase === caseId;
              const showRight = checked && caseId === q.correctCase;
              const showWrong = checked && isSelected && caseId !== q.correctCase;

              return (
                <button
                  key={caseId}
                  type="button"
                  disabled={checked && isFullyCorrect}
                  onClick={() => {
                    setSelectedCase(caseId);
                    if (checked) setChecked(false);
                  }}
                  className={`min-h-[48px] rounded-2xl border px-3 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                    showRight
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                      : showWrong
                        ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                        : isSelected
                          ? `${meta.borderClass} ${meta.bgClass} ${meta.textClass} ring-2 ${meta.ringClass}`
                          : 'border-slate-400/20 bg-[#0B1120] text-slate-200 hover:bg-[#1B2742]'
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${meta.dotClass}`} />
                  {meta.shortAr}
                </button>
              );
            })}
          </div>
        </div>

        {/* Coaching Feedback */}
        {checked && (
          <div
            className={`rounded-2xl border p-4 space-y-1.5 ${
              isFullyCorrect
                ? 'border-emerald-400/40 bg-emerald-500/15'
                : 'border-amber-400/40 bg-amber-500/15'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-black">
              {isFullyCorrect ? (
                <>
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <span className="text-emerald-200">أحسنت! إعراب دقيق ١٠٠٪</span>
                </>
              ) : (
                <>
                  <HelpCircle size={18} className="text-amber-300 shrink-0" />
                  <span className="text-amber-200">
                    {!isRoleCorrect && !isCaseCorrect
                      ? 'قرّبت! راجع الموقع والحالة سوا:'
                      : !isRoleCorrect
                        ? 'الحالة صح! بس راجع الموقع الإعرابي:'
                        : 'الموقع صح! بس راجع الحالة الإعرابية:'}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm font-semibold text-slate-100 leading-relaxed break-words">
              {q.coachingHint}
            </p>
            {isFullyCorrect && targetWord && (
              <p className="text-xs font-bold text-emerald-300 pt-1">
                الإعراب الكامل: {targetWord.formalIrab}
              </p>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          {!checked ? (
            <button
              type="button"
              disabled={!canCheck}
              onClick={handleCheck}
              className="min-h-[48px] w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <Sparkles size={16} />
              تحقق من إعرابي
            </button>
          ) : isFullyCorrect ? (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[48px] w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1120] text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              {isLast ? 'جاهز لتحدي المستوى 🛡️' : 'الجملة التالية'}
              <ArrowLeft size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[48px] w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#0B1120] text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <RotateCcw size={16} />
              جرّب تاني
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

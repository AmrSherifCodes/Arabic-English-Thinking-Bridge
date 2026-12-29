// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { enqueueMistakeTelemetry } from './mistakeTelemetry';

export const MISTAKE_BANK_STORAGE_KEY = 'tb_mistakes';
export const MISTAKE_STATS_STORAGE_KEY = 'tb_mistake_stats.v1';
export const MISTAKE_BANK_CHANGE_EVENT = 'tb:mistakes-changed';
const MAX_MISTAKES = 40;
const MAX_STATS = 250;

export interface MistakeItem {
  id: string;
  lang: string;
  lessonId?: string;
  promptAr: string;
  promptEn: string;
  targetAnswer: string;
  hintAr?: string;
  hintEn?: string;
  missedAt: number;
}

export interface MistakeStatEntry {
  lang: string;
  lessonId: string;
  itemKey: string;
  promptEn: string;
  promptAr?: string;
  targetAnswer?: string;
  attempts: number;
  misses: number;
  lastMissedAt: number;
  nextReviewAt?: number;
  intervalDays?: number;
  repetitions?: number;
  easeFactor?: number;
}

export function normalizeMistakeKey(lang: string, targetAnswer: string): string {
  return `${lang.toLowerCase()}::${targetAnswer.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

export function loadMistakes(lang?: string): MistakeItem[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(MISTAKE_BANK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is MistakeItem =>
        Boolean(item && typeof item.id === 'string' && typeof item.targetAnswer === 'string')
    );
    return lang ? valid.filter((m) => m.lang === lang) : valid;
  } catch {
    return [];
  }
}

function saveMistakes(items: MistakeItem[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MISTAKE_BANK_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_MISTAKES)));
    }
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent(MISTAKE_BANK_CHANGE_EVENT));
    }
  } catch {
    // Ignore storage write errors
  }
}

export function loadMistakeStats(lang?: string): MistakeStatEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(MISTAKE_STATS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is MistakeStatEntry =>
        Boolean(
          item &&
            typeof item.lang === 'string' &&
            typeof item.itemKey === 'string' &&
            typeof item.attempts === 'number' &&
            typeof item.misses === 'number'
        )
    );
    return lang ? valid.filter((s) => s.lang === lang) : valid;
  } catch {
    return [];
  }
}

function saveMistakeStats(stats: MistakeStatEntry[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MISTAKE_STATS_STORAGE_KEY, JSON.stringify(stats.slice(0, MAX_STATS)));
    }
  } catch {
    // Ignore storage write errors
  }
}

function upsertMistakeStat(params: {
  lang: string;
  lessonId?: string;
  itemKey: string;
  promptEn: string;
  promptAr?: string;
  targetAnswer?: string;
  isMiss: boolean;
  now: number;
}): MistakeStatEntry[] {
  const lessonId = params.lessonId || 'unknown';
  const all = loadMistakeStats();
  let updated = false;
  const next = all.map((entry) => {
    if (entry.itemKey !== params.itemKey) return entry;
    updated = true;
    return {
      ...entry,
      lessonId: lessonId !== 'unknown' ? lessonId : entry.lessonId,
      promptEn: params.promptEn || entry.promptEn,
      promptAr: params.promptAr || entry.promptAr,
      targetAnswer: params.targetAnswer || entry.targetAnswer,
      attempts: entry.attempts + 1,
      misses: entry.misses + (params.isMiss ? 1 : 0),
      lastMissedAt: params.isMiss ? params.now : entry.lastMissedAt,
      ...(params.isMiss
        ? {
            repetitions: 0,
            intervalDays: 0,
            nextReviewAt: params.now,
          }
        : {}),
    };
  });

  if (!updated) {
    next.unshift({
      lang: params.lang,
      lessonId,
      itemKey: params.itemKey,
      promptEn: params.promptEn,
      ...(params.promptAr ? { promptAr: params.promptAr } : {}),
      ...(params.targetAnswer ? { targetAnswer: params.targetAnswer } : {}),
      attempts: 1,
      misses: params.isMiss ? 1 : 0,
      lastMissedAt: params.isMiss ? params.now : 0,
      ...(params.isMiss
        ? {
            repetitions: 0,
            intervalDays: 0,
            easeFactor: 2.5,
            nextReviewAt: params.now,
          }
        : {}),
    });
  }

  saveMistakeStats(next);
  return next;
}

/**
 * Record a Stage 4 recall attempt (used on correct answers so attempt-to-miss ratio is accurate).
 * For misses, prefer `recordMistake` which updates both the active drill bank and aggregate stats.
 */
export function recordRecallAttempt(entry: {
  lang: string;
  lessonId?: string;
  promptEn: string;
  targetAnswer: string;
  isCorrect: boolean;
}): MistakeStatEntry[] {
  const itemKey = normalizeMistakeKey(entry.lang, entry.targetAnswer);
  const now = Date.now();
  const nextStats = upsertMistakeStat({
    lang: entry.lang,
    lessonId: entry.lessonId,
    itemKey,
    promptEn: entry.promptEn,
    isMiss: !entry.isCorrect,
    now,
  });

  try {
    enqueueMistakeTelemetry({
      lang: entry.lang,
      lessonId: entry.lessonId || 'unknown',
      itemKey,
      promptEn: entry.promptEn,
      attempts: 1,
      misses: entry.isCorrect ? 0 : 1,
    });
  } catch {
    // Telemetry must never break local recall flow
  }

  return nextStats;
}

/**
 * Return the highest-miss curriculum items sorted by `misses` descending,
 * then `lastMissedAt` descending. Retains historical counts even after items are resolved.
 */
export function getTopMistakeStats(lang?: string, limit = 20): MistakeStatEntry[] {
  const safeLimit = Math.max(0, Math.floor(limit));
  if (safeLimit === 0) return [];
  return loadMistakeStats(lang)
    .filter((entry) => entry.misses > 0)
    .sort((a, b) => b.misses - a.misses || b.lastMissedAt - a.lastMissedAt)
    .slice(0, safeLimit);
}

/** Auto-save a missed Stage 4 sentence (deduplicated, capped at 40 active drill items) and record persistent aggregate stats. */
export function recordMistake(entry: Omit<MistakeItem, 'id' | 'missedAt'>): MistakeItem[] {
  const id = normalizeMistakeKey(entry.lang, entry.targetAnswer);
  const now = Date.now();
  const existing = loadMistakes().filter((m) => m.id !== id);
  const next: MistakeItem[] = [
    { ...entry, id, missedAt: now },
    ...existing,
  ].slice(0, MAX_MISTAKES);
  saveMistakes(next);

  upsertMistakeStat({
    lang: entry.lang,
    lessonId: entry.lessonId,
    itemKey: id,
    promptEn: entry.promptEn,
    promptAr: entry.promptAr,
    targetAnswer: entry.targetAnswer,
    isMiss: true,
    now,
  });

  try {
    enqueueMistakeTelemetry({
      lang: entry.lang,
      lessonId: entry.lessonId || 'unknown',
      itemKey: id,
      promptEn: entry.promptEn,
      attempts: 1,
      misses: 1,
    });
  } catch {
    // Telemetry must never break local mistake recording
  }

  return next;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function extractTargetFromItemKey(itemKey: string, fallback: string): string {
  const sepIdx = itemKey.indexOf('::');
  if (sepIdx >= 0) {
    const tail = itemKey.slice(sepIdx + 2).trim();
    if (tail) return tail;
  }
  return fallback;
}

/**
 * Returns all due mistake traps for "Today's 3-Minute Fix" (active drill items + SM-2 due entries from tb_mistake_stats.v1).
 */
export function getDueMistakeTraps(lang?: string, now = Date.now()): MistakeItem[] {
  const byId = new Map<string, MistakeItem>();

  for (const item of loadMistakes(lang)) {
    byId.set(item.id, item);
  }

  for (const stat of loadMistakeStats(lang)) {
    if (stat.misses <= 0) continue;
    if (byId.has(stat.itemKey)) continue;
    const isDue = typeof stat.nextReviewAt !== 'number' || stat.nextReviewAt <= now;
    if (!isDue) continue;

    const derivedTarget =
      stat.targetAnswer?.trim() || extractTargetFromItemKey(stat.itemKey, stat.promptEn);
    if (!derivedTarget) continue;

    byId.set(stat.itemKey, {
      id: stat.itemKey,
      lang: stat.lang,
      lessonId: stat.lessonId,
      promptAr: stat.promptAr || stat.promptEn || derivedTarget,
      promptEn: stat.promptEn || derivedTarget,
      targetAnswer: derivedTarget,
      missedAt: stat.lastMissedAt || now,
    });
  }

  return Array.from(byId.values())
    .sort((a, b) => b.missedAt - a.missedAt)
    .slice(0, MAX_MISTAKES);
}

/** Remove an item from the active Mistake Bank drill once answered correctly and advance its SM-2 review interval. */
export function resolveMistake(id: string, now = Date.now()): MistakeItem[] {
  const next = loadMistakes().filter((m) => m.id !== id);
  const stats = loadMistakeStats();
  let statsChanged = false;
  const nextStats = stats.map((entry) => {
    if (entry.itemKey !== id) return entry;
    statsChanged = true;
    const reps = (entry.repetitions ?? 0) + 1;
    const ease = Math.max(1.3, entry.easeFactor ?? 2.5);
    const prevInterval = entry.intervalDays ?? 0;
    const intervalDays =
      reps === 1 ? 1 : reps === 2 ? 3 : Math.max(4, Math.round((prevInterval || 3) * ease));
    return {
      ...entry,
      repetitions: reps,
      easeFactor: ease,
      intervalDays,
      nextReviewAt: now + intervalDays * DAY_MS,
    };
  });
  if (statsChanged) {
    saveMistakeStats(nextStats);
  }
  saveMistakes(next);
  return next;
}

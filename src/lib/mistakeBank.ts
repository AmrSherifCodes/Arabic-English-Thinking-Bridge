// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export const MISTAKE_BANK_STORAGE_KEY = 'tb_mistakes';
export const MISTAKE_BANK_CHANGE_EVENT = 'tb:mistakes-changed';
const MAX_MISTAKES = 40;

export interface MistakeItem {
  id: string;
  lang: string;
  promptAr: string;
  promptEn: string;
  targetAnswer: string;
  hintAr?: string;
  hintEn?: string;
  missedAt: number;
}

function normalizeKey(lang: string, targetAnswer: string): string {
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
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(MISTAKE_BANK_CHANGE_EVENT));
    }
  } catch {
    // Ignore storage write errors
  }
}

/** Auto-save a missed Stage 4 sentence (deduplicated, capped at 40 items). */
export function recordMistake(entry: Omit<MistakeItem, 'id' | 'missedAt'>): MistakeItem[] {
  const id = normalizeKey(entry.lang, entry.targetAnswer);
  const existing = loadMistakes().filter((m) => m.id !== id);
  const next: MistakeItem[] = [
    { ...entry, id, missedAt: Date.now() },
    ...existing,
  ].slice(0, MAX_MISTAKES);
  saveMistakes(next);
  return next;
}

/** Remove an item once the learner answers it correctly in the Mistake Bank drill. */
export function resolveMistake(id: string): MistakeItem[] {
  const next = loadMistakes().filter((m) => m.id !== id);
  saveMistakes(next);
  return next;
}

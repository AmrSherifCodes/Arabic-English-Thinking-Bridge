// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export type AgeBand = 'child' | 'youth' | 'adult';

export const AGE_PROFILE_STORAGE_KEY = 'tb.ageProfile.v1';
export const V14_INTRO_SEEN_KEY = 'tb.v14IntroSeen.v1';

export interface AgeProfileState {
  ageBand: AgeBand;
  updatedAtISO: string;
}

export function loadAgeProfile(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): AgeProfileState | null {
  try {
    const raw = storage?.getItem(AGE_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AgeProfileState>;
    if (
      parsed &&
      (parsed.ageBand === 'child' || parsed.ageBand === 'youth' || parsed.ageBand === 'adult')
    ) {
      return {
        ageBand: parsed.ageBand,
        updatedAtISO: typeof parsed.updatedAtISO === 'string' ? parsed.updatedAtISO : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAgeProfile(
  ageBand: AgeBand,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): AgeProfileState {
  const next: AgeProfileState = {
    ageBand,
    updatedAtISO: new Date().toISOString(),
  };
  try {
    storage?.setItem(AGE_PROFILE_STORAGE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function isChildProfile(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): boolean {
  return loadAgeProfile(storage)?.ageBand === 'child';
}

export function hasSeenV14Intro(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): boolean {
  try {
    return storage?.getItem(V14_INTRO_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markV14IntroSeen(
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): void {
  try {
    storage?.setItem(V14_INTRO_SEEN_KEY, 'true');
  } catch {}
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

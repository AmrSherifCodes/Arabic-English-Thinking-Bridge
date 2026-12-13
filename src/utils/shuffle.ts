// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Unbiased Fisher-Yates (Knuth) shuffle.
 * Returns a new shuffled array without mutating the input.
 */
export function fisherYatesShuffle<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface ShuffledMcq<T> {
  options: T[];
  correctIndex: number;
}

/**
 * Shuffles MCQ options with unbiased Fisher-Yates and tracks the updated correctIndex.
 */
export function shuffleMcqOptions<T>(
  options: readonly T[],
  correctIndex: number,
  rng: () => number = Math.random
): ShuffledMcq<T> {
  if (options.length <= 1) {
    return { options: [...options], correctIndex: Math.max(0, Math.min(correctIndex, options.length - 1)) };
  }

  const indexed = options.map((option, index) => ({ option, isCorrect: index === correctIndex }));
  const shuffled = fisherYatesShuffle(indexed, rng);
  const nextCorrectIndex = shuffled.findIndex((entry) => entry.isCorrect);

  return {
    options: shuffled.map((entry) => entry.option),
    correctIndex: nextCorrectIndex >= 0 ? nextCorrectIndex : 0,
  };
}

export interface DerangedMatchingColumns<T> {
  left: T[];
  right: T[];
}

/**
 * Shuffles both left and right matching columns with unbiased Fisher-Yates
 * and enforces a strict derangement (right[i].id !== left[i].id for all i)
 * whenever pairs.length >= 2 so no item sits directly opposite its own match.
 */
export function buildDerangedMatchingColumns<T extends { id: string }>(
  pairs: readonly T[],
  rng: () => number = Math.random
): DerangedMatchingColumns<T> {
  const left = fisherYatesShuffle(pairs, rng);
  if (left.length <= 1) {
    return { left, right: [...left] };
  }

  for (let attempt = 0; attempt < 32; attempt += 1) {
    const candidate = fisherYatesShuffle(pairs, rng);
    if (candidate.every((item, idx) => item.id !== left[idx].id)) {
      return { left, right: candidate };
    }
  }

  // Guaranteed single-cycle Sattolo derangement fallback (every index moves)
  const right = [...left];
  for (let i = right.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * i);
    [right[i], right[j]] = [right[j], right[i]];
  }
  return { left, right };
}

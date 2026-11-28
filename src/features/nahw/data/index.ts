// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { NahwLevel } from '../types';
import { NAHW_LEVELS_1_TO_5 } from './levels1to5';
import { NAHW_LEVELS_6_TO_10 } from './levels6to10';

export const NAHW_LEVELS: NahwLevel[] = [...NAHW_LEVELS_1_TO_5, ...NAHW_LEVELS_6_TO_10];

export function getNahwLevelById(levelId: number): NahwLevel | undefined {
  return NAHW_LEVELS.find((l) => l.id === levelId);
}

export { SARF_ROOT_PRESETS, QUICK_IRAB_KEYS } from './sarfRoots';

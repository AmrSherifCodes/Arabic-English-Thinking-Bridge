// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  WEEKLY_MILESTONES,
  claimWeeklyMilestoneChest,
  createDefaultGoalsState,
  evaluateStreakContinuity,
  getLastSevenDaysSummary,
  recordGoalActivity,
} from './goalsEngine';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('Daily & Weekly Goals Engine v14', () => {
  it('consumes a streak shield automatically when 1 day is missed', () => {
    const base = createDefaultGoalsState(new Date('2026-12-01T10:00:00Z'));
    base.streakDays = 5;
    base.lastActiveDate = '2026-12-01';

    const shielded = evaluateStreakContinuity(base, '2026-12-03', true);
    assert.equal(shielded.consumedShield, true);
    assert.equal(shielded.nextStreak, 6);

    const unshielded = evaluateStreakContinuity(base, '2026-12-03', false);
    assert.equal(unshielded.consumedShield, false);
    assert.equal(unshielded.nextStreak, 1);
  });

  it('tracks daily points, 7-day consistency bar, and unlocks weekly chest', () => {
    const storage = createMemoryStorage();
    const fixedNow = new Date('2026-12-03T12:00:00Z');
    const langMilestone = WEEKLY_MILESTONES.find((m) => m.kind === 'language')!;

    for (let i = 0; i < langMilestone.targetCount; i += 1) {
      recordGoalActivity('language', 1, { now: fixedNow, storage, pointsPerUnit: 20 });
    }

    const res = recordGoalActivity('general', 1, { now: fixedNow, storage, pointsPerUnit: 5 });
    const sevenDays = getLastSevenDaysSummary(res.state, fixedNow);
    assert.equal(sevenDays.length, 7);
    assert.equal(sevenDays[6].goalMet, true);

    const claim = claimWeeklyMilestoneChest(langMilestone.id, storage, fixedNow);
    assert.equal(claim.ok, true);
    assert.equal(claim.coinsEarned, langMilestone.rewardCoins);

    // Second claim in same week must fail
    const duplicate = claimWeeklyMilestoneChest(langMilestone.id, storage, fixedNow);
    assert.equal(duplicate.ok, false);
  });
});

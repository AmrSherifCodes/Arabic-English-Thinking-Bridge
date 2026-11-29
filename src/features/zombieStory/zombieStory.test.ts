// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import assert from 'node:assert/strict';
import {
  USER_PREFS_STORAGE_KEY,
  updateUserPreferences,
} from '../../utils/userPreferences';
import {
  CEFR_TIMER_SECONDS,
  REQUIRED_NODE_IDS,
  ZOMBIE_STORY_LANGUAGES,
  ZOMBIE_STORY_STORAGE_KEY,
  applyOutcome,
  createInitialStoryState,
  getHintPolicy,
  getTimerSecondsForLevel,
  loadZombieStoryPack,
  loadZombieStoryState,
  resolveEnding,
  resolveInitialCefr,
  resolveInitialLanguage,
  saveZombieStoryState,
  validateStoryGraph,
} from './engine';

type TestRunnerFn = (name: string, fn: () => void | Promise<void>) => unknown;
const runner = process.env.VITEST ? await import('vitest') : await import('node:test');
const describe: TestRunnerFn = runner.describe as TestRunnerFn;
const it: TestRunnerFn = runner.it as TestRunnerFn;

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('The Last Crossing — Special Zombie Edition', () => {
  it('validates all 5 language story packs with identical 13-node graphs and Acts 1-5 coverage', async () => {
    assert.deepEqual([...ZOMBIE_STORY_LANGUAGES], ['en', 'de', 'fr', 'es', 'it']);

    const expectedIds = [...REQUIRED_NODE_IDS].sort();

    for (const lang of ZOMBIE_STORY_LANGUAGES) {
      const pack = await loadZombieStoryPack(lang);
      const validation = validateStoryGraph(pack);

      assert.equal(
        validation.valid,
        true,
        `${lang} story graph failed validation: ${validation.errors.join('; ')}`
      );
      assert.deepEqual(validation.actsCovered, [1, 2, 3, 4, 5]);
      assert.deepEqual(
        Object.keys(pack.nodes).sort(),
        expectedIds,
        `${lang} must match exact shared node IDs`
      );
    }
  });

  it('enforces CEFR adaptive timer windows (20s / 14s / 9s) and hint policies', () => {
    assert.equal(CEFR_TIMER_SECONDS.A0, 20);
    assert.equal(CEFR_TIMER_SECONDS.A1, 20);
    assert.equal(CEFR_TIMER_SECONDS.A2, 14);
    assert.equal(CEFR_TIMER_SECONDS.B1, 14);
    assert.equal(CEFR_TIMER_SECONDS.B2, 9);
    assert.equal(CEFR_TIMER_SECONDS.C1, 9);

    assert.equal(getTimerSecondsForLevel('A0'), 20);
    assert.equal(getTimerSecondsForLevel('B1'), 14);
    assert.equal(getTimerSecondsForLevel('C1'), 9);

    assert.equal(getHintPolicy('A0'), 'full');
    assert.equal(getHintPolicy('A1'), 'full');
    assert.equal(getHintPolicy('A2'), 'keywords');
    assert.equal(getHintPolicy('B1'), 'keywords');
    assert.equal(getHintPolicy('B2'), 'immersion');
    assert.equal(getHintPolicy('C1'), 'immersion');

    assert.equal(resolveInitialCefr('PRE-A0'), 'A0');
    assert.equal(resolveInitialCefr('C2'), 'C1');
  });

  it('commits silence timeouts immediately, logs memory flags, and persists under tb.zombieStory.v1', async () => {
    const pack = await loadZombieStoryPack('en');
    const storage = createMemoryStorage();
    const initial = createInitialStoryState('en', 'B2');

    const node1 = pack.nodes.act1_dusk_notebook;
    assert.equal(node1.kind, 'dialogue_timed');
    if (node1.kind !== 'dialogue_timed') return;

    const { nextState, toasts } = applyOutcome(initial, pack, {
      nodeId: node1.id,
      choiceId: node1.onTimeout.id,
      timedOut: true,
      delta: node1.onTimeout.delta,
      defaultNextNodeId: node1.onTimeout.nextNodeId,
      conditionalNext: node1.onTimeout.conditionalNext,
    });

    assert.equal(nextState.history.length, 1);
    assert.equal(nextState.history[0].timedOut, true);
    assert.equal(nextState.currentNodeId, 'act1_gate_bargain');
    assert.ok(nextState.memoryFlags.includes('stayed_silent_at_siren'));
    assert.equal(nextState.trust, 52); // 60 - 8
    assert.ok(toasts.some((t) => t.variant === 'memory'));

    saveZombieStoryState(nextState, storage);
    const reloaded = loadZombieStoryState(storage);
    assert.ok(reloaded);
    assert.equal(reloaded.currentNodeId, 'act1_gate_bargain');
    assert.equal(reloaded.history[0].timedOut, true);
    assert.ok(storage.getItem(ZOMBIE_STORY_STORAGE_KEY));
  });

  it('routes Act 3 exit conditionally based on Checkpoint 04 Doc 3 moral choice', async () => {
    const pack = await loadZombieStoryPack('de');
    const base = createInitialStoryState('de', 'A2');

    const doc3 = pack.nodes.act2_doc3_moral_trap;
    const door = pack.nodes.act3_scavenge_door;
    assert.equal(doc3.kind, 'checkpoint_inspect');
    assert.equal(door.kind, 'scavenge_translate');
    if (doc3.kind !== 'checkpoint_inspect' || door.kind !== 'scavenge_translate') return;

    // Path 1: Spared father at Checkpoint 04 -> Act 4 Ally Gate
    const spared = applyOutcome(base, pack, {
      nodeId: doc3.id,
      choiceId: doc3.actions.approve.id,
      timedOut: false,
      delta: doc3.actions.approve.delta,
      defaultNextNodeId: doc3.actions.approve.nextNodeId,
    }).nextState;
    assert.ok(spared.memoryFlags.includes('spared_father_at_gate'));

    const doorCorrect = door.options.find((o) => o.isCorrect)!;
    const afterDoorAlly = applyOutcome(spared, pack, {
      nodeId: door.id,
      choiceId: doorCorrect.id,
      timedOut: false,
      delta: doorCorrect.delta,
      defaultNextNodeId: doorCorrect.nextNodeId,
      conditionalNext: doorCorrect.conditionalNext,
    }).nextState;
    assert.equal(afterDoorAlly.currentNodeId, 'act4_gate_ally');
    assert.equal(afterDoorAlly.currentAct, 4);

    // Path 2: Denied sick boy -> Act 4 Bottleneck
    const denied = applyOutcome(base, pack, {
      nodeId: doc3.id,
      choiceId: doc3.actions.deny.id,
      timedOut: false,
      delta: doc3.actions.deny.delta,
      defaultNextNodeId: doc3.actions.deny.nextNodeId,
    }).nextState;

    const afterDoorBottleneck = applyOutcome(denied, pack, {
      nodeId: door.id,
      choiceId: doorCorrect.id,
      timedOut: false,
      delta: doorCorrect.delta,
      defaultNextNodeId: doorCorrect.nextNodeId,
      conditionalNext: doorCorrect.conditionalNext,
    }).nextState;
    assert.equal(afterDoorBottleneck.currentNodeId, 'act4_gate_bottleneck');
  });

  it('injures Sami when pharmacy noise spikes with 0 meds remaining', async () => {
    const pack = await loadZombieStoryPack('fr');
    const vialNode = pack.nodes.act3_scavenge_vial;
    assert.equal(vialNode.kind, 'scavenge_translate');
    if (vialNode.kind !== 'scavenge_translate') return;

    const wrongOption = vialNode.options.find((o) => !o.isCorrect)!;
    const state = {
      ...createInitialStoryState('fr', 'B1'),
      supplies: { meds: 1, food: 2, battery: 1 },
    };

    const { nextState, toasts } = applyOutcome(state, pack, {
      nodeId: vialNode.id,
      choiceId: wrongOption.id,
      timedOut: false,
      delta: wrongOption.delta,
      defaultNextNodeId: wrongOption.nextNodeId,
    });

    assert.equal(nextState.supplies.meds, 0);
    assert.equal(nextState.companions.sami, 'injured');
    assert.ok(nextState.memoryFlags.includes('sami_injured_pharmacy'));
    assert.ok(toasts.some((t) => t.textEn.includes('Sami injured')));
  });

  it('deterministically resolves all 4 distinct endings', () => {
    const base = createInitialStoryState('es', 'A1');

    // Ending A: High Trust + Dr. Nadia Alive
    assert.equal(
      resolveEnding({
        ...base,
        trust: 78,
        alertLevel: 30,
        companions: { lina: 'alive', nadia: 'alive', sami: 'alive' },
      }),
      'dawn_over_harbor'
    );

    // Ending B: High Trust + High Cost (Nadia separated/dead)
    assert.equal(
      resolveEnding({
        ...base,
        trust: 68,
        alertLevel: 40,
        companions: { lina: 'alive', nadia: 'separated', sami: 'alive' },
      }),
      'the_heavy_coat'
    );

    // Ending C: Low Trust / Hardened Pragmatist
    assert.equal(
      resolveEnding({
        ...base,
        trust: 30,
        alertLevel: 25,
        memoryFlags: ['cut_everyone_loose'],
      }),
      'cold_water'
    );

    // Ending D: Maxed Alert & 0 Meds -> Irreversible Sacrifice
    assert.equal(
      resolveEnding({
        ...base,
        trust: 80,
        alertLevel: 95,
        supplies: { meds: 0, food: 1, battery: 0 },
      }),
      'the_empty_ticket'
    );
  });

  it('reads tb.userPrefs.v1 targetLanguage cleanly without mutating user preferences', () => {
    const storage = createMemoryStorage();
    updateUserPreferences({ targetLanguage: 'it' }, storage);
    const before = storage.getItem(USER_PREFS_STORAGE_KEY);

    const resolved = resolveInitialLanguage(undefined, storage);
    assert.equal(resolved, 'it');

    const after = storage.getItem(USER_PREFS_STORAGE_KEY);
    assert.equal(after, before, 'zombieStory must never mutate tb.userPrefs.v1');
  });
});

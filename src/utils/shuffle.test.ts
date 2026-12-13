// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDerangedMatchingColumns,
  fisherYatesShuffle,
  shuffleMcqOptions,
} from './shuffle';

test('fisherYatesShuffle preserves elements without mutating input and varies order across 100 runs', () => {
  const original = ['A', 'B', 'C', 'D'];
  const snapshot = [...original];
  const firstPositions = new Set<string>();

  for (let i = 0; i < 100; i += 1) {
    const shuffled = fisherYatesShuffle(original);
    assert.deepEqual(original, snapshot, 'input array must not be mutated');
    assert.equal(shuffled.length, original.length);
    assert.deepEqual([...shuffled].sort(), [...original].sort());
    firstPositions.add(shuffled[0]);
  }

  assert.equal(
    firstPositions.size,
    original.length,
    `expected all ${original.length} items to appear at index 0 across 100 runs, saw ${[...firstPositions].join(', ')}`
  );
});

test('MCQ Q1 shuffle distributes correctIndex across all positions over 100 iterations', () => {
  const q1Options = ['Correct Answer', 'Distractor B', 'Distractor C', 'Distractor D'];
  const counts = [0, 0, 0, 0];

  for (let i = 0; i < 100; i += 1) {
    const { options, correctIndex } = shuffleMcqOptions(q1Options, 0);
    assert.equal(options.length, 4);
    assert.equal(options[correctIndex], 'Correct Answer', 'correctIndex must point to the correct option');
    counts[correctIndex] += 1;
  }

  for (let pos = 0; pos < counts.length; pos += 1) {
    assert.ok(
      counts[pos] > 0,
      `expected MCQ Q1 correct answer to land on index ${pos} at least once in 100 runs (counts=${JSON.stringify(counts)})`
    );
  }
  assert.ok(
    counts[0] < 60,
    `MCQ Q1 correct answer should not be locked to index 0 (counts=${JSON.stringify(counts)})`
  );
});

test('Matching board derangement produces 0 same-row direct matches across 100 iterations', () => {
  const stage4aPairs = [
    { id: 'p1', target: 'Good morning', arabic: 'صباح الخير' },
    { id: 'p2', target: 'Thank you', arabic: 'شكراً لك' },
    { id: 'p3', target: 'How are you?', arabic: 'أخبارك إيه؟' },
    { id: 'p4', target: 'See you soon', arabic: 'أشوفك قريب' },
  ];

  const leftRow0Ids = new Set<string>();
  const rightRow0Ids = new Set<string>();

  for (let run = 0; run < 100; run += 1) {
    const { left, right } = buildDerangedMatchingColumns(stage4aPairs);
    assert.equal(left.length, stage4aPairs.length);
    assert.equal(right.length, stage4aPairs.length);

    for (let row = 0; row < left.length; row += 1) {
      assert.notEqual(
        right[row].id,
        left[row].id,
        `run ${run} row ${row} had direct opposite match (${left[row].id})`
      );
    }

    leftRow0Ids.add(left[0].id);
    rightRow0Ids.add(right[0].id);
  }

  assert.ok(leftRow0Ids.size >= 3, `expected left column to be shuffled across runs, saw ${leftRow0Ids.size} unique row-0 items`);
  assert.ok(rightRow0Ids.size >= 3, `expected right column to be shuffled across runs, saw ${rightRow0Ids.size} unique row-0 items`);
});

test('Matching derangement handles 2-pair boards and worst-case constant RNG via Sattolo fallback', () => {
  const twoPairs = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ];
  for (let run = 0; run < 100; run += 1) {
    const { left, right } = buildDerangedMatchingColumns(twoPairs);
    assert.notEqual(right[0].id, left[0].id);
    assert.notEqual(right[1].id, left[1].id);
  }

  // Constant RNG forces rejection sampling to always produce identity, exercising Sattolo fallback
  const fourPairs = [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }];
  const { left, right } = buildDerangedMatchingColumns(fourPairs, () => 0.9999);
  for (let i = 0; i < left.length; i += 1) {
    assert.notEqual(right[i].id, left[i].id);
  }
});

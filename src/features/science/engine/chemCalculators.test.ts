// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBeerLambert,
  calculateDilution,
  calculateHendersonHasselbalch,
  calculateMolarity,
  convertPpmPpb,
} from './chemCalculators';

describe('Science+ Deterministic Chemistry Calculators', () => {
  it('computes Molarity M = (mass / Mw) / V(L)', () => {
    // 5.844 g NaCl (Mw = 58.44) in 100 mL (0.1 L) = 1 M
    const res = calculateMolarity(5.844, 58.44, 100);
    assert.equal(res.ok, true);
    assert.ok(res.primaryValue.startsWith('1 mol/L'));
    assert.equal(res.stepsAr.length, 3);
  });

  it('computes Dilution M1*V1 = M2*V2 and validates M1 >= M2', () => {
    const res = calculateDilution(2, 0.5, 200);
    assert.equal(res.ok, true);
    assert.equal(res.primaryValue, '50 mL');

    const invalid = calculateDilution(0.5, 2, 100);
    assert.equal(invalid.ok, false);
  });

  it('converts ppm <-> ppb and reports molarity', () => {
    const res = convertPpmPpb(2.5, 'ppm', 58.44);
    assert.equal(res.ok, true);
    assert.ok(res.primaryValue.includes('2500 ppb'));

    const rev = convertPpmPpb(500, 'ppb', 58.44);
    assert.equal(rev.ok, true);
    assert.ok(rev.primaryValue.includes('0.5 ppm'));
  });

  it('computes Henderson-Hasselbalch pH/pOH for equal conjugate pair', () => {
    const res = calculateHendersonHasselbalch(4.76, 0.1, 0.1);
    assert.equal(res.ok, true);
    assert.ok(res.primaryValue.includes('pH = 4.76'));
    assert.ok(res.primaryValue.includes('pOH = 9.24'));
  });

  it('computes Beer-Lambert absorbance A = epsilon * b * c', () => {
    const res = calculateBeerLambert(1000, 1, 0.001);
    assert.equal(res.ok, true);
    assert.ok(res.primaryValue.includes('A = 1'));
    assert.ok(res.primaryValue.includes('10%'));
  });
});

// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HADITH_VAULT_COST,
  createDefaultEconomyState,
  purchaseHadithSecretVault,
  saveEconomyState,
} from './economy';
import {
  HIDDEN_MODULE_IDS,
  getDisplayedModuleIds,
  isHadithVaultUnlocked,
  setHadithVaultUnlocked,
} from '../../app/modules';
import { buildAchievementCardSvg } from '../../utils/shareAchievementCard';

function installMockWindowStorage() {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(k: string) {
      return store.get(k) ?? null;
    },
    key(i: number) {
      return Array.from(store.keys())[i] ?? null;
    },
    removeItem(k: string) {
      store.delete(k);
    },
    setItem(k: string, v: string) {
      store.set(k, v);
    },
  };

  const g = globalThis as Record<string, unknown>;
  const prevStorage = g.localStorage;
  const prevWindow = g.window;
  g.localStorage = storage;
  g.window = {
    localStorage: storage,
    dispatchEvent: () => true,
  };
  return () => {
    g.localStorage = prevStorage;
    g.window = prevWindow;
  };
}

describe('Phase 2: Hadith 2,500-Coin Secret Vault & Viral Canvas Share Cards', () => {
  it('requires exactly 2,500 Bridge Coins to unlock Secret Hadith Vault while keeping Hadith hidden from default pickers', () => {
    const restore = installMockWindowStorage();
    try {
      assert.equal(HADITH_VAULT_COST, 2500);
      assert.ok(HIDDEN_MODULE_IDS.includes('hadith'), 'hadith must remain hidden from normal pickers');
      assert.equal(isHadithVaultUnlocked(), false);

      // With 1,200 coins -> rejected with remainingCoinsNeeded = 1300
      saveEconomyState({ ...createDefaultEconomyState(), coins: 1200 });
      const failRes = purchaseHadithSecretVault();
      assert.equal(failRes.ok, false);
      assert.equal(failRes.reason, 'insufficient_coins');
      assert.equal(failRes.remainingCoinsNeeded, 1300);
      assert.equal(isHadithVaultUnlocked(), false);

      // With 2,650 coins -> succeeds, deducts 2,500, leaves 150, marks vault unlocked forever
      saveEconomyState({ ...createDefaultEconomyState(), coins: 2650 });
      const okRes = purchaseHadithSecretVault();
      assert.equal(okRes.ok, true);
      assert.equal(okRes.alreadyUnlocked, false);
      assert.equal(okRes.state.coins, 150);
      assert.equal(isHadithVaultUnlocked(), true);
      assert.ok(okRes.state.coinHistory[0].delta === -2500);

      // Idempotent second call does not deduct coins again
      const repeatRes = purchaseHadithSecretVault();
      assert.equal(repeatRes.ok, true);
      assert.equal(repeatRes.alreadyUnlocked, true);
      assert.equal(repeatRes.state.coins, 150);

      // Hadith stays hidden from default displayed modules even after secret vault unlock
      assert.equal(getDisplayedModuleIds().includes('hadith'), false);

      setHadithVaultUnlocked(false);
      assert.equal(isHadithVaultUnlocked(), false);
    } finally {
      restore();
    }
  });

  it('builds safe, escaped 1080x1080 viral share cards for level-up and band-mastery milestones', () => {
    const svg = buildAchievementCardSvg({
      kind: 'band-mastery',
      titleAr: 'رحلتي في جسر التفكير · مسار B1',
      titleEn: 'My Thinking Bridge Journey · B1',
      headline: 'المستوى 41 من 100',
      subtitle: 'السفر والزمن والتواصل <A1 & C1>',
      stars: 3,
      isArabic: true,
    });
    assert.ok(svg.includes('width="1080" height="1080"'));
    assert.ok(svg.includes('tb-eg.vercel.app'));
    assert.ok(svg.includes('&lt;A1 &amp; C1&gt;'), 'XML entities must be escaped cleanly');
    assert.ok(!svg.includes('<script'), 'Card markup must never contain scripts');
  });
});

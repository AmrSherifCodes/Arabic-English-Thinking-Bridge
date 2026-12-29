// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { COMMS_ERAS, COMMS_MISSIONS, getNextMissionAfter } from './missionsData';
import {
  completeCommsMission,
  getCurrentMission,
  getMissionStatus,
  getTimelineProgressSummary,
  isEraChestUnlocked,
  isMissionUnlocked,
  loadCommsTimelineState,
  setAllMissionsUnlocked,
  toggleAllMissionsUnlocked,
} from './timelineEngine';
import {
  MISSION_BASE_COINS,
  MISSION_BOSS_BONUS_COINS,
  MISSION_FIRST_CLEAR_BONUS,
  MISSION_STAR_BONUS_COINS,
  awardArcadeWinCoins,
  awardMissionCompletion,
  consumeHintToken,
  consumeShield,
  equipCommsBadge,
  loadEconomyState,
  purchaseCommsBadge,
  purchaseMissionFastTrack,
  purchasePowerUp,
} from '../gamification/economy';
import { CommsTimelineView } from './CommsTimelineView';
import { CommsMissionRunner } from './CommsMissionRunner';
import { CommunityChannelsCard } from './CommunityChannelsCard';
import { ThemeShopModal } from '../gamification/ThemeShopModal';
import { WHATSAPP_CHANNEL_URL, YOUTUBE_CHANNEL_URL } from '../../config/supporterConfig';
import { getSafeExternalUrl } from '../../utils/safeExternalUrl';
import { normalizeTileWord, tokenizeTargetSentence } from '../../utils/sentenceBuilderHelper';
import { createInitialProgressionState } from '../../progression/engine';

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;

function installMemoryBrowserEnv() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage: mockStorage,
      dispatchEvent: () => true,
      addEventListener: () => {},
      removeEventListener: () => {},
    },
    configurable: true,
    writable: true,
  });
}

describe('A-to-Z Comms Missions Timeline, Fun Coins & Community Channels', () => {
  beforeEach(() => {
    installMemoryBrowserEnv();
  });

  it('1. contains all 26 sequential A-Z missions across 5 eras with valid turns and solvable chips', () => {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    assert.equal(COMMS_MISSIONS.length, 26);
    assert.equal(COMMS_ERAS.length, 5);

    const bosses = COMMS_MISSIONS.filter((m) => m.isBoss).map((m) => m.letter);
    assert.deepEqual(bosses, ['E', 'J', 'O', 'T', 'Z']);

    const seenIds = new Set<string>();
    COMMS_MISSIONS.forEach((mission, idx) => {
      assert.equal(mission.letter, alphabet[idx]);
      assert.equal(mission.index, idx + 1);
      assert.ok(!seenIds.has(mission.id), `Duplicate mission id ${mission.id}`);
      seenIds.add(mission.id);

      assert.ok(mission.titleAr.trim().length > 0);
      assert.ok(mission.titleEn.trim().length > 0);
      assert.ok(mission.briefingAr.trim().length > 0);
      assert.ok(mission.briefingEn.trim().length > 0);
      assert.ok(mission.keyPhrases.length >= 3, `Expected >= 3 keyPhrases on ${mission.letter}`);
      assert.ok(
        mission.turns.length >= (mission.isBoss ? 4 : 3),
        `Expected sufficient turns on ${mission.letter}`
      );

      for (const turn of mission.turns) {
        if (turn.kind === 'dialogue_reply') {
          assert.equal(turn.choices.length, 3, `Expected 3 choices on ${turn.id}`);
          const optimalCount = turn.choices.filter((c) => c.isOptimal).length;
          assert.equal(optimalCount, 1, `Expected exactly 1 optimal choice on ${turn.id}`);
        } else {
          const targetTokens = tokenizeTargetSentence(turn.targetSentence);
          const chipCounts = new Map<string, number>();
          for (const chip of turn.wordChips) {
            const key = normalizeTileWord(chip);
            chipCounts.set(key, (chipCounts.get(key) || 0) + 1);
          }
          const reqCounts = new Map<string, number>();
          for (const tok of targetTokens) {
            const key = normalizeTileWord(tok);
            reqCounts.set(key, (reqCounts.get(key) || 0) + 1);
          }
          for (const [reqKey, count] of reqCounts.entries()) {
            assert.ok(
              (chipCounts.get(reqKey) || 0) >= count,
              `Turn ${turn.id} missing wordChip for "${reqKey}"`
            );
          }
        }
      }
    });

    assert.equal(getNextMissionAfter('comms-mission-a')?.letter, 'B');
    assert.equal(getNextMissionAfter('comms-mission-z'), null);
  });

  it('2. progresses sequentially A->B->E, and allows free full unlock without spending coins', () => {
    const econ = loadEconomyState();
    let timeline = loadCommsTimelineState();

    assert.equal(isMissionUnlocked(COMMS_MISSIONS[0], timeline, econ), true);
    assert.equal(isMissionUnlocked(COMMS_MISSIONS[1], timeline, econ), false);
    assert.equal(getCurrentMission(timeline, econ).letter, 'A');
    assert.equal(getMissionStatus(COMMS_MISSIONS[0], timeline, econ), 'current');
    assert.equal(getMissionStatus(COMMS_MISSIONS[1], timeline, econ), 'locked');

    const c1 = completeCommsMission('comms-mission-a', 96);
    assert.equal(c1.isFirstClear, true);
    timeline = c1.state;

    assert.equal(isMissionUnlocked(COMMS_MISSIONS[1], timeline, econ), true);
    assert.equal(getCurrentMission(timeline, econ).letter, 'B');
    assert.equal(getMissionStatus(COMMS_MISSIONS[0], timeline, econ), 'completed');

    // Free Full-Unlock Toggle unlocks all 26 missions (including Z) with 0 coins spent!
    assert.equal(econ.coins, 0);
    const unlockedAll = setAllMissionsUnlocked(true);
    assert.equal(unlockedAll.allMissionsUnlocked, true);
    for (const mission of COMMS_MISSIONS) {
      assert.equal(
        isMissionUnlocked(mission, unlockedAll, econ),
        true,
        `Mission ${mission.letter} should be unlocked when allMissionsUnlocked=true`
      );
    }

    const toggledBack = toggleAllMissionsUnlocked();
    assert.equal(toggledBack.allMissionsUnlocked, false);
    assert.equal(isMissionUnlocked(COMMS_MISSIONS[25], toggledBack, econ), false);

    // Completing Boss E unlocks Era 1 chest
    assert.equal(isEraChestUnlocked(COMMS_ERAS[0], toggledBack), false);
    const bossDone = completeCommsMission('comms-mission-e', 90);
    assert.equal(isEraChestUnlocked(COMMS_ERAS[0], bossDone.state), true);

    const summary = getTimelineProgressSummary(bossDone.state, econ);
    assert.equal(summary.totalCount, 26);
    assert.equal(summary.completedCount, 2);
  });

  it('3. handles fun Bridge Coins awards, power-ups, fast-track, badges, and coinHistory', () => {
    // 3-star first clear on Mission A
    const m1 = awardMissionCompletion('comms-mission-a', 100, {
      isBoss: false,
      firstClear: true,
      titleAr: 'الوصول والمطار',
      titleEn: 'Arrival',
    });
    const expectedM1 = MISSION_BASE_COINS + MISSION_STAR_BONUS_COINS + MISSION_FIRST_CLEAR_BONUS;
    assert.equal(m1.starsEarned, 3);
    assert.equal(m1.coinsEarned, expectedM1);
    assert.equal(m1.state.coins, expectedM1);

    // Earn more fun coins to test power-ups + 2x boost + badge + fast-track
    awardArcadeWinCoins(true); // +80
    const buyBoost = purchasePowerUp('double-coin-boost'); // -80
    assert.equal(buyBoost.ok, true);
    assert.equal(buyBoost.state.doubleCoinBoosts, 1);

    const bossRes = awardMissionCompletion('comms-mission-e', 98, {
      isBoss: true,
      firstClear: true,
      useBoost: true,
      titleAr: 'الطوارئ',
      titleEn: 'Emergency',
    });
    const rawBoss =
      MISSION_BASE_COINS +
      MISSION_BOSS_BONUS_COINS +
      MISSION_STAR_BONUS_COINS +
      MISSION_FIRST_CLEAR_BONUS;
    assert.equal(bossRes.boostUsed, true);
    assert.equal(bossRes.coinsEarned, rawBoss * 2);
    assert.equal(bossRes.state.doubleCoinBoosts, 0);

    // Hint & Shield consumption
    const buyHints = purchasePowerUp('hint-pack');
    assert.equal(buyHints.ok, true);
    const afterHint = consumeHintToken();
    assert.equal(afterHint.ok, true);
    const afterShield = consumeShield();
    assert.equal(afterShield.ok, true);

    // Fast-track Mission D with coins
    const ft = purchaseMissionFastTrack('comms-mission-d', 75);
    assert.equal(ft.ok, true);
    assert.equal(
      isMissionUnlocked(COMMS_MISSIONS[3], loadCommsTimelineState(), loadEconomyState()),
      true
    );

    // Comms badge purchase & equip
    const badgeBuy = purchaseCommsBadge('street-connector');
    assert.equal(badgeBuy.ok, true);
    assert.equal(badgeBuy.state.equippedBadge, 'street-connector');
    const reEquip = equipCommsBadge('rookie-signal');
    assert.equal(reEquip.equippedBadge, 'rookie-signal');

    assert.ok(loadEconomyState().coinHistory.length >= 5);
  });

  it('4. validates YouTube & WhatsApp channel URLs and Zero-Arabic-Leak in English SSR mode', () => {
    assert.equal(
      WHATSAPP_CHANNEL_URL,
      'https://whatsapp.com/channel/0029Vb9ea0zHFxP1Ap5YnM2e'
    );
    assert.ok(getSafeExternalUrl(WHATSAPP_CHANNEL_URL));
    assert.ok(getSafeExternalUrl(YOUTUBE_CHANNEL_URL));

    const promoHtml = renderToStaticMarkup(
      React.createElement(CommunityChannelsCard, { isArabic: false })
    );
    assert.ok(promoHtml.includes(WHATSAPP_CHANNEL_URL));
    assert.ok(promoHtml.includes('@sciamrsherif'));
    assert.equal(ARABIC_SCRIPT_RE.test(promoHtml), false, 'CommunityChannelsCard leaked Arabic');

    const timelineHtml = renderToStaticMarkup(
      React.createElement(CommsTimelineView, {
        isArabic: false,
        progression: createInitialProgressionState(),
        onStartMission: () => {},
        onOpenShop: () => {},
      })
    );
    assert.ok(timelineHtml.includes('Unlock All Missions Free'));
    assert.ok(timelineHtml.includes(WHATSAPP_CHANNEL_URL));
    assert.equal(ARABIC_SCRIPT_RE.test(timelineHtml), false, 'CommsTimelineView leaked Arabic');

    const runnerHtml = renderToStaticMarkup(
      React.createElement(CommsMissionRunner, {
        mission: COMMS_MISSIONS[0],
        isArabic: false,
        onClose: () => {},
        onMissionCompleted: () => {},
      })
    );
    assert.equal(ARABIC_SCRIPT_RE.test(runnerHtml), false, 'CommsMissionRunner leaked Arabic');

    const shopHtml = renderToStaticMarkup(
      React.createElement(ThemeShopModal, {
        isOpen: true,
        isArabic: false,
        onClose: () => {},
      })
    );
    assert.ok(shopHtml.includes('Bridge Coin Store'));
    assert.equal(shopHtml.includes('Unlock All A–Z Missions Free'), false);
    assert.equal(ARABIC_SCRIPT_RE.test(shopHtml), false, 'ThemeShopModal leaked Arabic');
  });
});

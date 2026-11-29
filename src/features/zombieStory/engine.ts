// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { loadUserPreferences } from '../../utils/userPreferences';
import type {
  CefrLevel,
  CompanionStatus,
  ConditionalRoute,
  EndingId,
  StateDelta,
  StoryHistoryEntry,
  StoryLanguage,
  StoryNode,
  StoryState,
  StoryToastItem,
  ZombieStoryPack,
} from './types';

export const ZOMBIE_STORY_STORAGE_KEY = 'tb.zombieStory.v1';

export const ZOMBIE_STORY_LANGUAGES: readonly StoryLanguage[] = [
  'en',
  'de',
  'fr',
  'es',
  'it',
];

export const ZOMBIE_CEFR_LEVELS: readonly CefrLevel[] = [
  'A0',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
];

export const CEFR_TIMER_SECONDS: Record<CefrLevel, number> = {
  A0: 20,
  A1: 20,
  A2: 14,
  B1: 14,
  B2: 9,
  C1: 9,
};

export const CEFR_TTS_RATE: Record<CefrLevel, number> = {
  A0: 0.78,
  A1: 0.84,
  A2: 0.92,
  B1: 0.96,
  B2: 1.04,
  C1: 1.08,
};

export const REQUIRED_NODE_IDS: readonly string[] = [
  'act1_dusk_notebook',
  'act1_gate_bargain',
  'act2_doc1_expiry',
  'act2_doc2_medical',
  'act2_doc3_moral_trap',
  'act3_pharmacy_entry',
  'act3_scavenge_vial',
  'act3_scavenge_door',
  'act4_gate_ally',
  'act4_gate_bottleneck',
  'act4_bridge_dilemma',
  'act5_pier_final',
  'act5_ending_debrief',
];

export const REQUIRED_ENDING_IDS: readonly EndingId[] = [
  'dawn_over_harbor',
  'the_heavy_coat',
  'cold_water',
  'the_empty_ticket',
];

export type HintPolicy = 'full' | 'keywords' | 'immersion';

export function getHintPolicy(level: CefrLevel): HintPolicy {
  if (level === 'A0' || level === 'A1') return 'full';
  if (level === 'A2' || level === 'B1') return 'keywords';
  return 'immersion';
}

export function getTimerSecondsForLevel(level: CefrLevel): number {
  return CEFR_TIMER_SECONDS[level] ?? 14;
}

export function getTtsRateForLevel(level: CefrLevel): number {
  return CEFR_TTS_RATE[level] ?? 0.96;
}

function getDefaultStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function resolveInitialLanguage(
  targetLang?: string,
  storage?: Storage | null
): StoryLanguage {
  const direct = (targetLang || '').trim().toLowerCase();
  if ((ZOMBIE_STORY_LANGUAGES as readonly string[]).includes(direct)) {
    return direct as StoryLanguage;
  }

  const prefs = loadUserPreferences(storage);
  const prefLang = (prefs.targetLanguage || '').trim().toLowerCase();
  if ((ZOMBIE_STORY_LANGUAGES as readonly string[]).includes(prefLang)) {
    return prefLang as StoryLanguage;
  }

  return 'en';
}

export function resolveInitialCefr(rawLevel?: string): CefrLevel {
  const normalized = (rawLevel || '').trim().toUpperCase();
  if (normalized === 'PRE-A0' || normalized === 'A0') return 'A0';
  if (normalized === 'A1') return 'A1';
  if (normalized === 'A2') return 'A2';
  if (normalized === 'B1') return 'B1';
  if (normalized === 'B2') return 'B2';
  if (normalized === 'C1' || normalized === 'C2') return 'C1';
  return 'A1';
}

export function createInitialStoryState(
  language: StoryLanguage,
  cefrLevel: CefrLevel,
  completedEndings: EndingId[] = []
): StoryState {
  return {
    language,
    cefrLevel,
    currentAct: 1,
    currentNodeId: 'act1_dusk_notebook',
    trust: 60,
    supplies: {
      meds: 1,
      food: 2,
      battery: 2,
    },
    alertLevel: 15,
    companions: {
      lina: 'alive',
      nadia: 'alive',
      sami: 'alive',
    },
    memoryFlags: [],
    wordsMasteredUnderPressure: [],
    history: [],
    completedEndings: Array.from(new Set(completedEndings)),
  };
}

function clampPct(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

function clampNonNegativeInt(value: number): number {
  return Math.max(0, Math.round(value));
}

function isValidCompanionStatus(val: unknown): val is CompanionStatus {
  return val === 'alive' || val === 'injured' || val === 'separated' || val === 'dead';
}

export function loadZombieStoryState(storage?: Storage | null): StoryState | null {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return null;

  try {
    const raw = store.getItem(ZOMBIE_STORY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoryState>;

    const lang = (ZOMBIE_STORY_LANGUAGES as readonly string[]).includes(
      String(parsed.language || '')
    )
      ? (parsed.language as StoryLanguage)
      : 'en';
    const cefr = resolveInitialCefr(parsed.cefrLevel);
    const base = createInitialStoryState(lang, cefr);

    const actNum = Number(parsed.currentAct);
    const currentAct: 1 | 2 | 3 | 4 | 5 =
      actNum === 1 || actNum === 2 || actNum === 3 || actNum === 4 || actNum === 5
        ? actNum
        : 1;

    const currentNodeId =
      typeof parsed.currentNodeId === 'string' && parsed.currentNodeId.trim()
        ? parsed.currentNodeId.trim()
        : base.currentNodeId;

    const companions: Record<string, CompanionStatus> = { ...base.companions };
    if (parsed.companions && typeof parsed.companions === 'object') {
      for (const [k, v] of Object.entries(parsed.companions)) {
        if (typeof k === 'string' && isValidCompanionStatus(v)) {
          companions[k] = v;
        }
      }
    }

    const rawSupplies = parsed.supplies;
    const supplies = {
      meds: clampNonNegativeInt(Number(rawSupplies?.meds ?? base.supplies.meds)),
      food: clampNonNegativeInt(Number(rawSupplies?.food ?? base.supplies.food)),
      battery: clampNonNegativeInt(Number(rawSupplies?.battery ?? base.supplies.battery)),
    };

    const memoryFlags = Array.isArray(parsed.memoryFlags)
      ? Array.from(
          new Set(parsed.memoryFlags.filter((x): x is string => typeof x === 'string'))
        )
      : [];

    const wordsMasteredUnderPressure = Array.isArray(parsed.wordsMasteredUnderPressure)
      ? Array.from(
          new Set(
            parsed.wordsMasteredUnderPressure.filter((x): x is string => typeof x === 'string')
          )
        )
      : [];

    const history: StoryHistoryEntry[] = Array.isArray(parsed.history)
      ? parsed.history
          .filter(
            (h): h is StoryHistoryEntry =>
              Boolean(h) &&
              typeof h === 'object' &&
              typeof h.nodeId === 'string' &&
              typeof h.choiceId === 'string'
          )
          .map((h) => ({
            nodeId: h.nodeId,
            choiceId: h.choiceId,
            timedOut: Boolean(h.timedOut),
          }))
      : [];

    const completedEndings: EndingId[] = Array.isArray(parsed.completedEndings)
      ? Array.from(
          new Set(
            parsed.completedEndings.filter((e): e is EndingId =>
              (REQUIRED_ENDING_IDS as readonly string[]).includes(String(e))
            )
          )
        )
      : [];

    return {
      language: lang,
      cefrLevel: cefr,
      currentAct,
      currentNodeId,
      trust: Number.isFinite(Number(parsed.trust)) ? clampPct(Number(parsed.trust)) : base.trust,
      supplies,
      alertLevel: Number.isFinite(Number(parsed.alertLevel))
        ? clampPct(Number(parsed.alertLevel))
        : base.alertLevel,
      companions,
      memoryFlags,
      wordsMasteredUnderPressure,
      history,
      completedEndings,
    };
  } catch {
    return null;
  }
}

export function saveZombieStoryState(
  state: StoryState,
  storage?: Storage | null
): StoryState {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (store) {
    try {
      store.setItem(ZOMBIE_STORY_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
  return state;
}

export function clearZombieStoryState(storage?: Storage | null): void {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (store) {
    try {
      store.removeItem(ZOMBIE_STORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

function matchesCondition(cond: ConditionalRoute, state: StoryState): boolean {
  if (cond.requiresFlag && !state.memoryFlags.includes(cond.requiresFlag)) {
    return false;
  }
  if (cond.forbidsFlag && state.memoryFlags.includes(cond.forbidsFlag)) {
    return false;
  }
  if (cond.minTrust !== undefined && state.trust < cond.minTrust) {
    return false;
  }
  if (cond.maxTrust !== undefined && state.trust > cond.maxTrust) {
    return false;
  }
  if (cond.minAlert !== undefined && state.alertLevel < cond.minAlert) {
    return false;
  }
  if (cond.maxAlert !== undefined && state.alertLevel > cond.maxAlert) {
    return false;
  }
  if (cond.minMeds !== undefined && state.supplies.meds < cond.minMeds) {
    return false;
  }
  if (cond.maxMeds !== undefined && state.supplies.meds > cond.maxMeds) {
    return false;
  }
  return true;
}

export function resolveNextNodeId(
  defaultNextNodeId: string,
  conditionalNext: ConditionalRoute[] | undefined,
  state: StoryState
): string {
  if (conditionalNext && conditionalNext.length > 0) {
    for (const cond of conditionalNext) {
      if (matchesCondition(cond, state)) {
        return cond.nextNodeId;
      }
    }
  }
  return defaultNextNodeId;
}

export function resolveEnding(state: StoryState): EndingId {
  // Ending D — The Empty Ticket (Irreversible Sacrifice)
  if (state.alertLevel >= 90 && state.supplies.meds === 0) {
    return 'the_empty_ticket';
  }
  // Ending C — Cold Water (Low Trust / Hardened Pragmatist)
  if (state.trust < 45 || state.memoryFlags.includes('cut_everyone_loose')) {
    return 'cold_water';
  }
  // Ending A — Dawn Over the Harbor (High Trust, Companion Alive)
  if (state.trust >= 65 && state.companions.nadia === 'alive') {
    return 'dawn_over_harbor';
  }
  // Ending B — The Heavy Coat (High Trust, High Cost)
  return 'the_heavy_coat';
}

export function applyOutcome(
  state: StoryState,
  pack: ZombieStoryPack,
  params: {
    nodeId: string;
    choiceId: string;
    timedOut: boolean;
    delta: StateDelta;
    defaultNextNodeId: string;
    conditionalNext?: ConditionalRoute[];
  }
): { nextState: StoryState; toasts: StoryToastItem[] } {
  const { nodeId, choiceId, timedOut, delta, defaultNextNodeId, conditionalNext } = params;
  const toasts: StoryToastItem[] = [];
  const toastPrefix = `${nodeId}-${choiceId}-${state.history.length}`;

  const nextTrust = clampPct(state.trust + (delta.trustDelta ?? 0));
  const nextAlert = clampPct(state.alertLevel + (delta.alertDelta ?? 0));

  const nextSupplies = {
    meds: clampNonNegativeInt(state.supplies.meds + (delta.suppliesDelta?.meds ?? 0)),
    food: clampNonNegativeInt(state.supplies.food + (delta.suppliesDelta?.food ?? 0)),
    battery: clampNonNegativeInt(state.supplies.battery + (delta.suppliesDelta?.battery ?? 0)),
  };

  const nextCompanions: Record<string, CompanionStatus> = {
    ...state.companions,
    ...(delta.companionUpdates ?? {}),
  };

  const flagSet = new Set(state.memoryFlags);
  for (const flag of delta.addFlags ?? []) {
    flagSet.add(flag);
  }
  for (const flag of delta.removeFlags ?? []) {
    flagSet.delete(flag);
  }

  const wordSet = new Set(state.wordsMasteredUnderPressure);
  for (const w of delta.masteredWords ?? []) {
    if (w && w.trim()) wordSet.add(w.trim());
  }

  // Act 3 survival penalty: pharmacy noise spike with 0 meds injures Sami
  let pharmacyInjuryToast = false;
  if (
    delta.addFlags?.includes('pharmacy_noise_spike') &&
    nextSupplies.meds === 0 &&
    nextCompanions.sami === 'alive'
  ) {
    nextCompanions.sami = 'injured';
    flagSet.add('sami_injured_pharmacy');
    pharmacyInjuryToast = true;
  }

  const intermediateState: StoryState = {
    ...state,
    trust: nextTrust,
    alertLevel: nextAlert,
    supplies: nextSupplies,
    companions: nextCompanions,
    memoryFlags: Array.from(flagSet),
    wordsMasteredUnderPressure: Array.from(wordSet),
    history: [...state.history, { nodeId, choiceId, timedOut }],
  };

  const resolvedNextId = resolveNextNodeId(
    defaultNextNodeId,
    conditionalNext,
    intermediateState
  );
  const targetNode = pack.nodes[resolvedNextId];
  const nextAct = targetNode ? targetNode.act : state.currentAct;

  let completedEndings = intermediateState.completedEndings;
  if (targetNode && targetNode.kind === 'ending_debrief') {
    const endingId = resolveEnding(intermediateState);
    if (!completedEndings.includes(endingId)) {
      completedEndings = [...completedEndings, endingId];
    }
  }

  const nextState: StoryState = {
    ...intermediateState,
    currentNodeId: resolvedNextId,
    currentAct: nextAct,
    completedEndings,
  };

  // Build atmospheric Telltale-style toasts
  if (delta.memoryNoticeAr && delta.memoryNoticeEn) {
    toasts.push({
      id: `${toastPrefix}-mem`,
      variant: 'memory',
      textAr: delta.memoryNoticeAr,
      textEn: delta.memoryNoticeEn,
    });
  }

  if (delta.toastAr && delta.toastEn) {
    toasts.push({
      id: `${toastPrefix}-custom`,
      variant: 'supply',
      textAr: delta.toastAr,
      textEn: delta.toastEn,
    });
  }

  const alertDiff = nextAlert - state.alertLevel;
  if (alertDiff !== 0) {
    const sign = alertDiff > 0 ? `+${alertDiff}` : `${alertDiff}`;
    toasts.push({
      id: `${toastPrefix}-alert`,
      variant: alertDiff > 0 ? 'danger' : 'alert',
      textAr: `مستوى التأهب ${sign}`,
      textEn: `Checkpoint Alert ${sign}`,
    });
  }

  const medsDiff = nextSupplies.meds - state.supplies.meds;
  if (medsDiff !== 0) {
    const sign = medsDiff > 0 ? `+${medsDiff}` : `${medsDiff}`;
    toasts.push({
      id: `${toastPrefix}-meds`,
      variant: medsDiff < 0 ? 'danger' : 'supply',
      textAr: `الدواء ${sign}`,
      textEn: `Meds ${sign}`,
    });
  }

  const batteryDiff = nextSupplies.battery - state.supplies.battery;
  if (batteryDiff !== 0) {
    const sign = batteryDiff > 0 ? `+${batteryDiff}` : `${batteryDiff}`;
    toasts.push({
      id: `${toastPrefix}-battery`,
      variant: 'supply',
      textAr: `البطارية ${sign}`,
      textEn: `Battery ${sign}`,
    });
  }

  const trustDiff = nextTrust - state.trust;
  if (Math.abs(trustDiff) >= 8) {
    const sign = trustDiff > 0 ? `+${trustDiff}` : `${trustDiff}`;
    toasts.push({
      id: `${toastPrefix}-trust`,
      variant: 'trust',
      textAr: `ثقة لينا ${sign}`,
      textEn: `Lina Trust ${sign}`,
    });
  }

  if (pharmacyInjuryToast) {
    toasts.push({
      id: `${toastPrefix}-sami-inj`,
      variant: 'danger',
      textAr: 'سامي اتصاب بسبب نفاد الدواء!',
      textEn: 'Sami injured — 0 Meds remaining!',
    });
  }

  return { nextState, toasts };
}

const packCache = new Map<StoryLanguage, ZombieStoryPack>();

export async function loadZombieStoryPack(
  lang: StoryLanguage
): Promise<ZombieStoryPack> {
  const cached = packCache.get(lang);
  if (cached) return cached;

  let pack: ZombieStoryPack;
  switch (lang) {
    case 'de': {
      const mod = await import('./locales/de');
      pack = mod.DE_ZOMBIE_STORY_PACK;
      break;
    }
    case 'fr': {
      const mod = await import('./locales/fr');
      pack = mod.FR_ZOMBIE_STORY_PACK;
      break;
    }
    case 'es': {
      const mod = await import('./locales/es');
      pack = mod.ES_ZOMBIE_STORY_PACK;
      break;
    }
    case 'it': {
      const mod = await import('./locales/it');
      pack = mod.IT_ZOMBIE_STORY_PACK;
      break;
    }
    case 'en':
    default: {
      const mod = await import('./locales/en');
      pack = mod.EN_ZOMBIE_STORY_PACK;
      break;
    }
  }

  packCache.set(lang, pack);
  return pack;
}

export interface GraphValidationResult {
  valid: boolean;
  errors: string[];
  nodeCount: number;
  actsCovered: number[];
}

function collectOutgoingTargets(node: StoryNode): string[] {
  const targets: string[] = [];
  if (node.kind === 'dialogue_timed') {
    for (const c of node.choices) {
      targets.push(c.nextNodeId);
      for (const cond of c.conditionalNext ?? []) {
        targets.push(cond.nextNodeId);
      }
    }
    targets.push(node.onTimeout.nextNodeId);
    for (const cond of node.onTimeout.conditionalNext ?? []) {
      targets.push(cond.nextNodeId);
    }
  } else if (node.kind === 'checkpoint_inspect') {
    const outcomes = [
      node.actions.approve,
      node.actions.deny,
      node.actions.forge,
      node.onTimeout,
    ];
    for (const out of outcomes) {
      if (!out) continue;
      targets.push(out.nextNodeId);
      for (const cond of out.conditionalNext ?? []) {
        targets.push(cond.nextNodeId);
      }
    }
  } else if (node.kind === 'scavenge_translate') {
    for (const opt of node.options) {
      targets.push(opt.nextNodeId);
      for (const cond of opt.conditionalNext ?? []) {
        targets.push(cond.nextNodeId);
      }
    }
    targets.push(node.onTimeout.nextNodeId);
    for (const cond of node.onTimeout.conditionalNext ?? []) {
      targets.push(cond.nextNodeId);
    }
  }
  return targets;
}

export function validateStoryGraph(pack: ZombieStoryPack): GraphValidationResult {
  const errors: string[] = [];
  const nodeIds = Object.keys(pack.nodes);

  if (!pack.startNodeId || !pack.nodes[pack.startNodeId]) {
    errors.push(`Missing startNodeId "${pack.startNodeId}" in ${pack.lang}`);
  }

  for (const reqId of REQUIRED_NODE_IDS) {
    if (!pack.nodes[reqId]) {
      errors.push(`Missing required node "${reqId}" in ${pack.lang}`);
    }
  }

  const actsSet = new Set<number>();

  for (const id of nodeIds) {
    const node = pack.nodes[id];
    if (node.id !== id) {
      errors.push(`Node key "${id}" does not match node.id "${node.id}"`);
    }
    actsSet.add(node.act);

    const targets = collectOutgoingTargets(node);
    for (const target of targets) {
      if (!pack.nodes[target]) {
        errors.push(`Node "${id}" points to missing target "${target}" in ${pack.lang}`);
      }
    }

    if (node.kind === 'dialogue_timed') {
      if (node.choices.length < 3) {
        errors.push(`Dialogue node "${id}" must have at least 3 choices`);
      }
      if (!node.onTimeout || !node.onTimeout.outcomeTarget) {
        errors.push(`Dialogue node "${id}" missing onTimeout branch`);
      }
    }

    if (node.kind === 'checkpoint_inspect') {
      if (node.documents.length < 2) {
        errors.push(`Checkpoint node "${id}" must have 2 inspectable documents`);
      }
      const hasDiscrepancy = node.documents.some((d) =>
        d.fields.some((f) => f.isDiscrepancy)
      );
      if (!hasDiscrepancy) {
        errors.push(`Checkpoint node "${id}" must have at least 1 discrepancy field`);
      }
    }

    if (node.kind === 'scavenge_translate') {
      if (!node.options.some((o) => o.isCorrect)) {
        errors.push(`Scavenge node "${id}" must have at least 1 correct option`);
      }
      if (!node.options.some((o) => !o.isCorrect)) {
        errors.push(`Scavenge node "${id}" must have at least 1 wrong option`);
      }
    }

    if (node.kind === 'ending_debrief') {
      for (const endingId of REQUIRED_ENDING_IDS) {
        if (!node.endings[endingId]) {
          errors.push(`Ending debrief "${id}" missing ending "${endingId}" in ${pack.lang}`);
        }
      }
    }
  }

  // BFS reachability from startNodeId
  const visited = new Set<string>();
  const queue: string[] = pack.nodes[pack.startNodeId] ? [pack.startNodeId] : [];
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);
    const node = pack.nodes[currentId];
    if (!node) continue;
    for (const nextId of collectOutgoingTargets(node)) {
      if (!visited.has(nextId)) {
        queue.push(nextId);
      }
    }
  }

  for (const id of nodeIds) {
    if (!visited.has(id)) {
      errors.push(`Unreachable node "${id}" in ${pack.lang}`);
    }
  }

  if (!visited.has('act5_ending_debrief')) {
    errors.push(`Ending debrief is not reachable from startNodeId in ${pack.lang}`);
  }

  const actsCovered = Array.from(actsSet).sort((a, b) => a - b);
  for (const act of [1, 2, 3, 4, 5]) {
    if (!actsSet.has(act)) {
      errors.push(`Act ${act} has no nodes in ${pack.lang}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    nodeCount: nodeIds.length,
    actsCovered,
  };
}

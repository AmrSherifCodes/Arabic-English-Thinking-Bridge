// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useState } from 'react';
import type { EconomyState } from '../gamification/economy';
import { COMMS_ERAS, COMMS_MISSIONS } from './missionsData';
import type {
  CommsEraDef,
  CommsMission,
  CommsTimelineState,
  MissionNodeStatus,
} from './types';

export const COMMS_TIMELINE_STORAGE_KEY = 'tb.commsTimeline.v1';
export const COMMS_TIMELINE_UPDATED_EVENT = 'tb:comms-timeline-updated';

export function createDefaultTimelineState(): CommsTimelineState {
  return {
    completedMissionIds: [],
    bestAccuracyByMission: {},
    allMissionsUnlocked: false,
  };
}

export function loadCommsTimelineState(): CommsTimelineState {
  const defaults = createDefaultTimelineState();
  try {
    if (typeof localStorage === 'undefined') return defaults;
    const raw = localStorage.getItem(COMMS_TIMELINE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CommsTimelineState>;
    if (!parsed || typeof parsed !== 'object') return defaults;

    const completedMissionIds = Array.isArray(parsed.completedMissionIds)
      ? Array.from(new Set(parsed.completedMissionIds.filter((id): id is string => typeof id === 'string')))
      : [];

    const bestAccuracyByMission: Record<string, number> = {};
    if (parsed.bestAccuracyByMission && typeof parsed.bestAccuracyByMission === 'object') {
      for (const [key, val] of Object.entries(parsed.bestAccuracyByMission)) {
        if (typeof val === 'number' && Number.isFinite(val)) {
          bestAccuracyByMission[key] = Math.max(0, Math.min(100, Math.round(val)));
        }
      }
    }

    return {
      completedMissionIds,
      bestAccuracyByMission,
      allMissionsUnlocked: Boolean(parsed.allMissionsUnlocked),
      lastPlayedMissionId:
        typeof parsed.lastPlayedMissionId === 'string' ? parsed.lastPlayedMissionId : undefined,
    };
  } catch {
    return defaults;
  }
}

export function saveCommsTimelineState(state: CommsTimelineState): CommsTimelineState {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(COMMS_TIMELINE_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COMMS_TIMELINE_UPDATED_EVENT, { detail: state }));
  }
  return state;
}

export function setAllMissionsUnlocked(unlocked: boolean): CommsTimelineState {
  const prev = loadCommsTimelineState();
  const next: CommsTimelineState = {
    ...prev,
    allMissionsUnlocked: unlocked,
  };
  return saveCommsTimelineState(next);
}

export function toggleAllMissionsUnlocked(): CommsTimelineState {
  const prev = loadCommsTimelineState();
  return setAllMissionsUnlocked(!prev.allMissionsUnlocked);
}

export function isMissionUnlocked(
  mission: CommsMission,
  timelineState: CommsTimelineState,
  economy: EconomyState
): boolean {
  if (timelineState.allMissionsUnlocked) return true;
  if (mission.index === 1) return true;
  if (timelineState.completedMissionIds.includes(mission.id)) return true;
  if (economy.fastTrackedMissionIds.includes(mission.id)) return true;
  const prevMission = COMMS_MISSIONS[mission.index - 2];
  return Boolean(prevMission && timelineState.completedMissionIds.includes(prevMission.id));
}

export function getCurrentMission(
  timelineState: CommsTimelineState,
  economy: EconomyState
): CommsMission {
  const firstOpen = COMMS_MISSIONS.find(
    (mission) =>
      !timelineState.completedMissionIds.includes(mission.id) &&
      isMissionUnlocked(mission, timelineState, economy)
  );
  if (firstOpen) return firstOpen;

  const firstIncomplete = COMMS_MISSIONS.find(
    (mission) => !timelineState.completedMissionIds.includes(mission.id)
  );
  return firstIncomplete || COMMS_MISSIONS[COMMS_MISSIONS.length - 1];
}

export function getMissionStatus(
  mission: CommsMission,
  timelineState: CommsTimelineState,
  economy: EconomyState
): MissionNodeStatus {
  if (timelineState.completedMissionIds.includes(mission.id)) {
    return 'completed';
  }
  const current = getCurrentMission(timelineState, economy);
  if (current.id === mission.id && isMissionUnlocked(mission, timelineState, economy)) {
    return 'current';
  }
  if (isMissionUnlocked(mission, timelineState, economy)) {
    return 'unlocked';
  }
  return 'locked';
}

export function completeCommsMission(
  missionId: string,
  accuracyPercent: number
): { state: CommsTimelineState; isFirstClear: boolean } {
  const prev = loadCommsTimelineState();
  const isFirstClear = !prev.completedMissionIds.includes(missionId);
  const clampedAccuracy = Math.max(0, Math.min(100, Math.round(accuracyPercent)));
  const prevBest = prev.bestAccuracyByMission[missionId] || 0;

  const next: CommsTimelineState = {
    completedMissionIds: isFirstClear
      ? [...prev.completedMissionIds, missionId]
      : prev.completedMissionIds,
    bestAccuracyByMission: {
      ...prev.bestAccuracyByMission,
      [missionId]: Math.max(prevBest, clampedAccuracy),
    },
    lastPlayedMissionId: missionId,
  };

  saveCommsTimelineState(next);
  return { state: next, isFirstClear };
}

export function isEraChestUnlocked(
  era: CommsEraDef,
  timelineState: CommsTimelineState
): boolean {
  const bossMissionId = `comms-mission-${era.bossLetter.toLowerCase()}`;
  return timelineState.completedMissionIds.includes(bossMissionId);
}

export function getTimelineProgressSummary(
  timelineState: CommsTimelineState,
  economy: EconomyState
): {
  completedCount: number;
  totalCount: number;
  percent: number;
  currentMission: CommsMission;
  completedEraCount: number;
} {
  const totalCount = COMMS_MISSIONS.length;
  const completedSet = new Set(timelineState.completedMissionIds);
  const completedCount = COMMS_MISSIONS.filter((m) => completedSet.has(m.id)).length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const currentMission = getCurrentMission(timelineState, economy);
  const completedEraCount = COMMS_ERAS.filter((era) => {
    const eraMissions = COMMS_MISSIONS.filter((m) => m.eraId === era.id);
    return eraMissions.length > 0 && eraMissions.every((m) => completedSet.has(m.id));
  }).length;

  return {
    completedCount,
    totalCount,
    percent,
    currentMission,
    completedEraCount,
  };
}

export function useCommsTimeline() {
  const [timeline, setTimeline] = useState<CommsTimelineState>(() => loadCommsTimelineState());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleCustom = (event: Event) => {
      const detail = (event as CustomEvent<CommsTimelineState>).detail;
      if (detail && Array.isArray(detail.completedMissionIds)) {
        setTimeline(detail);
      } else {
        setTimeline(loadCommsTimelineState());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === COMMS_TIMELINE_STORAGE_KEY) {
        setTimeline(loadCommsTimelineState());
      }
    };
    window.addEventListener(COMMS_TIMELINE_UPDATED_EVENT, handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(COMMS_TIMELINE_UPDATED_EVENT, handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const refresh = useCallback(() => {
    setTimeline(loadCommsTimelineState());
  }, []);

  return { timeline, refresh };
}

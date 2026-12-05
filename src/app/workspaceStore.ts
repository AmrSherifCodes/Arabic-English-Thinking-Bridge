// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import { useCallback, useEffect, useState } from 'react';
import type { ModuleId } from './modules';

export type WorkspaceId = 'english' | 'quran' | 'science' | 'literacy';

export const WORKSPACE_IDS: readonly WorkspaceId[] = [
  'english',
  'quran',
  'science',
  'literacy',
];

export const WORKSPACE_STORAGE_KEY = 'tb.activeWorkspace.v1';
export const WORKSPACE_UPDATED_EVENT = 'tb:workspace-updated';

export interface WorkspaceState {
  activeWorkspace: WorkspaceId;
  hasPickedWorkspace: boolean;
}

export interface WorkspaceMeta {
  id: WorkspaceId;
  moduleId: ModuleId;
  titleAr: string;
  titleEn: string;
  shortAr: string;
  shortEn: string;
  descAr: string;
  descEn: string;
}

export const WORKSPACE_META: Record<WorkspaceId, WorkspaceMeta> = {
  english: {
    id: 'english',
    moduleId: 'languages',
    titleAr: 'الإنجليزية واللغات',
    titleEn: 'English & Languages',
    shortAr: 'الإنجليزية',
    shortEn: 'English',
    descAr: 'المسار المعرفي، البطاقات والتدريب العملي بدون إنترنت',
    descEn: 'Cognitive path, flashcards & practical speaking offline',
  },
  quran: {
    id: 'quran',
    moduleId: 'quran',
    titleAr: 'القرآن والعربية',
    titleEn: 'Quran & Arabic',
    shortAr: 'القرآن',
    shortEn: 'Quran',
    descAr: 'المصحف المدني، الحفظ، الحديث والنحو العربي',
    descEn: 'Madani Mushaf, Hifz, Hadith & Arabic grammar',
  },
  science: {
    id: 'science',
    moduleId: 'science',
    titleAr: 'علوم+ (الكيمياء)',
    titleEn: 'Science+ Chemistry',
    shortAr: 'علوم+',
    shortEn: 'Science+',
    descAr: 'الجدول الدوري، الجزيئات ثلاثية الأبعاد والمعمل التفاعلي',
    descEn: 'Periodic table, 3D molecules & interactive lab',
  },
  literacy: {
    id: 'literacy',
    moduleId: 'literacy',
    titleAr: 'محو الأمية وكي جي',
    titleEn: 'Literacy & KG',
    shortAr: 'كي جي',
    shortEn: 'Literacy',
    descAr: 'الحروف، الأصوات وأساسيات القراءة والكتابة',
    descEn: 'Letters, phonics & foundational reading skills',
  },
};

export function isWorkspaceId(value: unknown): value is WorkspaceId {
  return typeof value === 'string' && (WORKSPACE_IDS as readonly string[]).includes(value);
}

export function workspaceToModuleId(id: WorkspaceId): ModuleId {
  return WORKSPACE_META[id].moduleId;
}

export function moduleIdToWorkspace(moduleId: ModuleId | null): WorkspaceId {
  switch (moduleId) {
    case 'quran':
    case 'hadith':
    case 'nahw':
      return 'quran';
    case 'science':
      return 'science';
    case 'literacy':
      return 'literacy';
    case 'languages':
    default:
      return 'english';
  }
}

const DEFAULT_WORKSPACE_STATE: WorkspaceState = {
  activeWorkspace: 'english',
  hasPickedWorkspace: false,
};

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadWorkspaceState(
  storage: Pick<Storage, 'getItem'> | null = safeStorage()
): WorkspaceState {
  try {
    const raw = storage?.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE_STATE;
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_WORKSPACE_STATE;
    return {
      activeWorkspace: isWorkspaceId(parsed.activeWorkspace) ? parsed.activeWorkspace : 'english',
      hasPickedWorkspace: Boolean(parsed.hasPickedWorkspace),
    };
  } catch {
    return DEFAULT_WORKSPACE_STATE;
  }
}

export function saveWorkspaceState(
  next: WorkspaceState,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): WorkspaceState {
  const normalized: WorkspaceState = {
    activeWorkspace: isWorkspaceId(next.activeWorkspace) ? next.activeWorkspace : 'english',
    hasPickedWorkspace: Boolean(next.hasPickedWorkspace),
  };
  try {
    storage?.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Private mode or storage quota full — keep in memory
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(WORKSPACE_UPDATED_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function setActiveWorkspace(
  activeWorkspace: WorkspaceId,
  storage: Pick<Storage, 'setItem'> | null = safeStorage()
): WorkspaceState {
  return saveWorkspaceState({ activeWorkspace, hasPickedWorkspace: true }, storage);
}

export function useWorkspaceStore() {
  const [state, setState] = useState<WorkspaceState>(() => loadWorkspaceState());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleUpdate = (event: Event) => {
      const detail = (event as CustomEvent<WorkspaceState>).detail;
      if (detail && isWorkspaceId(detail.activeWorkspace)) {
        setState(detail);
      } else {
        setState(loadWorkspaceState());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === WORKSPACE_STORAGE_KEY) {
        setState(loadWorkspaceState());
      }
    };
    window.addEventListener(WORKSPACE_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(WORKSPACE_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const pickWorkspace = useCallback((workspace: WorkspaceId) => {
    const next = setActiveWorkspace(workspace);
    setState(next);
    return next;
  }, []);

  return {
    activeWorkspace: state.activeWorkspace,
    hasPickedWorkspace: state.hasPickedWorkspace,
    pickWorkspace,
  };
}

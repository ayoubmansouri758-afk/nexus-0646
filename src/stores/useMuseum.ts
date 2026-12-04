import { create } from 'zustand';
import { storage } from '../lib/storage';
import type { Era } from '../scenes/eras';

export type StageMode = 'auto' | '3d' | '2d';

export interface MuseumState {
  /** The clock/portal transition is playing. */
  detour: boolean;
  startDetour: () => void;
  endDetour: () => void;

  /** Visitor's choice between the 3D corridor and the 2D gallery. */
  mode: StageMode;
  setMode: (m: StageMode) => void;
  /** Set by the FPS watchdog: 'medium' after 3 s under 45 fps, '2d' after 5 s under 30 fps. */
  degraded: null | 'medium' | '2d';
  setDegraded: (d: null | 'medium' | '2d') => void;

  /** Eras the visitor has walked through (unlocks Casse-site weapons, Part 05). */
  visitedEras: Era[];
  markVisited: (era: Era) => void;

  /** Guided tour. */
  tour: { active: boolean; index: number; paused: boolean };
  startTour: () => void;
  stopTour: () => void;
  goToStop: (index: number) => void;
  setTourPaused: (paused: boolean) => void;
}

const savedMode = storage.get<StageMode>('stage-mode', 'auto');
const savedVisited = storage.get<Era[]>('visited-eras', []);

export const useMuseum = create<MuseumState>((set, get) => ({
  detour: false,
  startDetour: () => set({ detour: true }),
  endDetour: () => set({ detour: false }),

  mode: savedMode,
  setMode: (mode) => {
    storage.set('stage-mode', mode);
    set({ mode, degraded: mode === '3d' ? null : get().degraded });
  },
  degraded: null,
  setDegraded: (degraded) => set({ degraded }),

  visitedEras: savedVisited,
  markVisited: (era) => {
    const v = get().visitedEras;
    if (v.includes(era)) return;
    const next = [...v, era];
    storage.set('visited-eras', next);
    set({ visitedEras: next });
  },

  tour: { active: false, index: 0, paused: false },
  startTour: () => set({ tour: { active: true, index: 0, paused: false } }),
  stopTour: () => set({ tour: { active: false, index: 0, paused: false } }),
  goToStop: (index) => set({ tour: { ...get().tour, index } }),
  setTourPaused: (paused) => set({ tour: { ...get().tour, paused } }),
}));

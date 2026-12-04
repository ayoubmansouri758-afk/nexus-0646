import { create } from 'zustand';
import { clampYear } from '../scenes/eras';
import { tourIntro } from '../nexi/tour';

/**
 * The travelling comment state shared by the assistant panel, the cartouche and
 * the timeline. The actual timed walk lives in `NexiTour`; this store only says
 * what should be shown, so tests can drive it without a DOM timer.
 */
export interface NexiTourState {
  active: boolean;
  from: number;
  target: number;
  year: number;
  /** The latest comment. Kept after the walk so the arrival line can be read. */
  comment: string;
  /** Increments on every step, used to retrigger the cartouche animation. */
  step: number;
  /** Start (or restart) a tour from the currently displayed year. */
  start: (target: number, from: number) => void;
  /** Move the visible year; a comment replaces the bubble, omissions keep it. */
  update: (year: number, comment?: string) => void;
  /** The walk reached its target. */
  end: () => void;
  /** Clear the bubble (after a pause, or when the panel opens). */
  clearComment: () => void;
}

export const useNexiTour = create<NexiTourState>((set) => ({
  active: false,
  from: 2026,
  target: 2026,
  year: 2026,
  comment: '',
  step: 0,
  start: (target, from) => {
    const safeTarget = clampYear(target);
    const safeFrom = clampYear(from);
    set((state) => ({
      active: true,
      from: safeFrom,
      target: safeTarget,
      year: safeFrom,
      comment: tourIntro(safeFrom, safeTarget),
      step: state.step + 1,
    }));
  },
  update: (year, comment) =>
    set((state) => ({
      year: clampYear(year),
      comment: comment ?? state.comment,
      step: state.step + 1,
    })),
  end: () => set({ active: false }),
  clearComment: () => set({ comment: '' }),
}));

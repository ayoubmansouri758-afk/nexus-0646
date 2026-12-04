import { create } from 'zustand';
import { clampYear, YEAR_PRESENT } from '../scenes/eras';

export interface TimelineState {
  currentYear: number; // 2006..2046
  setYear: (year: number) => void;
  next: () => void;
  prev: () => void;
  isPlaying: boolean; // guided tour (Part 03)
  setPlaying: (v: boolean) => void;
}

export const useTimeline = create<TimelineState>((set, get) => ({
  currentYear: YEAR_PRESENT,
  setYear: (year) => set({ currentYear: clampYear(year) }),
  next: () => set({ currentYear: clampYear(get().currentYear + 1) }),
  prev: () => set({ currentYear: clampYear(get().currentYear - 1) }),
  isPlaying: false,
  setPlaying: (v) => set({ isPlaying: v }),
}));

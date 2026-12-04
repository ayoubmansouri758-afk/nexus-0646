import { create } from 'zustand';
import { storage } from '../lib/storage';

interface Prefs {
  audioEnabled?: boolean;
  lowPower?: boolean;
  reducedMotion?: boolean;
  theme?: Theme;
}

export type Theme = 'light' | 'dark';

export interface ExperienceState {
  hasEntered: boolean;
  reducedMotion: boolean;
  /** true when the visitor chose the motion setting in the help panel (overrides the OS) */
  reducedMotionManual: boolean;
  lowPower: boolean;
  audioEnabled: boolean;
  theme: Theme;
  setTheme: (t: Theme) => void;
  setEntered: (v: boolean) => void;
  setReducedMotion: (v: boolean, manual?: boolean) => void;
  setLowPower: (v: boolean) => void;
  setAudioEnabled: (v: boolean) => void;
  reset: () => void;
}

function systemReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function deviceIsModest(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || memory <= 4;
}

function savePrefs(s: Pick<ExperienceState, 'audioEnabled' | 'lowPower' | 'reducedMotion' | 'reducedMotionManual' | 'theme'>) {
  const prefs: Prefs = { audioEnabled: s.audioEnabled, lowPower: s.lowPower, theme: s.theme };
  if (s.reducedMotionManual) prefs.reducedMotion = s.reducedMotion;
  storage.set('prefs', prefs);
}

const initial = storage.get<Prefs>('prefs', {});

export const useExperience = create<ExperienceState>((set, get) => ({
  hasEntered: false,
  reducedMotion: initial.reducedMotion ?? systemReducedMotion(),
  reducedMotionManual: initial.reducedMotion !== undefined,
  lowPower: initial.lowPower ?? deviceIsModest(),
  // sound is always opt-in, except for the deliberate hammer gesture that enables it
  audioEnabled: initial.audioEnabled ?? false,
  // the museum opens at midnight; the light theme is one click away (theme-init.js applies it before paint)
  theme: initial.theme === 'light' ? 'light' : 'dark',
  setTheme: (theme) => {
    set({ theme });
    document.documentElement.dataset.theme = theme;
    savePrefs(get());
  },
  setEntered: (v) => set({ hasEntered: v }),
  setReducedMotion: (v, manual = false) => {
    if (!manual && get().reducedMotionManual) return;
    set({ reducedMotion: v, reducedMotionManual: manual || get().reducedMotionManual });
    savePrefs(get());
  },
  setLowPower: (v) => {
    set({ lowPower: v });
    savePrefs(get());
  },
  setAudioEnabled: (v) => {
    set({ audioEnabled: v });
    savePrefs(get());
  },
  reset: () => {
    storage.clearAll();
    window.location.hash = '#/';
    window.location.reload();
  },
}));

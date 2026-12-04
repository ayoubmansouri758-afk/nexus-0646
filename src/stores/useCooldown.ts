import { create } from 'zustand';
import { storage } from '../lib/storage';

// Stored as an absolute wall-clock timestamp (not a decrementing counter), so it
// survives reloads and sleeping tabs. Time keeps running while the tab is hidden.
const KEY = 'cooldown';

export interface CooldownState {
  cooldownUntil: number | null;
  start: (ms: number) => void;
  clear: () => void;
  remaining: () => number;
}

/** Reads the stored timestamp; clears it if it is already in the past. */
export function restoreCooldown(stored: unknown, now: number): number | null {
  const until = typeof stored === 'number' ? stored : Number(stored);
  if (!Number.isFinite(until) || until <= now) return null;
  return until;
}

function load(): number | null {
  const until = restoreCooldown(storage.get<unknown>(KEY, null), Date.now());
  if (until === null) storage.remove(KEY);
  return until;
}

export const useCooldown = create<CooldownState>((set, get) => ({
  cooldownUntil: load(),
  start: (ms) => {
    const until = Date.now() + ms;
    storage.set(KEY, until);
    set({ cooldownUntil: until });
  },
  clear: () => {
    storage.remove(KEY);
    set({ cooldownUntil: null });
  },
  remaining: () => {
    const until = get().cooldownUntil;
    return until === null ? 0 : Math.max(0, until - Date.now());
  },
}));

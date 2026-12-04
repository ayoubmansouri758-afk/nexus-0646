// Part 05 §3 — the three-beat entry state: idle → armed (one crack) → arsenal.
// The crack survives reloads for the session, as requested by the brief.

import { create } from 'zustand';
import { mulberry32, newCrackSeed } from '../../game/crack';

export interface CrackState {
  origin: { x: number; y: number };
  seed: number;
  /** When the glass broke. The overlay only plays for a short window around it. */
  at?: number;
}

const SESSION_KEY = 'casse-crack';

function loadCrack(): CrackState | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CrackState>;
    const x = parsed.origin?.x;
    const y = parsed.origin?.y;
    const seed = parsed.seed;
    if (typeof x !== 'number' || typeof y !== 'number' || typeof seed !== 'number') return null;
    // validate the seed so a corrupted entry cannot stall the overlay
    mulberry32(seed)();
    const at = typeof parsed.at === 'number' ? parsed.at : undefined;
    return at ? { origin: { x, y }, seed, at } : { origin: { x, y }, seed };
  } catch {
    return null;
  }
}

function saveCrack(crack: CrackState | null): void {
  try {
    if (crack) sessionStorage.setItem(SESSION_KEY, JSON.stringify(crack));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* private mode: the crack simply does not persist */
  }
}

interface CasseState {
  crack: CrackState | null;
  arsenalOpen: boolean;
  /** First call cracks the glass; the next opens the arsenal. */
  strike: (origin: { x: number; y: number }) => 'crack' | 'arsenal';
  openArsenal: () => void;
  closeArsenal: () => void;
  reset: () => void;
}

const initialCrack = loadCrack();

export const useCasse = create<CasseState>((set, get) => ({
  crack: initialCrack,
  arsenalOpen: false,
  strike: (origin) => {
    if (!get().crack) {
      const crack = { origin, seed: newCrackSeed(), at: Date.now() };
      saveCrack(crack);
      set({ crack });
      return 'crack';
    }
    set({ arsenalOpen: true });
    return 'arsenal';
  },
  openArsenal: () => set({ arsenalOpen: true }),
  closeArsenal: () => set({ arsenalOpen: false }),
  reset: () => {
    saveCrack(null);
    set({ crack: null, arsenalOpen: false });
  },
}));

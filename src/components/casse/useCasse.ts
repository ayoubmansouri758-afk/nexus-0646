// Part 05 §3 — the three-beat entry state: armed hammer → shattered glass → arsenal.
// The hammer is the visitor's hand; the first click arms it, the second breaks
// the glass. The crack survives reloads for the session, as requested by the brief.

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

type StrikeResult = 'arm' | 'crack' | 'arsenal';

interface CasseState {
  crack: CrackState | null;
  /** True while the hammer is in the visitor's hand, before the second click. */
  armed: boolean;
  arsenalOpen: boolean;
  /** First call arms the hammer; the next breaks the glass; after that, opens the arsenal. */
  strike: (origin: { x: number; y: number }) => StrikeResult;
  arm: () => void;
  disarm: () => void;
  openArsenal: () => void;
  closeArsenal: () => void;
  reset: () => void;
}

const initialCrack = loadCrack();

export const useCasse = create<CasseState>((set, get) => ({
  crack: initialCrack,
  armed: false,
  arsenalOpen: false,
  strike: (origin) => {
    if (get().crack) {
      set({ arsenalOpen: true, armed: false });
      return 'arsenal';
    }
    if (!get().armed) {
      set({ armed: true });
      return 'arm';
    }
    const crack = { origin, seed: newCrackSeed(), at: Date.now() };
    saveCrack(crack);
    set({ crack, armed: false });
    return 'crack';
  },
  arm: () => {
    if (!get().crack) set({ armed: true });
  },
  disarm: () => set({ armed: false }),
  openArsenal: () => set({ arsenalOpen: true, armed: false }),
  closeArsenal: () => set({ arsenalOpen: false }),
  reset: () => {
    saveCrack(null);
    set({ crack: null, armed: false, arsenalOpen: false });
  },
}));

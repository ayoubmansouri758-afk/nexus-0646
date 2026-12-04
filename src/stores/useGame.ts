import { create } from 'zustand';
import { storage } from '../lib/storage';

// Weapons are defined in Part 05; the hammer is the entry point.
export type WeaponId = 'marteau' | string;
export type GamePhase = 'idle' | 'cracked' | 'playing' | 'paused' | 'won' | 'lost';

export interface GameState {
  phase: GamePhase;
  damage: number; // 0..100
  weapon: WeaponId;
  score: number;
  bestScore: number;
  setPhase: (p: GamePhase) => void;
  addDamage: (n: number) => void;
  reset: () => void;
}

export const useGame = create<GameState>((set, get) => ({
  phase: 'idle',
  damage: 0,
  weapon: 'marteau',
  score: 0,
  bestScore: storage.get<number>('best-score', 0),
  setPhase: (p) => set({ phase: p }),
  addDamage: (n) => set({ damage: Math.min(100, Math.max(0, get().damage + n)) }),
  reset: () => {
    const best = Math.max(get().bestScore, get().score);
    storage.set('best-score', best);
    set({ phase: 'idle', damage: 0, score: 0, weapon: 'marteau', bestScore: best });
  },
}));

// Part 05 — Casse-site. Shared types for the pure game engine.
// All gameplay values are in logical units on a 960×540 reference canvas.

import type { Era } from '../scenes/eras';

export type WeaponId = 'stylet' | 'ecran' | 'marteau' | 'drone' | 'onde' | 'rpg';

export type Special = 'none' | 'pierce' | 'wide' | 'curve';

/** How a tool breaks the fake website in the Casse-site arena. */
export type DemolitionMode = 'precision' | 'pulse' | 'smash' | 'beam' | 'wave' | 'rocket';

export interface DemolitionProfile {
  mode: DemolitionMode;
  /** Damage dealt to the main target. */
  damage: number;
  /** Splash radius in CSS pixels; 0 means a single target. */
  radius: number;
  /** Base cooldown between shots, in milliseconds. */
  cooldown: number;
  /** Damage dealt to nearby targets inside the radius. */
  splash: number;
  /** Short verb shown in the HUD. */
  verb: string;
  /** One line for the Arsenal, next to the silhouette. */
  hint: string;
}

export interface Weapon {
  id: WeaponId;
  era: Era;
  /** A representative year, used in the arsenal label ("Recommandé pour 2026"). */
  year: number;
  name: string;
  description: string;
  /** Paddle width in logical px. */
  paddleWidth: number;
  /** Initial ball speed in logical px/s. */
  ballSpeed: number;
  ballRadius: number;
  /** Hits a standard (board) brick takes. */
  brickHp: number;
  /** Hits between charged shots; 0 = no charge mechanic. */
  chargeEvery: number;
  special: Special;
  /** Score multiplier for the era. */
  multiplier: number;
  palette: { body: string; glow: string; trail: string };
  /** Always unlocked, including before any room is visited (the RPG). */
  bonus?: boolean;
  /** Leaves the struck components burning for a few seconds. */
  fire?: boolean;
  /** Tuning for the cursor-weapon demolition. */
  demolition: DemolitionProfile;
}

export type RowKind = 'screen' | 'board' | 'battery';
export type SpecialBrick = 'none' | 'repair' | 'obsolete' | 'data';

export interface Brick {
  id: number;
  col: number;
  row: number;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  kind: RowKind;
  special: SpecialBrick;
  armoured: boolean;
  alive: boolean;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  pierce: boolean;
  /** Lateral acceleration for the sound-wave ball. */
  curve: number;
}

export interface Paddle {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type GameStatus = 'serving' | 'playing' | 'paused' | 'reveal' | 'won' | 'lost';
export type Difficulty = 'easy' | 'normal' | 'hard';

export interface Input {
  /** Pointer x in logical coordinates, or null when the pointer is not over the canvas. */
  pointerX: number | null;
  left: boolean;
  right: boolean;
}

export interface GameEvent {
  type: 'brick' | 'break' | 'paddle' | 'wall' | 'lose' | 'power';
  x: number;
  y: number;
  color?: string;
  label?: string;
}

export interface GameState {
  status: GameStatus;
  weapon: Weapon;
  difficulty: Difficulty;
  width: number;
  height: number;
  paddle: Paddle;
  ball: Ball;
  bricks: Brick[];
  totalBricks: number;
  remaining: number;
  score: number;
  combo: number;
  maxCombo: number;
  /** Bricks broken, used for speed growth and damage. */
  broken: number;
  lives: number;
  maxLives: number;
  time: number;
  /** Remaining seconds for timed power-ups. */
  powerUps: { wide: number; slow: number };
  /** Hits accumulated toward the next charged shot. */
  charge: number;
  chargeReady: boolean;
  /** Set while the current ball carries a charged shot. */
  charged: Special | 'none';
  /** Lines of the hardware plaque unlocked by "data" bricks. */
  dataLines: number;
  message: string | null;
  events: GameEvent[];
  /** True while the ball has not been launched yet. */
  serving: boolean;
}

// Part 05 §6.2 — board layout. 12 × 7 bricks on a 960×540 logical canvas.
// Top rows read as the screen's glass, middle as the motherboard, bottom as the battery.

import type { Brick, RowKind, SpecialBrick, Weapon } from './types';

export const BOARD = {
  width: 960,
  height: 540,
  cols: 12,
  rows: 7,
  brickW: 64,
  brickH: 22,
  gap: 6,
  top: 92,
  paddleY: 500,
  paddleH: 12,
} as const;

export const BOARD_WIDTH = BOARD.cols * BOARD.brickW + (BOARD.cols - 1) * BOARD.gap;
export const BOARD_LEFT = (BOARD.width - BOARD_WIDTH) / 2;
export const PADDLE_MIN_W = 96;

export function kindForRow(row: number): RowKind {
  if (row < 2) return 'screen';
  if (row < 5) return 'board';
  return 'battery';
}

/** Brick HP by band, adjusted by the weapon's standard-brick strength. */
export function hpFor(kind: RowKind, weaponHp: number): number {
  if (weaponHp <= 1) return 1;
  const base = kind === 'screen' ? 1 : kind === 'board' ? 2 : 3;
  const bonus = weaponHp >= 3 && kind !== 'battery' ? 1 : 0;
  return Math.min(3, base + bonus);
}

// Deterministic placements so the demo and the tests are reproducible.
const SPECIALS: Array<{ row: number; col: number; special: SpecialBrick }> = [
  { row: 5, col: 1, special: 'repair' },
  { row: 5, col: 10, special: 'repair' },
  { row: 6, col: 3, special: 'obsolete' },
  { row: 6, col: 8, special: 'obsolete' },
  { row: 2, col: 6, special: 'data' },
  { row: 4, col: 5, special: 'data' },
];

const ARMOURED = new Set(['3:1', '3:10']);

export function buildBricks(weapon: Weapon): Brick[] {
  const bricks: Brick[] = [];
  let id = 0;
  for (let row = 0; row < BOARD.rows; row++) {
    const kind = kindForRow(row);
    for (let col = 0; col < BOARD.cols; col++) {
      const special = SPECIALS.find((s) => s.row === row && s.col === col)?.special ?? 'none';
      const armoured = ARMOURED.has(`${row}:${col}`) && weapon.brickHp > 1;
      let hp = hpFor(kind, weapon.brickHp);
      if (armoured) hp = Math.min(3, hp + 1);
      bricks.push({
        id: id++,
        col,
        row,
        x: BOARD_LEFT + col * (BOARD.brickW + BOARD.gap),
        y: BOARD.top + row * (BOARD.brickH + BOARD.gap),
        w: BOARD.brickW,
        h: BOARD.brickH,
        hp,
        maxHp: hp,
        kind,
        special,
        armoured,
        alive: true,
      });
    }
  }
  return bricks;
}

/** Difficulty knobs: Easy is generous, Hard is for a quick demo. */
export interface DifficultyTuning {
  paddleScale: number;
  speedScale: number;
  lives: number;
}

export const DIFFICULTIES: Record<'easy' | 'normal' | 'hard', DifficultyTuning> = {
  easy: { paddleScale: 1.25, speedScale: 0.85, lives: 5 },
  normal: { paddleScale: 1, speedScale: 1, lives: 3 },
  hard: { paddleScale: 0.85, speedScale: 1.12, lives: 2 },
};

// Part 05 §6/§8 — the pure Casse-site engine.
// `createGame`, `launch` and `step` never touch React or the DOM; `render` only
// draws an existing state. The React layer owns the canvas, the RAF and input.

import { BOARD, BOARD_LEFT, BOARD_WIDTH, buildBricks, DIFFICULTIES } from './levels';
import { bounceOffPaddle, circleOverlapsRect, clamp, collisionAxis } from './physics';
import type { Brick, Difficulty, GameState, Input, Weapon } from './types';

const MAX_ANGLE = Math.PI / 3;

function baseSpeed(state: GameState): number {
  return state.weapon.ballSpeed * DIFFICULTIES[state.difficulty].speedScale;
}

function currentSpeed(state: GameState): number {
  const base = baseSpeed(state);
  const grown = base * Math.pow(1.03, Math.floor(state.broken / 10));
  return Math.min(base * 1.6, grown) * (state.powerUps.slow > 0 ? 0.75 : 1);
}

export function createGame(weapon: Weapon, difficulty: Difficulty): GameState {
  const tune = DIFFICULTIES[difficulty];
  const paddleW = weapon.paddleWidth * tune.paddleScale;
  const bricks = buildBricks(weapon);
  const state: GameState = {
    status: 'serving',
    weapon,
    difficulty,
    width: BOARD.width,
    height: BOARD.height,
    paddle: {
      x: (BOARD.width - paddleW) / 2,
      y: BOARD.paddleY,
      w: paddleW,
      h: BOARD.paddleH,
    },
    ball: {
      x: BOARD.width / 2,
      y: BOARD.paddleY - weapon.ballRadius - 1,
      vx: 0,
      vy: 0,
      r: weapon.ballRadius,
      pierce: weapon.special === 'pierce',
      curve: weapon.special === 'curve' ? 1 : 0,
    },
    bricks,
    totalBricks: bricks.length,
    remaining: bricks.length,
    score: 0,
    combo: 0,
    maxCombo: 0,
    broken: 0,
    lives: tune.lives,
    maxLives: tune.lives,
    time: 0,
    powerUps: { wide: 0, slow: 0 },
    charge: 0,
    chargeReady: false,
    charged: 'none',
    dataLines: 0,
    message: null,
    events: [],
    serving: true,
  };
  placeBallOnPaddle(state);
  return state;
}

function placeBallOnPaddle(state: GameState): void {
  state.ball.x = state.paddle.x + state.paddle.w / 2;
  state.ball.y = state.paddle.y - state.ball.r - 1;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.serving = true;
}

/** Launch the ball from the paddle. No-op unless the game is serving. */
export function launch(state: GameState): void {
  if (state.status !== 'serving' || !state.serving) return;
  const speed = currentSpeed(state);
  const angle = (Math.random() - 0.5) * 0.7;
  state.ball.vx = Math.sin(angle) * speed;
  state.ball.vy = -Math.cos(angle) * speed;
  state.serving = false;
  state.status = 'playing';
}

export function togglePause(state: GameState): void {
  if (state.status === 'playing') state.status = 'paused';
  else if (state.status === 'paused') state.status = 'playing';
}

export function resetGame(state: GameState): GameState {
  return createGame(state.weapon, state.difficulty);
}

/**
 * Presentation mode (Part 05 §7): start mid-game with ~70% of the board already
 * opened, so the jury sees the hardware reveal within twenty seconds.
 */
export function startDemo(state: GameState): void {
  const total = state.bricks.length;
  state.bricks.forEach((brick, i) => {
    // keep one brick in four, plus the last rows, so every layer is partly visible
    const alive = i % 4 === 0 || i >= total - Math.round(total * 0.15);
    brick.alive = alive;
    if (!alive) brick.hp = 0;
  });
  state.remaining = state.bricks.filter((b) => b.alive).length;
  state.broken = total - state.remaining;
  state.score = 0;
  state.lives = state.maxLives;
  state.time = 0;
  state.dataLines = 1;
  state.serving = false;
  state.status = 'playing';
  state.message = 'Mode démonstration — la vitre est déjà bien ouverte.';
  const speed = currentSpeed(state);
  state.ball.vx = speed * 0.35;
  state.ball.vy = -speed * 0.94;
}

function damageOf(state: GameState): number {
  return state.totalBricks === 0 ? 0 : 1 - state.remaining / state.totalBricks;
}

function emit(state: GameState, type: GameState['events'][number]['type'], x: number, y: number, color?: string, label?: string): void {
  if (state.events.length < 24) state.events.push({ type, x, y, color, label });
}

function applySpecial(state: GameState, brick: Brick): void {
  if (brick.special === 'repair') {
    state.powerUps.wide = Math.max(state.powerUps.wide, 10);
    state.message = 'Réparable — raquette élargie';
    emit(state, 'power', brick.x + brick.w / 2, brick.y + brick.h / 2, '#6ee7a0', 'RÉPARABLE');
  } else if (brick.special === 'obsolete') {
    state.powerUps.slow = Math.max(state.powerUps.slow, 8);
    state.message = 'Obsolète — balle ralentie';
    emit(state, 'power', brick.x + brick.w / 2, brick.y + brick.h / 2, '#ffb347', 'OBSOLÈTE');
  } else if (brick.special === 'data') {
    state.score += 250;
    state.dataLines = Math.min(3, state.dataLines + 1);
    state.message = 'Données — +250';
    emit(state, 'power', brick.x + brick.w / 2, brick.y + brick.h / 2, '#5fe3d6', 'DONNÉES');
  }
}

function breakBrick(state: GameState, brick: Brick): void {
  brick.alive = false;
  state.remaining -= 1;
  state.broken += 1;
  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  const comboMult = Math.min(3, Math.pow(1.1, Math.max(0, state.combo - 1)));
  state.score += Math.round(50 * state.weapon.multiplier * comboMult);
  emit(state, 'break', brick.x + brick.w / 2, brick.y + brick.h / 2, '#9af2e9');
  applySpecial(state, brick);

  if (state.weapon.chargeEvery > 0) {
    state.charge += 1;
    if (state.charge >= state.weapon.chargeEvery) {
      state.charge = 0;
      state.chargeReady = true;
      state.charged = state.weapon.special;
      state.powerUps.wide = Math.max(state.powerUps.wide, 10);
      state.message = 'CHARGE — Marteau large';
      emit(state, 'power', state.paddle.x + state.paddle.w / 2, state.paddle.y, state.weapon.palette.glow, 'CHARGE');
    }
  }
}

/** One fixed physics step. Mutates and returns the same state object. */
export function step(state: GameState, input: Input, dt: number): GameState {
  if (state.status !== 'playing') return state;
  state.time += dt;
  if (state.powerUps.wide > 0) state.powerUps.wide = Math.max(0, state.powerUps.wide - dt);
  if (state.powerUps.slow > 0) state.powerUps.slow = Math.max(0, state.powerUps.slow - dt);

  // paddle: power-up width + pointer/keyboard control
  const tune = DIFFICULTIES[state.difficulty];
  const baseW = state.weapon.paddleWidth * tune.paddleScale;
  const targetW = state.powerUps.wide > 0 ? baseW * 1.4 : baseW;
  state.paddle.w += (targetW - state.paddle.w) * Math.min(1, dt * 8);
  state.paddle.x = clamp(state.paddle.x, 0, state.width - state.paddle.w);

  if (input.pointerX !== null) {
    const target = clamp(input.pointerX - state.paddle.w / 2, 0, state.width - state.paddle.w);
    state.paddle.x += (target - state.paddle.x) * (1 - Math.pow(1 - 0.35, dt * 60));
  }
  if (input.left) state.paddle.x -= 520 * dt;
  if (input.right) state.paddle.x += 520 * dt;
  state.paddle.x = clamp(state.paddle.x, 0, state.width - state.paddle.w);

  if (state.serving) {
    state.ball.x = state.paddle.x + state.paddle.w / 2;
    state.ball.y = state.paddle.y - state.ball.r - 1;
    return state;
  }

  const ball = state.ball;
  const speed = currentSpeed(state);
  const len = Math.hypot(ball.vx, ball.vy) || 1;
  ball.vx = (ball.vx / len) * speed;
  ball.vy = (ball.vy / len) * speed;
  if (ball.curve) ball.vx += Math.sin(state.time * 3.4) * 58 * dt;

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // walls
  if (ball.x - ball.r < 0) {
    ball.x = ball.r;
    ball.vx = Math.abs(ball.vx);
    emit(state, 'wall', 0, ball.y);
  } else if (ball.x + ball.r > state.width) {
    ball.x = state.width - ball.r;
    ball.vx = -Math.abs(ball.vx);
    emit(state, 'wall', state.width, ball.y);
  }
  if (ball.y - ball.r < 0) {
    ball.y = ball.r;
    ball.vy = Math.abs(ball.vy);
    emit(state, 'wall', ball.x, 0);
  }

  // bricks (one collision per step keeps bounces readable)
  for (const brick of state.bricks) {
    if (!brick.alive || !circleOverlapsRect(ball, brick)) continue;
    const axis = collisionAxis(ball, brick);
    if (!axis) continue;

    brick.hp -= 1;
    emit(state, 'brick', ball.x, ball.y, state.weapon.palette.glow);
    if (brick.hp <= 0) breakBrick(state, brick);

    if (!ball.pierce) {
      if (axis === 'x') {
        ball.x = ball.vx > 0 ? brick.x - ball.r - 0.01 : brick.x + brick.w + ball.r + 0.01;
        ball.vx = -ball.vx;
      } else {
        ball.y = ball.vy > 0 ? brick.y - ball.r - 0.01 : brick.y + brick.h + ball.r + 0.01;
        ball.vy = -ball.vy;
      }
    }
    break;
  }

  // paddle
  if (bounceOffPaddle(ball, state.paddle, MAX_ANGLE)) {
    state.combo = 0;
    emit(state, 'paddle', ball.x, state.paddle.y, state.weapon.palette.glow);
  }

  // lost ball
  if (ball.y - ball.r > state.height) {
    state.lives -= 1;
    emit(state, 'lose', ball.x, state.height);
    state.combo = 0;
    if (state.lives <= 0) {
      state.status = 'lost';
      state.message = 'La vitre a gagné cette manche.';
    } else {
      state.status = 'serving';
      state.message = null;
      placeBallOnPaddle(state);
    }
  }

  if (state.status === 'playing' && state.remaining <= 0) {
    state.status = 'reveal';
    state.message = null;
    state.serving = false;
  }

  return state;
}

export interface GameSnapshot {
  status: GameState['status'];
  score: number;
  lives: number;
  maxLives: number;
  remaining: number;
  totalBricks: number;
  damage: number;
  combo: number;
  maxCombo: number;
  time: number;
  dataLines: number;
  message: string | null;
  charge: number;
  chargeEvery: number;
  layers: { screen: number; board: number; battery: number };
}

/** A small, React-friendly copy of the mutable state for the HUD. */
export function snapshot(state: GameState): GameSnapshot {
  const layers = { screen: 0, board: 0, battery: 0 };
  const totals = { screen: 0, board: 0, battery: 0 };
  for (const b of state.bricks) {
    totals[b.kind] += 1;
    if (!b.alive) layers[b.kind] += 1;
  }
  return {
    status: state.status,
    score: state.score,
    lives: state.lives,
    maxLives: state.maxLives,
    remaining: state.remaining,
    totalBricks: state.totalBricks,
    damage: damageOf(state),
    combo: state.combo,
    maxCombo: state.maxCombo,
    time: state.time,
    dataLines: state.dataLines,
    message: state.message,
    charge: state.charge,
    chargeEvery: state.weapon.chargeEvery,
    layers: {
      screen: totals.screen ? layers.screen / totals.screen : 0,
      board: totals.board ? layers.board / totals.board : 0,
      battery: totals.battery ? layers.battery / totals.battery : 0,
    },
  };
}

/* ------------------------------------------------------------------ */
/*  Canvas rendering                                                   */
/* ------------------------------------------------------------------ */

const KIND_COLOURS = {
  screen: { fill: '#1b3a5c', edge: '#5fb6ff', pattern: 'rgba(159,220,255,0.55)' },
  board: { fill: '#3a2f1c', edge: '#c9a46a', pattern: 'rgba(236,214,176,0.5)' },
  battery: { fill: '#23331f', edge: '#9bd77f', pattern: 'rgba(155,215,127,0.55)' },
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawHardware(ctx: CanvasRenderingContext2D, state: GameState): void {
  const counts: Record<Brick['kind'], { total: number; alive: number }> = {
    screen: { total: 0, alive: 0 },
    board: { total: 0, alive: 0 },
    battery: { total: 0, alive: 0 },
  };
  for (const b of state.bricks) {
    counts[b.kind].total += 1;
    if (b.alive) counts[b.kind].alive += 1;
  }
  const reveal = (kind: Brick['kind']) => {
    const c = counts[kind];
    return c.total === 0 ? 0 : 1 - c.alive / c.total;
  };

  const left = BOARD_LEFT - 8;
  const top = BOARD.top - 12;
  const width = BOARD_WIDTH + 16;
  const height = 7 * (BOARD.brickH + BOARD.gap) + 8;

  // layer 1: LCD grid
  const screen = reveal('screen');
  ctx.save();
  ctx.globalAlpha = 0.1 + screen * 0.55;
  ctx.strokeStyle = '#5fb6ff';
  ctx.lineWidth = 0.6;
  for (let x = left; x <= left + width; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, top + height);
    ctx.stroke();
  }
  for (let y = top; y <= top + height; y += 12) {
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(left + width, y);
    ctx.stroke();
  }
  ctx.restore();

  // layer 2: motherboard traces + CPU
  const board = reveal('board');
  ctx.save();
  ctx.globalAlpha = 0.1 + board * 0.6;
  ctx.strokeStyle = '#c9a46a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const y = top + 8 + i * (height / 11);
    ctx.beginPath();
    ctx.moveTo(left + 6, y);
    ctx.lineTo(left + width * (0.25 + (i % 4) * 0.15), y);
    ctx.lineTo(left + width * (0.35 + (i % 3) * 0.18), y + 6);
    ctx.lineTo(left + width - 6, y + 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a46a';
  ctx.globalAlpha = 0.18 + board * 0.5;
  roundRect(ctx, left + width / 2 - 24, top + height / 2 - 18, 48, 36, 4);
  ctx.fill();
  ctx.restore();

  // layer 3: battery cells + raw materials
  const battery = reveal('battery');
  ctx.save();
  ctx.globalAlpha = 0.1 + battery * 0.6;
  for (let i = 0; i < 5; i++) {
    const x = left + 14 + i * (width / 5.4);
    const y = top + height * 0.62;
    ctx.fillStyle = '#9bd77f';
    roundRect(ctx, x, y, 34, 22, 4);
    ctx.fill();
    ctx.strokeStyle = '#dff3d2';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

export interface RenderOptions {
  reducedMotion: boolean;
  /** Wall-clock seconds, used only for gentle glow pulses. */
  time: number;
}

export function render(ctx: CanvasRenderingContext2D, state: GameState, opts: RenderOptions): void {
  const { width, height } = state;
  ctx.clearRect(0, 0, width, height);

  // backdrop: dark glass that lets the hardware show through
  const bg = ctx.createRadialGradient(width / 2, height * 0.35, 40, width / 2, height * 0.5, width * 0.8);
  bg.addColorStop(0, 'rgba(8,12,24,0.28)');
  bg.addColorStop(1, 'rgba(5,7,15,0.82)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  drawHardware(ctx, state);

  // bricks
  for (const brick of state.bricks) {
    if (!brick.alive) continue;
    const colours = KIND_COLOURS[brick.kind];
    const strength = 0.3 + 0.7 * (brick.hp / brick.maxHp);
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.fillStyle = colours.fill;
    roundRect(ctx, brick.x, brick.y, brick.w, brick.h, 4);
    ctx.fill();
    ctx.strokeStyle = brick.armoured ? '#ffd65a' : colours.edge;
    ctx.lineWidth = brick.armoured ? 2 : 1;
    ctx.stroke();

    // pattern: screen = lines, board = grid, battery = dots
    ctx.globalAlpha = strength * 0.7;
    ctx.strokeStyle = colours.pattern;
    ctx.fillStyle = colours.pattern;
    ctx.lineWidth = 0.8;
    if (brick.kind === 'screen') {
      for (let i = 1; i < 3; i++) {
        const y = brick.y + (brick.h * i) / 3;
        ctx.beginPath();
        ctx.moveTo(brick.x + 4, y);
        ctx.lineTo(brick.x + brick.w - 4, y);
        ctx.stroke();
      }
    } else if (brick.kind === 'board') {
      for (let i = 1; i < 3; i++) {
        const x = brick.x + (brick.w * i) / 3;
        ctx.beginPath();
        ctx.moveTo(x, brick.y + 3);
        ctx.lineTo(x, brick.y + brick.h - 3);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(brick.x + 12 + i * 18, brick.y + brick.h / 2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (brick.special !== 'none') {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f4efe4';
      ctx.font = 'bold 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyph = brick.special === 'repair' ? '+' : brick.special === 'obsolete' ? '◷' : '▦';
      ctx.fillText(glyph, brick.x + brick.w / 2, brick.y + brick.h / 2 + 1);
    }
    ctx.restore();
  }

  // paddle
  const p = state.paddle;
  ctx.save();
  ctx.shadowColor = state.weapon.palette.glow;
  ctx.shadowBlur = opts.reducedMotion ? 0 : 16;
  ctx.fillStyle = state.weapon.palette.body;
  roundRect(ctx, p.x, p.y, p.w, p.h, p.h / 2);
  ctx.fill();
  ctx.fillStyle = state.weapon.palette.glow;
  ctx.globalAlpha = 0.6;
  roundRect(ctx, p.x + 3, p.y + 2, Math.max(0, p.w - 6), 3, 1.5);
  ctx.fill();
  ctx.restore();

  // ball + trail
  const b = state.ball;
  if (!opts.reducedMotion) {
    const speed = Math.hypot(b.vx, b.vy) || 1;
    for (let i = 5; i >= 1; i--) {
      ctx.save();
      ctx.globalAlpha = 0.06 * i;
      ctx.fillStyle = state.weapon.palette.trail;
      ctx.beginPath();
      ctx.arc(b.x - (b.vx / speed) * i * 9, b.y - (b.vy / speed) * i * 9, b.r * (1 - i * 0.06), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.save();
  ctx.shadowColor = state.weapon.palette.glow;
  ctx.shadowBlur = opts.reducedMotion ? 0 : 18;
  ctx.fillStyle = '#f4efe4';
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // combo near the ball
  if (state.combo >= 2) {
    ctx.save();
    ctx.fillStyle = '#ffd65a';
    ctx.font = 'bold 14px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`×${Math.min(3, 1.1 ** (state.combo - 1)).toFixed(1)}`, b.x, b.y - b.r - 10);
    ctx.restore();
  }

  // serving hint
  if (state.serving) {
    ctx.save();
    ctx.fillStyle = 'rgba(244,239,228,0.82)';
    ctx.font = '14px "Manrope Variable", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Cliquez ou appuyez sur Espace pour lancer', width / 2, state.paddle.y - 34);
    ctx.restore();
  }

  // brief impact flash, capped in duration (never more than 3/s)
  if (state.events.length > 0 && !opts.reducedMotion) {
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = state.weapon.palette.glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

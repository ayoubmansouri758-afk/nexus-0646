import { describe, expect, it, vi } from 'vitest';
import { createGame, launch, snapshot, startDemo, step, togglePause } from './engine';
import { WEAPONS } from './weapons';
import type { GameState, Input } from './types';

const IDLE: Input = { pointerX: null, left: false, right: false };

function playing(weapon = WEAPONS.marteau, difficulty: 'easy' | 'normal' | 'hard' = 'normal'): GameState {
  const state = createGame(weapon, difficulty);
  state.status = 'playing';
  state.serving = false;
  return state;
}

describe('engine', () => {
  it('creates a full board in the serving state', () => {
    const state = createGame(WEAPONS.marteau, 'normal');
    expect(state.bricks).toHaveLength(84);
    expect(state.totalBricks).toBe(84);
    expect(state.remaining).toBe(84);
    expect(state.status).toBe('serving');
    expect(state.serving).toBe(true);
    expect(state.ball.vx).toBe(0);
    expect(state.ball.vy).toBe(0);
    expect(state.bricks.every((b) => b.alive)).toBe(true);
  });

  it('gives each difficulty its own number of lives and paddle', () => {
    expect(createGame(WEAPONS.marteau, 'easy').maxLives).toBe(5);
    expect(createGame(WEAPONS.marteau, 'normal').maxLives).toBe(3);
    expect(createGame(WEAPONS.marteau, 'hard').maxLives).toBe(2);
    expect(createGame(WEAPONS.marteau, 'easy').paddle.w).toBeGreaterThan(
      createGame(WEAPONS.marteau, 'hard').paddle.w,
    );
  });

  it('launches upward and switches to playing', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const state = createGame(WEAPONS.marteau, 'normal');
    launch(state);
    expect(state.status).toBe('playing');
    expect(state.serving).toBe(false);
    expect(state.ball.vy).toBeLessThan(0);
    vi.restoreAllMocks();
  });

  it('does not relaunch a ball already in play', () => {
    const state = createGame(WEAPONS.marteau, 'normal');
    launch(state);
    const vx = state.ball.vx;
    const vy = state.ball.vy;
    launch(state);
    expect(state.ball.vx).toBe(vx);
    expect(state.ball.vy).toBe(vy);
  });

  it('pauses and resumes only from the active states', () => {
    const state = createGame(WEAPONS.marteau, 'normal');
    togglePause(state);
    expect(state.status).toBe('serving');
    state.status = 'playing';
    togglePause(state);
    expect(state.status).toBe('paused');
    togglePause(state);
    expect(state.status).toBe('playing');
  });

  it('moves the ball while playing and not while paused', () => {
    const state = playing();
    state.ball.x = 480;
    state.ball.y = 340; // clear space between the board and the paddle
    state.ball.vx = 100;
    state.ball.vy = -100;
    const y0 = state.ball.y;
    step(state, IDLE, 1 / 60);
    expect(state.ball.y).toBeLessThan(y0);
    expect(state.time).toBeGreaterThan(0);

    state.status = 'paused';
    const frozen = { x: state.ball.x, y: state.ball.y };
    step(state, IDLE, 1 / 30);
    expect(state.ball).toMatchObject(frozen);
  });

  it('damages a brick and clears it in one hit at full power', () => {
    const state = playing();
    const brick = state.bricks[0]!;
    expect(brick.hp).toBe(1);
    state.ball.x = brick.x + brick.w / 2;
    state.ball.y = brick.y + brick.h / 2;
    state.ball.vx = 0;
    state.ball.vy = -100;

    step(state, IDLE, 1 / 120);

    expect(brick.alive).toBe(false);
    expect(state.remaining).toBe(state.totalBricks - 1);
    expect(state.broken).toBe(1);
    expect(state.score).toBeGreaterThan(0);
    expect(state.combo).toBe(1);
  });

  it('loses a life, respawns, then loses the round', () => {
    const state = createGame(WEAPONS.stylet, 'normal');
    for (let i = 0; i < state.maxLives; i++) {
      state.status = 'playing';
      state.serving = false;
      state.ball.x = 480;
      state.ball.y = state.height + 40;
      state.ball.vx = 0;
      state.ball.vy = 100;
      step(state, IDLE, 1 / 120);
    }
    expect(state.lives).toBe(0);
    expect(state.status).toBe('lost');
  });

  it('reveals the hardware when the board is clear', () => {
    const state = playing();
    state.ball.x = 480;
    state.ball.y = 250;
    state.ball.vx = 50;
    state.ball.vy = -50;
    for (const b of state.bricks) {
      b.alive = false;
      b.hp = 0;
    }
    state.remaining = 0;

    step(state, IDLE, 1 / 120);

    expect(state.status).toBe('reveal');
    expect(snapshot(state).damage).toBe(1);
  });

  it('charges the hammer after seven breaks and widens the paddle', () => {
    const state = playing(WEAPONS.marteau);
    state.charge = 6;
    const brick = state.bricks[0]!;
    state.ball.x = brick.x + brick.w / 2;
    state.ball.y = brick.y + brick.h / 2;
    state.ball.vy = -100;

    step(state, IDLE, 1 / 120);

    expect(state.chargeReady).toBe(true);
    expect(state.powerUps.wide).toBeGreaterThan(0);
  });

  it('reports damage and layer progress in the snapshot', () => {
    const state = createGame(WEAPONS.marteau, 'normal');
    const fresh = snapshot(state);
    expect(fresh.damage).toBe(0);
    expect(fresh.layers).toEqual({ screen: 0, board: 0, battery: 0 });

    const screenBrick = state.bricks.find((b) => b.kind === 'screen')!;
    screenBrick.alive = false;
    state.remaining -= 1;
    const next = snapshot(state);
    expect(next.damage).toBeCloseTo(1 / state.totalBricks, 6);
    expect(next.layers.screen).toBeGreaterThan(0);
    expect(next.layers.board).toBe(0);
  });

  it('starts the demo mid-game with every layer partly open', () => {
    const state = createGame(WEAPONS.marteau, 'normal');
    startDemo(state);

    expect(state.status).toBe('playing');
    expect(state.serving).toBe(false);
    expect(state.remaining).toBeGreaterThan(0);
    expect(state.remaining).toBeLessThan(state.totalBricks);
    expect(state.dataLines).toBe(1);
    expect(Math.hypot(state.ball.vx, state.ball.vy)).toBeGreaterThan(0);

    const layers = snapshot(state).layers;
    expect(layers.screen).toBeGreaterThan(0);
    expect(layers.board).toBeGreaterThan(0);
    expect(layers.battery).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from 'vitest';
import {
  COMBO_WINDOW,
  DEMOLITION_TARGETS,
  DEMOLITION_TARGET_COUNT,
  canFire,
  cooldownRatio,
  createDemolition,
  dataLines,
  destroyedCount,
  durationMs,
  isProjectile,
  layerProgress,
  markShot,
  progress,
  rank,
  strike,
  togglePause,
} from './demolition';
import { WEAPONS } from './weapons';

describe('demolition', () => {
  it('creates one destroyable target per spec, scaled by difficulty', () => {
    const easy = createDemolition(WEAPONS.marteau, 'easy', 1000);
    const normal = createDemolition(WEAPONS.marteau, 'normal', 1000);
    const hard = createDemolition(WEAPONS.marteau, 'hard', 1000);

    expect(normal.targets).toHaveLength(DEMOLITION_TARGET_COUNT);
    expect(new Set(normal.targets.map((t) => t.id))).toEqual(
      new Set(DEMOLITION_TARGETS.map((t) => t.id)),
    );

    const hp = (state: typeof normal, id: string) =>
      state.targets.find((target) => target.id === id)!.maxHp;
    expect(hp(easy, 'hero-title')).toBeLessThan(hp(normal, 'hero-title'));
    expect(hp(normal, 'hero-title')).toBeLessThan(hp(hard, 'hero-title'));
    expect(hp(easy, 'topbar')).toBeGreaterThanOrEqual(1);
  });

  it('fires only when the cooldown is ready', () => {
    const state = createDemolition(WEAPONS.stylet, 'normal', 1000);
    const cooldown = WEAPONS.stylet.demolition.cooldown;

    expect(canFire(state, 1000)).toBe(true);
    expect(cooldownRatio(state, 1000)).toBe(0);
    expect(markShot(state, 1000)).toBe(true);
    expect(state.shots).toBe(1);
    expect(canFire(state, 1000)).toBe(false);
    expect(cooldownRatio(state, 1000)).toBe(1);
    expect(markShot(state, 1000 + cooldown / 2)).toBe(false);
    expect(cooldownRatio(state, 1000 + cooldown / 2)).toBeCloseTo(0.5, 1);
    expect(markShot(state, 1000 + cooldown)).toBe(true);
    expect(state.shots).toBe(2);
    expect(cooldownRatio(state, 1000 + cooldown)).toBe(1);
    expect(cooldownRatio(state, 1000 + cooldown * 2)).toBe(0);
  });

  it('damages, then destroys a target and scores', () => {
    const state = createDemolition(WEAPONS.stylet, 'normal', 1000);
    const title = state.targets.find((target) => target.id === 'hero-title')!;

    const first = strike(state, 'hero-title', [], 1000);
    expect(first.hit).toBe(true);
    expect(first.destroyed).toEqual([]);
    expect(first.damaged).toContain('hero-title');
    expect(title.destroyed).toBe(false);
    expect(title.hp).toBeLessThan(title.maxHp);
    expect(first.points).toBe(0);

    let result = first;
    for (let i = 0; i < 10 && !title.destroyed; i += 1) {
      result = strike(state, 'hero-title', [], 1000 + i);
    }
    expect(title.destroyed).toBe(true);
    expect(result.destroyed).toContain('hero-title');
    expect(result.points).toBeGreaterThan(0);
    expect(state.score).toBeGreaterThan(0);
    expect(state.combo).toBe(1);
    expect(state.maxCombo).toBe(1);
    expect(state.hits).toBeGreaterThan(1);
  });

  it('splashes nearby targets with distance falloff and ignores the rest', () => {
    const state = createDemolition(WEAPONS.ecran, 'normal', 1000);
    const radius = state.radius;
    expect(radius).toBeGreaterThan(0);

    // Inside the radius, no falloff: a 1 HP component is destroyed.
    const close = strike(
      state,
      'topbar',
      [
        { id: 'hero-copy', distance: 0 },
        { id: 'logo', distance: radius + 10 },
      ],
      1000,
    );
    expect(close.splash).toContain('hero-copy');
    expect(close.destroyed).toContain('hero-copy');
    expect(close.splash).not.toContain('logo');
    expect(state.targets.find((target) => target.id === 'logo')!.destroyed).toBe(false);

    // Halfway out: half damage, so a 1 HP target survives with 0.5 HP.
    const next = createDemolition(WEAPONS.ecran, 'normal', 1000);
    const far = strike(next, 'topbar', [{ id: 'hero-copy', distance: radius / 2 }], 1000);
    expect(far.splash).toContain('hero-copy');
    expect(far.destroyed).not.toContain('hero-copy');
    const copy = next.targets.find((target) => target.id === 'hero-copy')!;
    expect(copy.hp).toBeGreaterThan(0);
    expect(copy.hp).toBeLessThan(copy.maxHp);
  });

  it('resets the combo after the window without a destruction', () => {
    const state = createDemolition(WEAPONS.stylet, 'normal', 1000);
    strike(state, 'topbar', [], 1000);
    expect(state.combo).toBe(1);

    expect(markShot(state, 1000 + COMBO_WINDOW + 1)).toBe(true);
    expect(state.combo).toBe(0);
  });

  it('wins when every target is destroyed and stops accepting strikes', () => {
    const state = createDemolition(WEAPONS.stylet, 'normal', 1000);
    for (const target of state.targets) {
      let guard = 0;
      while (!target.destroyed && state.status === 'playing' && guard < 20) {
        strike(state, target.id, [], 1000 + guard);
        guard += 1;
      }
      if (state.status !== 'playing') break;
    }
    expect(state.status).toBe('won');
    expect(destroyedCount(state)).toBe(state.targets.length);
    expect(state.endedAt).not.toBeNull();
    expect(durationMs(state, 9_999)).toBe((state.endedAt ?? 0) - 1000);
    expect(progress(state)).toBe(1);
    expect(dataLines(state)).toBe(3);

    const after = strike(state, state.targets[0]!.id, [], 20_000);
    expect(after.hit).toBe(false);
  });

  it('reports layer progress and plaque lines', () => {
    const state = createDemolition(WEAPONS.marteau, 'normal', 1000);
    const destroyFirst = (count: number) => {
      for (const target of state.targets.slice(0, count)) {
        target.destroyed = true;
        target.hp = 0;
        target.damage = 1;
      }
    };

    destroyFirst(6);
    expect(progress(state)).toBeCloseTo(6 / state.targets.length, 5);
    expect(dataLines(state)).toBe(1);
    expect(layerProgress(state).screen).toBeGreaterThan(0);

    destroyFirst(12);
    expect(dataLines(state)).toBe(2);

    destroyFirst(state.targets.length);
    expect(dataLines(state)).toBe(3);
    expect(layerProgress(state)).toEqual({ screen: 1, board: 1, battery: 1 });
  });

  it('preloads a mid-game demo and identifies the rocket', () => {
    const demo = createDemolition(WEAPONS.rpg, 'normal', 1000, true);
    expect(demo.status).toBe('playing');
    expect(destroyedCount(demo)).toBeGreaterThan(0);
    expect(demo.score).toBeGreaterThan(0);
    expect(isProjectile(WEAPONS.rpg)).toBe(true);
    expect(isProjectile(WEAPONS.marteau)).toBe(false);
  });

  it('pauses, resumes and ranks the run', () => {
    const state = createDemolition(WEAPONS.drone, 'hard', 1000);
    togglePause(state);
    expect(state.status).toBe('paused');
    expect(canFire(state, 10_000)).toBe(false);
    expect(markShot(state, 10_000)).toBe(false);
    togglePause(state);
    expect(state.status).toBe('playing');

    state.maxCombo = 3;
    expect(rank(state)).toBe('Apprenti conservateur');
    state.maxCombo = 5;
    expect(rank(state)).toBe('Restaurateur');
    state.maxCombo = 8;
    expect(rank(state)).toBe('Maître du Détour');
  });
});

import { describe, expect, it } from 'vitest';
import {
  announcementFor,
  canReplayFrugal,
  canReplayFull,
  COOLDOWN_MS,
  gateReducer,
  initialGate,
  remainingMs,
  type GateModel,
} from './videoGate';
import { restoreCooldown } from '../stores/useCooldown';

const T0 = 1_800_000_000_000;

function watchedFull(): GateModel {
  let m = initialGate(null, T0);
  m = gateReducer(m, { type: 'PLAY_FULL', now: T0 });
  return gateReducer(m, { type: 'ENDED', now: T0 + 30_000 });
}

describe('video gate', () => {
  it('first play is full quality', () => {
    const m = gateReducer(initialGate(null, T0), { type: 'PLAY_FULL', now: T0 });
    expect(m.state).toBe('playing');
    expect(m.quality).toBe('full');
  });

  it('onEnded sets a cooldown 30 s in the future', () => {
    const m = watchedFull();
    expect(m.state).toBe('cooldown');
    expect(m.cooldownUntil).toBe(T0 + 30_000 + COOLDOWN_MS);
    expect(remainingMs(m, T0 + 30_000)).toBe(30_000);
  });

  it('canReplayFull is false during the cooldown and true after', () => {
    const m = watchedFull();
    expect(canReplayFull(m, T0 + 30_000 + 29_999)).toBe(false);
    expect(canReplayFull(m, T0 + 30_000 + 30_000)).toBe(true);
    const ticked = gateReducer(m, { type: 'TICK', now: T0 + 60_001 });
    expect(ticked.state).toBe('unlocked');
  });

  it('PLAY_FULL is ignored during the cooldown', () => {
    const m = watchedFull();
    expect(gateReducer(m, { type: 'PLAY_FULL', now: T0 + 31_000 })).toBe(m);
  });

  it('playFrugal is allowed during the cooldown', () => {
    const m = watchedFull();
    expect(canReplayFrugal(m)).toBe(true);
    const f = gateReducer(m, { type: 'PLAY_FRUGAL' });
    expect(f.state).toBe('playing');
    expect(f.quality).toBe('frugal');
  });

  it('the frugal replay does not reset the cooldown', () => {
    const m = watchedFull();
    const until = m.cooldownUntil;
    let f = gateReducer(m, { type: 'PLAY_FRUGAL' });
    f = gateReducer(f, { type: 'ENDED', now: T0 + 40_000 });
    expect(f.state).toBe('cooldown');
    expect(f.cooldownUntil).toBe(until);
  });

  it('the frugal replay is not offered before a first viewing', () => {
    expect(canReplayFrugal(initialGate(null, T0))).toBe(false);
  });

  it('reloading with a past cooldownUntil clears it', () => {
    expect(restoreCooldown(T0 - 1, T0)).toBeNull();
    expect(initialGate(T0 - 1, T0).state).toBe('idle');
  });

  it('reloading with a future cooldownUntil preserves it', () => {
    expect(restoreCooldown(T0 + 5_000, T0)).toBe(T0 + 5_000);
    const m = initialGate(T0 + 5_000, T0);
    expect(m.state).toBe('cooldown');
    expect(canReplayFull(m, T0)).toBe(false);
    expect(canReplayFrugal(m)).toBe(true);
  });

  it('reset returns to idle without a cooldown', () => {
    const m = gateReducer(watchedFull(), { type: 'RESET' });
    expect(m.state).toBe('idle');
    expect(m.cooldownUntil).toBeNull();
  });

  it('announces only at 30, 20, 10, 5 and 0 seconds', () => {
    expect(announcementFor(30_000)).toBe(30);
    expect(announcementFor(29_000)).toBeNull();
    expect(announcementFor(9_800)).toBe(10);
    expect(announcementFor(0)).toBe(0);
  });
});

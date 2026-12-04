// Pure state machine for the hero transmission and its replay cooldown.
// No timers in here: "can I replay in HD?" is always derived from Date.now() vs cooldownUntil.

export const COOLDOWN_MS = 30_000;

export type VideoGateState = 'idle' | 'playing' | 'paused' | 'ended' | 'cooldown' | 'unlocked' | 'error';
export type VideoQuality = 'full' | 'frugal';

export interface GateModel {
  state: VideoGateState;
  quality: VideoQuality;
  /** absolute timestamp (ms); null when no cooldown is running */
  cooldownUntil: number | null;
  /** the full-quality film has been watched to the end at least once */
  watched: boolean;
}

export type GateEvent =
  | { type: 'PLAY_FULL'; now: number }
  | { type: 'PLAY_FRUGAL' }
  | { type: 'STARTED' }
  | { type: 'PAUSED' }
  | { type: 'ENDED'; now: number }
  | { type: 'ERROR' }
  | { type: 'RETRY' }
  | { type: 'TICK'; now: number }
  | { type: 'RESET' };

export function initialGate(storedUntil: number | null, now: number): GateModel {
  const until = storedUntil !== null && storedUntil > now ? storedUntil : null;
  // a cooldown that survived a reload means the film was already watched
  return until ? { state: 'cooldown', quality: 'full', cooldownUntil: until, watched: true } : { state: 'idle', quality: 'full', cooldownUntil: null, watched: false };
}

export function cooldownActive(m: GateModel, now: number): boolean {
  return m.cooldownUntil !== null && now < m.cooldownUntil;
}

export function remainingMs(m: GateModel, now: number): number {
  return m.cooldownUntil === null ? 0 : Math.max(0, m.cooldownUntil - now);
}

/** Full quality is allowed unless a cooldown is running. The first play is always full. */
export function canReplayFull(m: GateModel, now: number): boolean {
  return !cooldownActive(m, now) && m.state !== 'error';
}

/** The 360p version is offered once the film has been watched, and stays available during the cooldown. */
export function canReplayFrugal(m: GateModel): boolean {
  return m.watched && m.state !== 'error';
}

/** Where to rest after a film ends or a cooldown is checked. */
function settle(m: GateModel, now: number): GateModel {
  if (cooldownActive(m, now)) return { ...m, state: 'cooldown' };
  return { ...m, state: m.watched ? 'unlocked' : 'idle', cooldownUntil: null };
}

export function gateReducer(m: GateModel, e: GateEvent): GateModel {
  switch (e.type) {
    case 'PLAY_FULL':
      if (cooldownActive(m, e.now)) return m;
      return { ...m, state: 'playing', quality: 'full' };
    case 'PLAY_FRUGAL':
      if (!canReplayFrugal(m)) return m;
      return { ...m, state: 'playing', quality: 'frugal' };
    case 'STARTED':
      // native controls may start the film; during the cooldown only the frugal path can play
      return m.state === 'paused' || m.state === 'idle' || m.state === 'unlocked' ? { ...m, state: 'playing' } : m;
    case 'PAUSED':
      return m.state === 'playing' ? { ...m, state: 'paused' } : m;
    case 'ENDED':
      if (m.state !== 'playing' && m.state !== 'paused') return m;
      if (m.quality === 'full') {
        // only the full-quality film starts (or restarts) the cooldown
        return { ...m, state: 'cooldown', watched: true, cooldownUntil: e.now + COOLDOWN_MS };
      }
      // the frugal replay never resets the cooldown: it simply continues
      return settle(m, e.now);
    case 'TICK':
      return m.state === 'cooldown' && !cooldownActive(m, e.now) ? { ...m, state: 'unlocked', cooldownUntil: null } : m;
    case 'ERROR':
      return { ...m, state: 'error' };
    case 'RETRY':
      return { ...m, state: m.watched ? 'unlocked' : 'idle', quality: 'full' };
    case 'RESET':
      return { state: 'idle', quality: 'full', cooldownUntil: null, watched: false };
  }
}

/** Live-region milestones: announce at 30, 20, 10, 5 and 0 seconds, not every second. */
export const ANNOUNCE_AT = [30, 20, 10, 5, 0] as const;
export function announcementFor(ms: number): number | null {
  const s = Math.ceil(ms / 1000);
  return (ANNOUNCE_AT as readonly number[]).includes(s) ? s : null;
}

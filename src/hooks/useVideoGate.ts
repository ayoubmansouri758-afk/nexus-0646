import { useCallback, useEffect, useReducer, useRef, useState, type RefObject } from 'react';
import { useCooldown } from '../stores/useCooldown';
import {
  canReplayFrugal as frugalAllowed,
  canReplayFull as fullAllowed,
  COOLDOWN_MS,
  gateReducer,
  initialGate,
  remainingMs as remainingOf,
  type VideoGateState,
  type VideoQuality,
} from '../lib/videoGate';

// Relative to the app's base URL, so the site also works from a sub-folder or a double-clicked standalone build.
const BASE = import.meta.env.BASE_URL;
export const MEDIA = {
  full: `${BASE}media/nexus-0646-teaser.mp4`,
  frugal: `${BASE}media/nexus-0646-teaser-360p.mp4`,
  poster: `${BASE}media/nexus-0646-poster.avif`,
  captions: `${BASE}media/nexus-0646-teaser.vtt`,
} as const;

export interface VideoGate {
  state: VideoGateState;
  quality: VideoQuality;
  remainingMs: number;
  canReplayFull: boolean;
  canReplayFrugal: boolean;
  playFull: () => void;
  playFrugal: () => void;
  pause: () => void;
  reset: () => void;
  retry: () => void;
  onEnded: () => void;
  onError: () => void;
  onPlay: () => void;
  onPause: () => void;
}

/**
 * Drives the hero <video> through the gate state machine.
 * The cooldown is an absolute timestamp shared with the cooldown store (localStorage),
 * so it survives reloads. A 250 ms interval runs only while the cooldown is active,
 * and only to refresh the countdown text.
 */
export function useVideoGate(videoRef: RefObject<HTMLVideoElement | null>): VideoGate {
  const storedUntil = useCooldown((s) => s.cooldownUntil);
  const startCooldown = useCooldown((s) => s.start);
  const clearCooldown = useCooldown((s) => s.clear);
  const [model, dispatch] = useReducer(gateReducer, storedUntil, (u) => initialGate(u, Date.now()));
  const [now, setNow] = useState(() => Date.now());
  const ignorePause = useRef(false);

  // the store was cleared elsewhere (Réinitialiser)
  useEffect(() => {
    if (storedUntil === null && model.cooldownUntil !== null && Date.now() < model.cooldownUntil) dispatch({ type: 'RESET' });
  }, [storedUntil, model.cooldownUntil]);

  useEffect(() => {
    if (model.state !== 'cooldown') return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      dispatch({ type: 'TICK', now: t });
    }, 250);
    return () => window.clearInterval(id);
  }, [model.state]);

  useEffect(() => {
    if (model.state === 'unlocked' && storedUntil !== null && Date.now() >= storedUntil) clearCooldown();
  }, [model.state, storedUntil, clearCooldown]);

  const load = useCallback(
    (quality: VideoQuality) => {
      const v = videoRef.current;
      if (!v) return;
      const src = quality === 'full' ? MEDIA.full : MEDIA.frugal;
      if (!v.currentSrc.endsWith(src.replace(/^\.?\//, ''))) {
        ignorePause.current = true;
        v.preload = quality === 'frugal' ? 'none' : 'metadata';
        v.src = src;
        v.load();
      } else {
        v.currentTime = 0;
      }
      v.play().catch(() => {
        // autoplay refused: leave the big play button visible rather than an error
        dispatch({ type: 'PAUSED' });
      });
    },
    [videoRef],
  );

  const playFull = useCallback(() => {
    if (!fullAllowed(model, Date.now())) return;
    dispatch({ type: 'PLAY_FULL', now: Date.now() });
    load('full');
  }, [model, load]);

  const playFrugal = useCallback(() => {
    if (!frugalAllowed(model)) return;
    dispatch({ type: 'PLAY_FRUGAL' });
    load('frugal');
  }, [model, load]);

  const onEnded = useCallback(() => {
    const t = Date.now();
    if (model.quality === 'full') startCooldown(COOLDOWN_MS);
    setNow(t);
    dispatch({ type: 'ENDED', now: t });
  }, [model.quality, startCooldown]);

  const reset = useCallback(() => {
    clearCooldown();
    videoRef.current?.pause();
    dispatch({ type: 'RESET' });
  }, [clearCooldown, videoRef]);

  return {
    state: model.state,
    quality: model.quality,
    remainingMs: remainingOf(model, now),
    canReplayFull: fullAllowed(model, now),
    canReplayFrugal: frugalAllowed(model),
    playFull,
    playFrugal,
    pause: () => videoRef.current?.pause(),
    reset,
    retry: () => dispatch({ type: 'RETRY' }),
    onEnded,
    onError: () => dispatch({ type: 'ERROR' }),
    onPlay: () => {
      ignorePause.current = false;
      // the HD film cannot be restarted during the cooldown, even from the native controls
      if (model.state === 'cooldown') {
        videoRef.current?.pause();
        return;
      }
      dispatch({ type: 'STARTED' });
    },
    onPause: () => {
      // switching sources fires a pause; only real pauses count
      if (ignorePause.current) return;
      const v = videoRef.current;
      if (v && !v.ended) dispatch({ type: 'PAUSED' });
    },
  };
}

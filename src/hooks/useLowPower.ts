import { useExperience } from '../stores/useExperience';
import { useWebGL } from './useWebGL';
import { useMediaQuery } from './useMediaQuery';

export type Quality = 'high' | 'medium' | 'low' | '2d';

interface Signals {
  webgl: boolean;
  manualLowPower: boolean;
  reducedMotion: boolean;
  smallScreen: boolean;
  modestDevice: boolean;
}

/** Pure: picks the rendering quality from the device signals. */
export function pickQuality(s: Signals): Quality {
  if (!s.webgl) return '2d';
  if (s.manualLowPower || s.reducedMotion) return 'low';
  if (s.smallScreen || s.modestDevice) return 'medium';
  return 'high';
}

function modest(): boolean {
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || memory <= 4;
}

export function useLowPower(): { quality: Quality; lowPower: boolean } {
  const webgl = useWebGL();
  const manualLowPower = useExperience((s) => s.lowPower);
  const reducedMotion = useExperience((s) => s.reducedMotion);
  const smallScreen = useMediaQuery('(max-width: 768px)');
  const quality = pickQuality({ webgl, manualLowPower, reducedMotion, smallScreen, modestDevice: modest() });
  return { quality, lowPower: quality !== 'high' };
}

import { useMemo } from 'react';

let cached: boolean | null = null;

/** Detects WebGL2 once per page load. */
export function hasWebGL2(): boolean {
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    cached = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

export function useWebGL(): boolean {
  return useMemo(() => hasWebGL2(), []);
}

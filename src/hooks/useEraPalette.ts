import type { CSSProperties } from 'react';
import { useExperience } from '../stores/useExperience';
import { eraPalette, type Era, type Palette } from '../scenes/eras';

/** The era's palette for the current theme (day or night). */
export function useEraPalette(era: Era): Palette {
  const theme = useExperience((s) => s.theme);
  return eraPalette(era, theme);
}

/** CSS variables for the artifact drawings: the era accent and a surface that suits the theme. */
export function useArtInk(era: Era | null): CSSProperties {
  const theme = useExperience((s) => s.theme);
  const accent = era ? eraPalette(era, theme).accent : theme === 'light' ? '#9a7437' : '#c9a46a';
  return { ['--art-accent' as string]: accent } as CSSProperties;
}

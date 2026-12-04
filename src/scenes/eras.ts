export type Era = 'origines' | 'reseaux' | 'resilience' | 'solutions' | 'horizon';
export type Wing = 'memoire' | 'present' | 'horizon';

export const YEAR_MIN = 2006;
export const YEAR_MAX = 2046;
export const YEAR_PRESENT = 2026;

interface EraInfo {
  room: string;
  from: number;
  to: number;
}

export const ERAS: Record<Era, EraInfo> = {
  origines: { room: 'Salle des Origines', from: 2006, to: 2012 },
  reseaux: { room: 'Salle des Réseaux', from: 2013, to: 2019 },
  resilience: { room: 'Salle de la Résilience', from: 2020, to: 2026 },
  solutions: { room: 'Salle des Solutions', from: 2027, to: 2035 },
  horizon: { room: 'Salle Horizon', from: 2036, to: 2046 },
};

export const WINGS: Record<Wing, string> = {
  memoire: 'Aile Mémoire',
  present: 'Aile Présent',
  horizon: 'Aile Horizon',
};

export function clampYear(year: number): number {
  if (!Number.isFinite(year)) return YEAR_PRESENT;
  return Math.min(YEAR_MAX, Math.max(YEAR_MIN, Math.round(year)));
}

/** Pure: the era (room family) a year belongs to. */
export function getEra(year: number): Era {
  const y = clampYear(year);
  if (y <= 2012) return 'origines';
  if (y <= 2019) return 'reseaux';
  if (y <= 2026) return 'resilience';
  if (y <= 2035) return 'solutions';
  return 'horizon';
}

export function getWing(year: number): Wing {
  const y = clampYear(year);
  if (y < YEAR_PRESENT) return 'memoire';
  if (y === YEAR_PRESENT) return 'present';
  return 'horizon';
}

/** Room shown for a year. 2026 is the 20th-anniversary room. */
export function roomLabel(year: number): string {
  if (clampYear(year) === YEAR_PRESENT) return 'Salle du 20e anniversaire';
  return ERAS[getEra(year)].room;
}

/** Whether what is shown for this year is documented history or imagined future. */
export function yearKind(year: number): 'real' | 'speculative' {
  return clampYear(year) <= YEAR_PRESENT ? 'real' : 'speculative';
}

/** Text read by screen readers on the timeline: "Année 2017, salle des réseaux". */
export function yearValueText(year: number): string {
  const room = roomLabel(year);
  return `Année ${clampYear(year)}, ${room.toLocaleLowerCase('fr-FR')}`;
}

export interface Palette { fog: string; key: string; fill: string; accent: string; floor: string; wall: string }

/** Per-era look of the museum (Part 03 §3.3). The 3D scene, the 2D gallery and Nexi read it. */
export interface EraConfig {
  id: Era;
  label: string;
  years: [number, number];
  palette: Palette;
  /** The same room by day, for the light theme. */
  paletteLight: Palette;
  props: Array<'crt' | 'phone' | 'server' | 'drone' | 'hologram' | 'seed' | 'clock'>;
  mood: string;
  fogDensity: number;
}

export const ERA_CONFIG: Record<Era, EraConfig> = {
  origines: {
    id: 'origines', label: 'Origines', years: [2006, 2012],
    palette: { fog: '#1a140c', key: '#ffcf8a', fill: '#5b8c5a', accent: '#8fdc7a', floor: '#2a2118', wall: '#3a2e20' },
    paletteLight: { fog: '#efe6d6', key: '#fff3dc', fill: '#9cc08f', accent: '#5f8a2e', floor: '#e3d6bf', wall: '#d9c8aa' },
    props: ['crt', 'phone', 'clock'], mood: 'Les débuts, l’analogique qui bascule', fogDensity: 0.05,
  },
  reseaux: {
    id: 'reseaux', label: 'Réseaux', years: [2013, 2019],
    palette: { fog: '#0b1424', key: '#a9c8ff', fill: '#3a6bd1', accent: '#6fb6ff', floor: '#121c2e', wall: '#1a2740' },
    paletteLight: { fog: '#e4ecf7', key: '#ffffff', fill: '#86a9e3', accent: '#2a64c4', floor: '#d3deee', wall: '#c5d4ea' },
    props: ['phone', 'server', 'drone'], mood: 'Le monde se met en réseau', fogDensity: 0.045,
  },
  resilience: {
    id: 'resilience', label: 'Résilience', years: [2020, 2026],
    palette: { fog: '#1a0e0c', key: '#ffd9a8', fill: '#b5473c', accent: '#ffb347', floor: '#22161a', wall: '#2e1d20' },
    paletteLight: { fog: '#f5e9e2', key: '#fff6ec', fill: '#d99383', accent: '#b4561a', floor: '#eadacf', wall: '#e0cabd' },
    props: ['seed', 'server', 'clock'], mood: 'Tenir, comprendre, reconstruire', fogDensity: 0.05,
  },
  solutions: {
    id: 'solutions', label: 'Solutions', years: [2027, 2035],
    palette: { fog: '#0d1a12', key: '#fff1c9', fill: '#5fae6e', accent: '#c9a46a', floor: '#16241a', wall: '#1f3324' },
    paletteLight: { fog: '#e6f0e4', key: '#fffbea', fill: '#8cc493', accent: '#7a6020', floor: '#d5e4d2', wall: '#c6dac3' },
    props: ['seed', 'drone', 'clock'], mood: 'Réparer ce qui peut l’être', fogDensity: 0.04,
  },
  horizon: {
    id: 'horizon', label: 'Horizon', years: [2036, 2046],
    palette: { fog: '#06101a', key: '#bff7f1', fill: '#3b2a6b', accent: '#5fe3d6', floor: '#0a1420', wall: '#0f1d2e' },
    paletteLight: { fog: '#e3f1f2', key: '#ffffff', fill: '#ab9fd8', accent: '#0d877d', floor: '#d1e5e7', wall: '#c3dbde' },
    props: ['hologram', 'seed', 'clock'], mood: 'Ce que nous choisissons de devenir', fogDensity: 0.035,
  },
};

/** Camera depth along the corridor: 2006 → 0, 2046 → -40. */
export function yearToZ(year: number): number {
  return ((YEAR_MIN - clampYear(year)) / (YEAR_MAX - YEAR_MIN)) * 40;
}

export function eraPalette(era: Era, theme: 'light' | 'dark'): Palette {
  return theme === 'light' ? ERA_CONFIG[era].paletteLight : ERA_CONFIG[era].palette;
}

// Part 05 §4 — era-specific weapons and their tuning.
// Every era owns one tool; the museum's current year selects the default.

import { getEra, type Era } from '../scenes/eras';
import type { Weapon, WeaponId } from './types';

export const WEAPONS: Record<WeaponId, Weapon> = {
  stylet: {
    id: 'stylet',
    era: 'origines',
    year: 2006,
    name: 'Stylet de plastique',
    description: 'Lourd et lent. La balle frappe large et les briques tiennent trois coups.',
    paddleWidth: 190,
    ballSpeed: 260,
    ballRadius: 9,
    brickHp: 3,
    chargeEvery: 0,
    special: 'none',
    multiplier: 1,
    palette: { body: '#e7dcc3', glow: '#ffcf87', trail: 'rgba(255,207,135,0.5)' },
  },
  ecran: {
    id: 'ecran',
    era: 'reseaux',
    year: 2013,
    name: 'Écran fissuré',
    description: 'Rapide et nerveux. Petite raquette, briques fragiles, quelques hoquets.',
    paddleWidth: 120,
    ballSpeed: 380,
    ballRadius: 6,
    brickHp: 2,
    chargeEvery: 0,
    special: 'none',
    multiplier: 1.1,
    palette: { body: '#9fdcff', glow: '#5fb6ff', trail: 'rgba(95,182,255,0.5)' },
  },
  marteau: {
    id: 'marteau',
    era: 'resilience',
    year: 2026,
    name: 'Marteau holographique',
    description: 'Équilibré. Tous les sept impacts, la raquette se déploie : CHARGE.',
    paddleWidth: 150,
    ballSpeed: 320,
    ballRadius: 7,
    brickHp: 2,
    chargeEvery: 7,
    special: 'wide',
    multiplier: 1.2,
    palette: { body: '#7fe9df', glow: '#5fe3d6', trail: 'rgba(95,227,214,0.55)' },
  },
  drone: {
    id: 'drone',
    era: 'solutions',
    year: 2032,
    name: 'Drone de démolition',
    description: 'Étroit et précis. La balle traverse les briques : un seul impact suffit.',
    paddleWidth: 110,
    ballSpeed: 420,
    ballRadius: 5,
    brickHp: 1,
    chargeEvery: 0,
    special: 'pierce',
    multiplier: 1.35,
    palette: { body: '#9bd77f', glow: '#6ee7a0', trail: 'rgba(110,231,160,0.5)' },
  },
  onde: {
    id: 'onde',
    era: 'horizon',
    year: 2040,
    name: 'Onde sonore',
    description: 'Large et étrange. La balle ondule et les briques résistent deux coups.',
    paddleWidth: 180,
    ballSpeed: 340,
    ballRadius: 8,
    brickHp: 2,
    chargeEvery: 0,
    special: 'curve',
    multiplier: 1.5,
    palette: { body: '#c7bfff', glow: '#9d8bff', trail: 'rgba(157,139,255,0.5)' },
  },
};

export const WEAPON_ORDER: WeaponId[] = ['stylet', 'ecran', 'marteau', 'drone', 'onde'];

/** The tool the current era recommends. */
export function weaponForEra(era: Era): Weapon {
  return WEAPON_ORDER.map((id) => WEAPONS[id]).find((w) => w.era === era) ?? WEAPONS.marteau;
}

/** The tool the current year recommends. */
export function weaponForYear(year: number): Weapon {
  return weaponForEra(getEra(year));
}

/**
 * The current era's weapon is always available. Other weapons unlock once the
 * visitor has walked through their era (visitedEras), which ties the game to the museum.
 */
export function isWeaponUnlocked(
  weapon: Weapon,
  currentEra: Era,
  visitedEras: readonly Era[],
): boolean {
  return weapon.era === currentEra || visitedEras.includes(weapon.era);
}

/** Era label used by the arsenal ("Visitez la salle des Réseaux…"). */
export const ERA_NAMES: Record<Era, string> = {
  origines: 'Salle des Origines',
  reseaux: 'Salle des Réseaux',
  resilience: 'Salle du 20e anniversaire',
  solutions: 'Salle des Solutions',
  horizon: 'Salle Horizon',
};

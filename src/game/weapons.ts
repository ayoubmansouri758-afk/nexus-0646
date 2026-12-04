// Part 05 §4 — era-specific weapons and their tuning.
// Every era owns one tool; the museum's current year selects the default.
// The RPG is a bonus tool, always unlocked, added for the cursor demolition.

import { getEra, type Era } from '../scenes/eras';
import type { Weapon, WeaponId } from './types';

export const WEAPONS: Record<WeaponId, Weapon> = {
  stylet: {
    id: 'stylet',
    era: 'origines',
    year: 2006,
    name: 'Stylet de plastique',
    description: 'Précis et nerveux : une touche, une cible. Idéal pour les petits composants.',
    paddleWidth: 190,
    ballSpeed: 260,
    ballRadius: 9,
    brickHp: 3,
    chargeEvery: 0,
    special: 'none',
    multiplier: 1,
    palette: { body: '#e7dcc3', glow: '#ffcf87', trail: 'rgba(255,207,135,0.5)' },
    demolition: {
      mode: 'precision',
      damage: 1,
      radius: 0,
      cooldown: 140,
      splash: 0,
      verb: 'Pique',
      hint: 'Précision · une cible · cadence rapide',
    },
  },
  ecran: {
    id: 'ecran',
    era: 'reseaux',
    year: 2013,
    name: 'Écran fissuré',
    description: 'Une impulsion électromagnétique qui fissure tout un bloc d’un seul coup.',
    paddleWidth: 120,
    ballSpeed: 380,
    ballRadius: 6,
    brickHp: 2,
    chargeEvery: 0,
    special: 'none',
    multiplier: 1.1,
    palette: { body: '#9fdcff', glow: '#5fb6ff', trail: 'rgba(95,182,255,0.5)' },
    demolition: {
      mode: 'pulse',
      damage: 1,
      radius: 130,
      cooldown: 520,
      splash: 1,
      verb: 'Impulse',
      hint: 'Impulsion · dégâts en zone · anti-données',
    },
  },
  marteau: {
    id: 'marteau',
    era: 'resilience',
    year: 2026,
    name: 'Marteau holographique',
    description: 'Frappe lourde et onde de choc. La relique de la salle du 20e anniversaire.',
    paddleWidth: 150,
    ballSpeed: 320,
    ballRadius: 7,
    brickHp: 2,
    chargeEvery: 7,
    special: 'wide',
    multiplier: 1.2,
    palette: { body: '#7fe9df', glow: '#5fe3d6', trail: 'rgba(95,227,214,0.55)' },
    demolition: {
      mode: 'smash',
      damage: 2,
      radius: 86,
      cooldown: 380,
      splash: 0.9,
      verb: 'Frappe',
      hint: 'Frappe lourde · onde de choc · recharge moyenne',
    },
  },
  drone: {
    id: 'drone',
    era: 'solutions',
    year: 2032,
    name: 'Drone de démolition',
    description: 'Un laser concentré, guidé à la souris. Une cible à la fois, mais quelle cible.',
    paddleWidth: 110,
    ballSpeed: 420,
    ballRadius: 5,
    brickHp: 1,
    chargeEvery: 0,
    special: 'pierce',
    multiplier: 1.35,
    palette: { body: '#9bd77f', glow: '#6ee7a0', trail: 'rgba(110,231,160,0.5)' },
    demolition: {
      mode: 'beam',
      damage: 2.5,
      radius: 0,
      cooldown: 650,
      splash: 0,
      verb: 'Vise',
      hint: 'Laser · une cible · dégâts concentrés',
    },
  },
  onde: {
    id: 'onde',
    era: 'horizon',
    year: 2040,
    name: 'Onde sonore',
    description: 'Une onde large qui fait vaciller toute la page. Lente, mais difficile à éviter.',
    paddleWidth: 180,
    ballSpeed: 340,
    ballRadius: 8,
    brickHp: 2,
    chargeEvery: 0,
    special: 'curve',
    multiplier: 1.5,
    palette: { body: '#c7bfff', glow: '#9d8bff', trail: 'rgba(157,139,255,0.5)' },
    demolition: {
      mode: 'wave',
      damage: 1,
      radius: 205,
      cooldown: 720,
      splash: 1,
      verb: 'Ondule',
      hint: 'Onde large · toute la page vacille · lente',
    },
  },
  rpg: {
    id: 'rpg',
    era: 'horizon',
    year: 2046,
    name: 'RPG de démolition',
    description: 'La roquette de 2046. Explosion large, dégâts massifs, rechargement lent.',
    paddleWidth: 170,
    ballSpeed: 300,
    ballRadius: 9,
    brickHp: 1,
    chargeEvery: 0,
    special: 'none',
    multiplier: 1.6,
    bonus: true,
    fire: true,
    palette: { body: '#ffb347', glow: '#ff8c42', trail: 'rgba(255,140,66,0.55)' },
    demolition: {
      mode: 'rocket',
      damage: 4,
      radius: 185,
      cooldown: 1300,
      splash: 2.2,
      verb: 'Tire',
      hint: 'Roquette · explosion large · dégâts massifs',
    },
  },
};

export const WEAPON_ORDER: WeaponId[] = ['stylet', 'ecran', 'marteau', 'drone', 'onde', 'rpg'];

/** One visible line per tool, used by the bottom bar. Kept beside the stats. */
const WEAPON_EFFECTS: Record<WeaponId, string> = {
  stylet: 'Précision · une cible · cadence rapide',
  ecran: 'Impulsion · dégâts en zone · anti-données',
  marteau: 'Frappe lourde · onde de choc · recharge moyenne',
  drone: 'Laser · une cible · dégâts concentrés',
  onde: 'Onde large · toute la page vacille · lente',
  rpg: 'Roquette · explosion large · dégâts massifs',
};

export function weaponEffect(weapon: Weapon): string {
  return WEAPON_EFFECTS[weapon.id];
}

/** The tool the current era recommends. The bonus RPG never replaces an era tool. */
export function weaponForEra(era: Era): Weapon {
  return (
    WEAPON_ORDER.map((id) => WEAPONS[id]).find((w) => !w.bonus && w.era === era) ?? WEAPONS.marteau
  );
}

/** The tool the current year recommends. */
export function weaponForYear(year: number): Weapon {
  return weaponForEra(getEra(year));
}

/**
 * The current era's weapon is always available. Other tools unlock once the
 * visitor has walked through their era (visitedEras). The RPG is a bonus tool
 * and is always available.
 */
export function isWeaponUnlocked(
  weapon: Weapon,
  currentEra: Era,
  visitedEras: readonly Era[],
): boolean {
  return weapon.bonus === true || weapon.era === currentEra || visitedEras.includes(weapon.era);
}

/** Era label used by the arsenal ("Visitez la salle des Réseaux…"). */
export const ERA_NAMES: Record<Era, string> = {
  origines: 'Salle des Origines',
  reseaux: 'Salle des Réseaux',
  resilience: 'Salle du 20e anniversaire',
  solutions: 'Salle des Solutions',
  horizon: 'Salle Horizon',
};

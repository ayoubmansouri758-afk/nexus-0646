import { describe, expect, it } from 'vitest';
import { ERA_NAMES, WEAPON_ORDER, WEAPONS, isWeaponUnlocked, weaponForEra, weaponForYear } from './weapons';

describe('weapons', () => {
  it('defines one weapon per era, in order', () => {
    expect(WEAPON_ORDER).toEqual(['stylet', 'ecran', 'marteau', 'drone', 'onde']);
    const eras = WEAPON_ORDER.map((id) => WEAPONS[id].era);
    expect(new Set(eras).size).toBe(5);
    for (const id of WEAPON_ORDER) {
      expect(WEAPONS[id].name.length).toBeGreaterThan(0);
      expect(WEAPONS[id].paddleWidth).toBeGreaterThan(0);
      expect(WEAPONS[id].ballSpeed).toBeGreaterThan(0);
    }
  });

  it('maps a year to the weapon of its era', () => {
    expect(weaponForYear(2006).id).toBe('stylet');
    expect(weaponForYear(2017).id).toBe('ecran');
    expect(weaponForYear(2026).id).toBe('marteau');
    expect(weaponForYear(2032).id).toBe('drone');
    expect(weaponForYear(2046).id).toBe('onde');
  });

  it('weaponForEra returns that era’s tool', () => {
    expect(weaponForEra('origines').id).toBe('stylet');
    expect(weaponForEra('reseaux').id).toBe('ecran');
    expect(weaponForEra('resilience').id).toBe('marteau');
    expect(weaponForEra('solutions').id).toBe('drone');
    expect(weaponForEra('horizon').id).toBe('onde');
  });

  it('unlocks the current era and every visited era only', () => {
    const drone = WEAPONS.drone;
    expect(isWeaponUnlocked(drone, 'solutions', [])).toBe(true);
    expect(isWeaponUnlocked(drone, 'origines', [])).toBe(false);
    expect(isWeaponUnlocked(drone, 'origines', ['solutions'])).toBe(true);
    expect(isWeaponUnlocked(drone, 'origines', ['reseaux', 'horizon'])).toBe(false);
  });

  it('gives every era a distinct special mechanic', () => {
    expect(WEAPONS.marteau.special).toBe('wide');
    expect(WEAPONS.drone.special).toBe('pierce');
    expect(WEAPONS.onde.special).toBe('curve');
    expect(WEAPONS.marteau.chargeEvery).toBeGreaterThan(0);
    expect(WEAPONS.drone.brickHp).toBe(1);
    expect(WEAPONS.stylet.brickHp).toBeGreaterThan(WEAPONS.drone.brickHp);
  });

  it('names every era', () => {
    for (const id of WEAPON_ORDER) {
      expect(ERA_NAMES[WEAPONS[id].era].length).toBeGreaterThan(0);
    }
  });
});

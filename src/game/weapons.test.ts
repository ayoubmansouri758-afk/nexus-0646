import { describe, expect, it } from 'vitest';
import { ERA_NAMES, WEAPON_ORDER, WEAPONS, isWeaponUnlocked, weaponEffect, weaponForEra, weaponForYear } from './weapons';

describe('weapons', () => {
  it('defines one era weapon per era plus the bonus RPG, in order', () => {
    expect(WEAPON_ORDER).toEqual(['stylet', 'ecran', 'marteau', 'drone', 'onde', 'rpg']);
    const eraTools = WEAPON_ORDER.map((id) => WEAPONS[id]).filter((weapon) => !weapon.bonus);
    expect(eraTools).toHaveLength(5);
    expect(new Set(eraTools.map((weapon) => weapon.era)).size).toBe(5);
    expect(WEAPONS.rpg.bonus).toBe(true);
    for (const id of WEAPON_ORDER) {
      expect(WEAPONS[id].name.length).toBeGreaterThan(0);
      expect(WEAPONS[id].paddleWidth).toBeGreaterThan(0);
      expect(WEAPONS[id].ballSpeed).toBeGreaterThan(0);
      expect(WEAPONS[id].demolition.damage).toBeGreaterThan(0);
      expect(WEAPONS[id].demolition.cooldown).toBeGreaterThan(0);
    }
  });

  it('maps a year to the weapon of its era, never the bonus RPG', () => {
    expect(weaponForYear(2006).id).toBe('stylet');
    expect(weaponForYear(2017).id).toBe('ecran');
    expect(weaponForYear(2026).id).toBe('marteau');
    expect(weaponForYear(2032).id).toBe('drone');
    expect(weaponForYear(2046).id).toBe('onde');
  });

  it('weaponForEra returns that era’s tool and skips the bonus', () => {
    expect(weaponForEra('origines').id).toBe('stylet');
    expect(weaponForEra('reseaux').id).toBe('ecran');
    expect(weaponForEra('resilience').id).toBe('marteau');
    expect(weaponForEra('solutions').id).toBe('drone');
    expect(weaponForEra('horizon').id).toBe('onde');
  });

  it('unlocks the current era and every visited era only, except the bonus', () => {
    const drone = WEAPONS.drone;
    expect(isWeaponUnlocked(drone, 'solutions', [])).toBe(true);
    expect(isWeaponUnlocked(drone, 'origines', [])).toBe(false);
    expect(isWeaponUnlocked(drone, 'origines', ['solutions'])).toBe(true);
    expect(isWeaponUnlocked(drone, 'origines', ['reseaux', 'horizon'])).toBe(false);
    expect(isWeaponUnlocked(WEAPONS.rpg, 'origines', [])).toBe(true);
  });

  it('gives every era a distinct special mechanic', () => {
    expect(WEAPONS.marteau.special).toBe('wide');
    expect(WEAPONS.drone.special).toBe('pierce');
    expect(WEAPONS.onde.special).toBe('curve');
    expect(WEAPONS.marteau.chargeEvery).toBeGreaterThan(0);
    expect(WEAPONS.drone.brickHp).toBe(1);
    expect(WEAPONS.stylet.brickHp).toBeGreaterThan(WEAPONS.drone.brickHp);
  });

  it('gives every tool a demolition profile that matches its identity', () => {
    expect(WEAPONS.stylet.demolition.mode).toBe('precision');
    expect(WEAPONS.ecran.demolition.mode).toBe('pulse');
    expect(WEAPONS.marteau.demolition.mode).toBe('smash');
    expect(WEAPONS.drone.demolition.mode).toBe('beam');
    expect(WEAPONS.onde.demolition.mode).toBe('wave');
    expect(WEAPONS.rpg.demolition.mode).toBe('rocket');
    expect(WEAPONS.rpg.demolition.radius).toBeGreaterThan(WEAPONS.stylet.demolition.radius);
    expect(WEAPONS.rpg.demolition.damage).toBeGreaterThan(WEAPONS.stylet.demolition.damage);
    expect(WEAPONS.stylet.demolition.radius).toBe(0);
  });

  it('names every era', () => {
    for (const id of WEAPON_ORDER) {
      expect(ERA_NAMES[WEAPONS[id].era].length).toBeGreaterThan(0);
    }
  });

  it('gives every tool a distinct, readable effect line for the bottom bar', () => {
    const effects = WEAPON_ORDER.map((id) => weaponEffect(WEAPONS[id]));
    expect(new Set(effects).size).toBe(WEAPON_ORDER.length);
    for (const effect of effects) expect(effect.length).toBeGreaterThan(10);
  });
});

import { describe, expect, it } from 'vitest';
import { generateCrack, mulberry32, newCrackSeed } from './crack';

describe('crack', () => {
  it('mulberry32 is deterministic and stays in [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 20; i++) {
      const value = a();
      expect(value).toBe(b());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('generates one path per branch', () => {
    const paths = generateCrack({ x: 400, y: 300 }, 7, 9);
    expect(paths).toHaveLength(9);
    for (const d of paths) {
      expect(d.startsWith('M ')).toBe(true);
      expect(d).toContain(' L ');
    }
  });

  it('is stable for a given seed and changes with the seed', () => {
    const origin = { x: 120, y: 90 };
    expect(generateCrack(origin, 123)).toEqual(generateCrack(origin, 123));
    expect(generateCrack(origin, 123)).not.toEqual(generateCrack(origin, 124));
  });

  it('always starts every branch at the impact point', () => {
    const origin = { x: 250, y: 175 };
    for (const d of generateCrack(origin, 5)) {
      expect(d.startsWith(`M ${origin.x.toFixed(1)} ${origin.y.toFixed(1)}`)).toBe(true);
    }
  });

  it('newCrackSeed is an unsigned 32-bit integer', () => {
    for (let i = 0; i < 50; i++) {
      const seed = newCrackSeed();
      expect(Number.isInteger(seed)).toBe(true);
      expect(seed).toBeGreaterThanOrEqual(0);
      expect(seed).toBeLessThanOrEqual(0xffffffff);
    }
  });
});

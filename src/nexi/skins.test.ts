import { describe, expect, it } from 'vitest';
import { SKIN_ORDER } from './skins';
import { containsForbiddenTerm, skinForEra, NEXI_SKINS } from './skins';

describe('Nexi skins', () => {
  it('defines one complete skin per era', () => {
    expect(SKIN_ORDER).toHaveLength(5);
    for (const era of SKIN_ORDER) {
      const skin = skinForEra(era);
      expect(skin.era).toBe(era);
      expect(skin.name.length).toBeGreaterThan(0);
      expect(skin.version.length).toBeGreaterThan(0);
      expect(skin.eraLabel.length).toBeGreaterThan(0);
      expect(skin.badge.length).toBeGreaterThan(0);
      expect(skin.greeting.length).toBeGreaterThan(10);
      expect(skin.tagline.length).toBeGreaterThan(10);
      expect(skin.panelClass).toContain(era);
      expect(['mono', 'sans', 'display']).toContain(skin.font);
      expect(['typewriter', 'slide', 'spring', 'fade', 'float']).toContain(skin.motion);
      for (const colour of Object.values(skin.palette)) {
        expect(colour).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it('gives every era a distinct panel class and motion', () => {
    const classes = new Set(SKIN_ORDER.map((era) => NEXI_SKINS[era].panelClass));
    expect(classes.size).toBe(5);
    expect(new Set(SKIN_ORDER.map((era) => NEXI_SKINS[era].motion)).size).toBeGreaterThanOrEqual(4);
  });

  it('contains no imitated assistant trade dress or name', () => {
    for (const skin of Object.values(NEXI_SKINS)) {
      expect(containsForbiddenTerm(JSON.stringify(skin))).toBe(false);
    }
  });

  it('recognises a forbidden name and clears ordinary copy', () => {
    expect(containsForbiddenTerm('Demande à Clippy')).toBe(true);
    expect(containsForbiddenTerm('Nexi, l’archiviste du musée')).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { ALL_SERIES, OZONE_RECOVERY, SCENARIOS, SEA_LEVEL } from './climate';
import { isSourceId } from './sources';

describe('climate data', () => {
  it('keeps every series sorted by year, without duplicates', () => {
    for (const s of ALL_SERIES) {
      const years = s.points.map((p) => p.year);
      expect(years.join()).toBe([...years].sort((a, b) => a - b).join());
      expect(new Set(years).size).toBe(years.length);
    }
  });

  it('sources every point', () => {
    for (const s of ALL_SERIES) for (const p of s.points) expect(isSourceId(p.sourceId)).toBe(true);
    expect(isSourceId(SEA_LEVEL.latest.sourceId)).toBe(true);
  });

  it('only measures the past', () => {
    for (const s of ALL_SERIES) for (const p of s.points) expect(p.year).toBeLessThanOrEqual(2026);
  });

  it('gives each scenario an ordered range and a distinct line style and marker', () => {
    for (const s of SCENARIOS) {
      expect(s.low).toBeLessThanOrEqual(s.best);
      expect(s.best).toBeLessThanOrEqual(s.high);
    }
    expect(new Set(SCENARIOS.map((s) => s.dash)).size).toBe(3);
    expect(new Set(SCENARIOS.map((s) => s.marker)).size).toBe(3);
  });

  it('dates the ozone recovery after today', () => {
    for (const r of OZONE_RECOVERY) expect(r.year).toBeGreaterThan(2026);
  });
});

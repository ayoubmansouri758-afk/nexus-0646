import { describe, expect, it } from 'vitest';
import { clampYear, ERA_CONFIG, getEra, getWing, roomLabel, yearKind, yearToZ, yearValueText } from './eras';
import { pickQuality } from '../hooks/useLowPower';

describe('eras', () => {
  it('clamps to 2006–2046', () => {
    expect(clampYear(1999)).toBe(2006);
    expect(clampYear(2100)).toBe(2046);
    expect(clampYear(Number.NaN)).toBe(2026);
  });

  it('maps years to rooms', () => {
    expect(getEra(2006)).toBe('origines');
    expect(getEra(2017)).toBe('reseaux');
    expect(getEra(2026)).toBe('resilience');
    expect(getEra(2030)).toBe('solutions');
    expect(getEra(2046)).toBe('horizon');
    expect(roomLabel(2026)).toBe('Salle du 20e anniversaire');
  });

  it('switches era exactly at the boundaries', () => {
    const cases: Array<[number, string]> = [
      [2006, 'origines'], [2012, 'origines'], [2013, 'reseaux'], [2019, 'reseaux'], [2020, 'resilience'],
      [2026, 'resilience'], [2027, 'solutions'], [2035, 'solutions'], [2036, 'horizon'], [2046, 'horizon'],
    ];
    for (const [y, era] of cases) expect(getEra(y)).toBe(era);
  });

  it('gives every era a complete look and maps years to the corridor', () => {
    for (const c of Object.values(ERA_CONFIG)) {
      expect(c.props.length).toBeGreaterThan(0);
      expect(Object.values(c.palette).every((v) => /^#[0-9a-f]{6}$/.test(v))).toBe(true);
      expect(Object.values(c.paletteLight).every((v) => /^#[0-9a-f]{6}$/.test(v))).toBe(true);
    }
    expect(yearToZ(2006)).toBe(0);
    expect(yearToZ(2046)).toBe(-40);
  });

  it('separates real history from the imagined future', () => {
    expect(yearKind(2026)).toBe('real');
    expect(yearKind(2027)).toBe('speculative');
    expect(getWing(2026)).toBe('present');
  });

  it('describes the slider value for screen readers', () => {
    expect(yearValueText(2017)).toBe('Année 2017, salle des réseaux');
  });
});

describe('quality', () => {
  const base = { webgl: true, manualLowPower: false, reducedMotion: false, smallScreen: false, modestDevice: false };
  it('falls back to the 2D gallery without WebGL', () => expect(pickQuality({ ...base, webgl: false })).toBe('2d'));
  it('respects the manual low-power switch', () => expect(pickQuality({ ...base, manualLowPower: true })).toBe('low'));
  it('is medium on small screens', () => expect(pickQuality({ ...base, smallScreen: true })).toBe('medium'));
  it('is high otherwise', () => expect(pickQuality(base)).toBe('high'));
});
